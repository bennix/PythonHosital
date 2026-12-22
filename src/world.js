'use strict'
function World(canvas,overlay,mini,initial){
  const ctx=canvas.getContext('2d'),ui=overlay.getContext('2d')
  const H=Hospital,A=Art
  const masks=new WeakMap()
  const project=(x,y)=>[20*(x-y),10*(x+y+1)]
  let W=0,V=0,zoom=1,scale=1,dx=0,dy=0,originX,originY,base,ground,scenery=[],tags=[],hits=[],state,hinge
  const mapProps={
    lab:[['books',.15,1.4,1],['lab',1.25,2.45],['machine',3.6,.6],['plant',.2,3.9]],
    ct:[['machine',.15,1.2,1],['ct',2.9,1.35],['flower',4,3.8]],
    mri:[['machine',.15,1.2,1],['mri',2.9,1.35],['plant',4,3.8]],
    bubble:[['machine',.35,1.2,1],['bubble',2.6,1],['flower',4,3.9]],
    ward:[['bed',.6,1.6],['bed',2,1.2],['bed',3.55,1.5],['iv',1.4,2.4],['plant',.2,3.9],['iv',4,3.4]],
    gp:[['files',.1,1.1,1],['plant',.2,3.7],['books',1.3,.05],['desk',1.35,2.45],['stool',3.85,3.38],['bed',3.65,.85,1]],
    drug:[['drugs',.15,1,1],['drugs',.15,2.7,1],['drugs',1.5,.1],['files',3.55,.1],['counter',1.2,2.85],['plant',4,3.85]],
    lounge:[['books',.15,1.3,1],['couch',1.5,.48],['couch',.25,3,1],['table',1.75,2.3],['tv',3.75,1.05,1],['vendor',3.85,.15],['flower',2.6,4]],
    thaw:[['machine',.15,1.1,1],['thaw',2.5,.85],['counter',.4,3,1],['plant',4,3.5]],
    audio:[['machine',.3,.85,1],['audio',2.55,.85],['cooler',3.9,2.2,1],['flower',.2,3.9]],
    dream:[['dream',1,1.4],['dream',3.4,1.2],['iv',3.8,3.6],['flower',.2,3.8]],
    hair:[['books',.1,1,1],['hair',2.4,1.2],['flower',3.6,3.7]]
  }
  function resize(){
    W=innerWidth;V=innerHeight
    const dpr=Math.min(window.devicePixelRatio||1,2)
    overlay.width=W*dpr;overlay.height=V*dpr;ui.setTransform(dpr,0,0,dpr,0,0);ui.imageSmoothingEnabled=false
    adjust()
  }
  function adjust(){
    base=Math.max(.91,Math.min(W/770,(V-93)/380))
    scale=base*zoom
    canvas.width=Math.round(W/scale);canvas.height=Math.round(V/scale);ctx.imageSmoothingEnabled=false
    offset()
  }
  function offset(){
    dx=H.clamp(dx,-(state.width-5)*20,260);dy=H.clamp(dy,-(state.width-3)*10,150)
    originX=Math.round(canvas.width/2+dx)
    originY=Math.round(canvas.height/2-180+dy)
  }
  function pan(x,y){dx+=x/scale;dy+=y/scale;offset()}
  function home(){zoom=1;dx=dy=0;adjust()}
  function focus(x,y){const [u,v]=project(x,y);dx=-u;dy=180-v;offset()}
  function magnify(change,x=W/2,y=V/2){
    const prev=scale
    zoom=H.clamp(zoom*change,.68,2.25);adjust()
    dx+=(x-W/2)*(1/scale-1/prev);dy+=(y-V/2)*(1/scale-1/prev);offset()
  }
  const screen=(x,y)=>[(x+originX)*W/canvas.width,(y+originY)*V/canvas.height]
  function tile(X,Y){
    const u=(X*canvas.width/W-originX)/40,v=(Y*canvas.height/V-originY)/20
    return {x:Math.floor(v+u),y:Math.floor(v-u)}
  }
  function add(list,img,x,y,ox,oy,layer=0,built=0){
    const [sx,sy]=project(x,y)
    list.push({img,x:sx,y:sy,ox,oy,z:sy+layer,built})
  }
  function prop(t,x,y,rev=false,id=0){add(scenery,A.furniture(t,!!rev),x,y,74,83,0,id)}
  function walls(r,outer=false){
    const type=outer?'hall':r.type
    for(let side=0;side<4;side++){
      const rev=side%2===1,low=side<2
      const length=outer?(rev?18:state.width):5
      for(let i=0;i<length;i++){
        let u=rev?(side===1?(outer?state.width:5):0):i
        let v=rev?i:(side===0?(outer?18:5):0)
        let x=r.x+u-.5,y=r.y+v-.5
        if(outer&&side===0&&(i===8||i===9))continue
        if(outer&&state.rooms.some(q=>q.type!=='desk'&&H.inside({x:Math.floor(x+.5)-(side===1?1:0),y:Math.floor(y+.5)-(side===0?1:0)},q)))continue
        let part=!outer&&side===H.wallSide(r)&&i===2?'gap':''
        if(!low&&!part){
          if(i%4===1||i%4===3)part='window'
          else if(i%4===2)part=rev?'poster':type==='gp'?'chart':'clock'
        }
        add(scenery,A.wall(type,rev,part,low),x,y,27,54,low?7:3,r.id)
      }
    }
  }
  function map(s,buildId=0){
    state=s;ground=A.floor(s);scenery=[]
    hinge=buildId?{id:buildId,time:performance.now()}:null
    const rand=A.random(189+s.site)
    for(let i=-14;i<s.width+16;i++)for(let j=-14;j<34;j++){
      if(i>=-1&&i<=s.width&&j>=-1&&j<=18)continue
      if(j>=20&&j<=26||j===19&&i>=4&&i<=12)continue
      if(j===19&&i>=0&&i<s.width||i===s.width+1&&j>=0&&j<=18){
        if(i===s.width+1&&j%5===2||j===19&&i%4===0)continue
        add(scenery,A.tree(Math.floor(rand()*8),true,s.site),i,j,44,97)
        continue
      }
      const close=(j>=15&&j<=20&&i>0||i>=s.width&&i<s.width+4&&j>0)
      const small=rand()<(close?.85:.45)
      if(rand()>(small?.45:.23))continue
      if(!small&&(i+j)%2===0)continue
      add(scenery,A.tree(Math.floor(rand()*12),small,s.site),i+rand()*.6,j+rand()*.6,44,97)
    }
    add(scenery,A.ambulance(),7.25,21.9,72,75)
    walls({x:0,y:0},true)
    for(const r of s.rooms){
      if(r.type==='desk'){prop('reception',r.x,r.y+.3,false,r.id);scenery.at(-1).thing=r;continue}
      walls(r)
      for(const [t,x,y,rev] of mapProps[r.type]){
        const pos=H.roomPoint(r,x,y)
        prop(t,pos.x,pos.y,!!rev!==H.mirror(r),r.id)
        scenery.at(-1).thing=r
      }
    }
    for(const f of s.items){
      const b=f.type==='bench'
      prop(f.type,f.x+(b&&!f.rev?.5:0),f.y+(b&&f.rev?.5:0),f.rev,f.id)
      scenery.at(-1).thing=f
    }
    scenery.sort((a,b)=>a.z-b.z)
    drawMini()
  }
  const miniScale=()=>Math.min(3.1,134/(state.width+18))
  const miniPos=(x,y)=>{
    const unit=miniScale()
    return [75+(x-y-(state.width-18)/2)*unit,37.5+(x+y-(state.width+18)/2)*unit/2]
  }
  function drawMini(){
    const m=mini.getContext('2d')
    m.fillStyle='#80b46b';m.fillRect(0,0,150,75)
    for(let i=0;i<state.width;i++)for(let j=0;j<18;j++){
      const room=state.rooms.find(r=>H.inside({x:i,y:j},r)&&r.type!=='desk')
      const [x,y]=miniPos(i,j)
      m.fillStyle=room?A.tones[room.type][2]:'#f2e7c2'
      m.fillRect(x,y,4,3)
    }
    for(const p of state.patients){m.fillStyle='#c54637';m.fillRect(...miniPos(p.x,p.y),2,2)}
    m.strokeStyle='#fffacb';m.lineWidth=1.5
    const [mx,my]=miniPos(-dx/40+(180-dy)/20,dx/40+(180-dy)/20)
    const w=canvas.width*miniScale()/20,h=canvas.height*miniScale()/20
    m.strokeRect(mx-w/2,my-h/2,w,h)
  }
  mini.onclick=e=>{
    const [x,y]=miniPos(0,0),b=mini.getBoundingClientRect()
    const u=((e.clientX-b.left)/b.width*150-x)/(2*miniScale()),v=((e.clientY-b.top)/b.height*75-y)/miniScale()
    focus(v+u,v-u)
  }
  function diamond(x,y,w,h,color,stroke,thick=1){
    const [u,v]=project(x-.5,y-.5)
    ctx.beginPath()
    ctx.moveTo(u,v);ctx.lineTo(u+20*w,v+10*w);ctx.lineTo(u+20*(w-h),v+10*(w+h));ctx.lineTo(u-20*h,v+10*h)
    ctx.closePath();ctx.fillStyle=color;ctx.fill()
    if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=thick;ctx.stroke()}
  }
  function label(x,y,r,small){
    const desk=r.type==='desk',name=Locale.text(H.rooms[r.type][0])+H.roomNumber(state,r)
    const missing=H.rooms[r.type][2]&&!H.worker(state,r)
    const size=small?11:Math.round(H.clamp(scale*7.8,13,16)),h=size+11
    ui.font='bold '+size+'px "PingFang SC","Microsoft YaHei",sans-serif'
    ui.textAlign='left';ui.textBaseline='middle'
    const w=Math.ceil(ui.measureText(name).width)+h+10
    x=Math.round(x-w/2);y=Math.round(y-h/2)
    const edge='#253647'
    for(let [d,col] of [[2,'#22374f88'],[0,edge],[ -1,missing?'#ffd598':'#fff5d3']]){
      const k=d===-1?2:0,t=y+Math.max(0,d)+k
      ui.fillStyle=col;ui.fillRect(x+3+k,t,w-6-k*2,h-2*k);ui.fillRect(x+k,t+3,w-k*2,h-6-k*2)
    }
    ui.fillStyle=edge;ui.fillRect(x+w/2-4,y+h,8,2);ui.fillRect(x+w/2-2,y+h+2,4,2)
    ui.drawImage(A.icon(r.type),x+4,y+3,h-6,h-6)
    ui.fillText(name,x+h+1,y+h/2+1)
    if(missing){ui.fillStyle='#a6332b';ui.fillText(Locale.text('缺人'),x+w+3,y+h/2)}
    tags.push({x,y,w,h,r})
  }
  function bubble(x,y,text,color='#293c4e'){
    text=Locale.text(text)
    ui.font='bold 13px sans-serif';ui.textAlign='center';ui.textBaseline='middle'
    const w=ui.measureText(text).width+12
    ui.fillStyle='#28384c';ui.fillRect(x-w/2,y-10,w,21);ui.fillRect(x-2,y+10,5,4)
    ui.fillStyle='#fffbe1';ui.fillRect(x-w/2+2,y-8,w-4,17)
    ui.fillStyle=color;ui.fillText(text,x,y+1)
  }
  function showPath(path){
    ctx.save()
    ctx.strokeStyle='#fffcd3'
    ctx.lineWidth=4
    ctx.lineJoin='round'
    ctx.beginPath()
    for(const pos of path)ctx.lineTo(...project(pos.x,pos.y))
    ctx.stroke()
    ctx.lineWidth=2
    ctx.strokeStyle='#007970'
    ctx.setLineDash([5,3])
    ctx.lineDashOffset=-performance.now()/80
    ctx.stroke()
    ctx.restore()
  }
  function draw(s,hover,preview,showLabels=true){
    const now=performance.now()
    ctx.setTransform(1,0,0,1,originX,originY)
    ctx.fillStyle='#8dbe56';ctx.fillRect(-originX,-originY,canvas.width,canvas.height)
    ctx.drawImage(ground,-1024,-480)
    ui.clearRect(0,0,W,V);tags=[];hits=[]
    const chars=[],notes=[],moods=[],charts=[]
    add(chars,A.entrance(Math.round(s.gate*20)),8.5,H.threshold,60,75)
    const gateDepth=chars[0].z
    for(const p of [...s.patients,...s.staff,...(s.inspector?[s.inspector]:[])]){
      const walking=p.path.length>0,service=p.mode==='treat'
      const phase=walking?Math.floor(s.t*9)%4:0
      const seated=p.mode==='wait'&&p.seat
      const percent=service?1-p.time/p.total:0
      const big=p.d===7&&p.target!=='out'
      const airFrame=service&&p.target==='bubble'?Math.floor(percent*20):0
      const action=big&&airFrame<18?'bubble'+airFrame:
        p.d===1&&p.target!=='out'?'ice':p.d===5&&p.target!=='out'?'hair':service?'treat':''
      let x=p.x,y=p.y
      if(seated){
        x=p.seat.x+(p.seat.rev ? .23 : 0);y=p.seat.y+(p.seat.rev?0:.23)
      }
      if(p.mode==='work'&&p.role!=='desk')y+=Math.sin(s.t*1.9+p.id)*.045
      if(service&&['ct','mri'].includes(p.target)){
        const r=H.byId(s,p.room)
        const pos=H.roomPoint(r,2.9,1.35)
        add(chars,A.scan(p.target,Math.floor(percent*32),H.mirror(r)),pos.x,pos.y,48,57,1)
      }else if(p.card){
        const patient=WardShow.actor(p,phase,seated?false:!!p.back,seated?!p.seat.rev:!!p.flip,action,!!seated,now)
        const rise=p.died?Math.max(0,4.5-p.time)*10:0
        add(chars,patient,x,y,36,72+rise,seated?14:0)
      }else{
        add(chars,A.person(p,phase,seated?false:!!p.back,seated?!p.seat.rev:!!p.flip,action,!!seated),x,y,20,action.startsWith('bubble')?58:44,seated?14:0)
      }
      if(service&&p.target==='bubble')add(chars,A.pump(airFrame),x,y,48,62,2)
      // Use the feet's side of the doorway, not the centre depth of the whole frame.
      if(x>=6.5&&x<=10.5&&Math.abs(y-H.threshold)<2.5){
        const actor=chars.at(-1)
        actor.z=y<H.threshold?Math.min(actor.z,gateDepth-.1):Math.max(actor.z,gateDepth+.1)
      }
      const [u,v]=project(x,y),[cx,cy]=screen(u,v)
      hits.push({x:cx,y:cy,p})
      if(!p.role){
        if(p.died)continue
        if(p.card&&p.mode!=='leave'&&!p.approved&&!p.failed&&(p.mode==='consult'||hover===p||s.t-p.born<5||p.mode==='wait'||p.mode==='walk'&&p.target==='gp')){
          const c=Curriculum.find(p.card)
          const title=Curriculum.text(c.name,Locale.en)
          const prefix=p.mode==='consult'?(Locale.en?'Consult · ':'会诊 · '):'W'+c.week+' · '
          charts.push({x:cx,y:cy-(big?61:49)*scale,text:prefix+title,p,priority:hover===p?2:p.mode==='consult'?1:0})
        }
        if(!service&&p.mode!=='leave'&&p.y<18){
          const score=p.mood??80
          moods.push([cx+9*scale,cy-(big?48:35)*scale,score<35?0:score<66?1:2])
        }
        if(service&&['audio','thaw','hair','dream','ward'].includes(p.target)){
          const anim=A.effect(p.target,Math.floor(s.t*5)%8)
          chars.push({img:anim,x:u,y:v,ox:24,oy:48,z:v+.5})
          const percent=1-p.time/p.total
          const color=p.target==='thaw'?'#e46436':p.target==='audio'?'#9760c0':'#34955e'
          if(percent<.95){
            const w=Math.round(16*scale),sx=Math.round(cx-w/2),sy=Math.round(cy-37*scale)
            ui.fillStyle='#2d4357';ui.fillRect(sx-2,sy-2,w+4,9)
            ui.fillStyle='#fff3d3';ui.fillRect(sx,sy,w,5)
            ui.fillStyle=color;ui.fillRect(sx,sy,Math.ceil(w*percent),5)
          }
        }
        if(p.mode==='consult')continue
        else if(p.failed)notes.push([cx,cy-34*scale,'¥0','#a33d32'])
        else if(p.earn&&s.t-p.last<1.4)notes.push([cx,cy-(38+5*(s.t-p.last))*scale,'+'+p.earn,'#087952'])
        else if(p.mode==='shop'&&!walking)notes.push([cx,cy-46*scale,'购买中'])
        else if(p.mode==='seek')notes.push([cx,cy-37*scale,p.target==='desk'?'前台轮休':'缺'+H.rooms[p.target][0],'#a33d32'])
        else if(p.patience<28&&p.mode!=='leave')notes.push([cx,cy-37*scale,'！','#bd4328'])
        else if(!p.card&&p.d===2&&p.target!=='out'&&!service&&(p.id+s.t)%6<3.6)notes.push([cx,cy-39*scale,'99+','#e13c37'])
        else if(p.target==='out'&&s.t-p.last<3)notes.push([cx,cy-36*scale,'♥','#cf3d39'])
        else if(!p.card&&p.mode==='wait'&&(s.t+p.id)%17<2.4){
          const quip=['药能加珍珠吗？','今天周几？','收到，收到！','还有 1%…','我卡住了！','谁带了黄油？','梦里也打卡？','门能再宽点吗？'][p.d]
          notes.push([cx,cy-37*scale,quip])
        }
      }else if(p.role==='audit')notes.push([cx,cy-40*scale,'卫生局巡查','#234da6'])
      else if(p.mode==='rest')notes.push([cx,cy-37*scale,'Zz'])
    }
    if(!preview&&hover?.card&&hover.path.length)showPath([hover,...hover.path])
    if(hover&&!preview){
      if(hover.type){
        const {x,y,w,h}=H.footprint(hover)
        diamond(x,y,w,h,'#fffccd30','#e4a630')
      }
      else if(hover.x!==undefined)diamond(Math.round(hover.x),Math.round(hover.y),1,1,'#ffe48e66','#f6bc4e')
    }
    chars.sort((a,b)=>a.z-b.z)
    function blit(o,actor=false){
      const x=Math.round(o.x),y=Math.round(o.y),im=o.img
      if(x+originX< -100||x+originX>canvas.width+100||y+originY< -40||y+originY>canvas.height+105)return
      if(actor&&(im.width===40||im.width===72)){
        ctx.fillStyle='#2d506d30';ctx.beginPath();ctx.ellipse(x+4,y-2,11,4,-.14,0,6.29);ctx.fill()
        ctx.fillStyle='#24465e55';ctx.fillRect(x-5,y-2,11,3)
      }
      if(hinge&&o.built===hinge.id){
        let t=(now-hinge.time)/1000
        if(t<.65){
          let a=1.25*Math.exp(-t*9)*Math.cos(t*16)
          ctx.save();ctx.translate(x,y);ctx.transform(1,0,Math.sin(a)*.4,Math.cos(a)-.38*Math.sin(a),0,0)
          ctx.drawImage(im,-o.ox,-o.oy);ctx.restore();return
        }
        hinge=null
      }
      ctx.drawImage(im,x-o.ox,y-o.oy)
    }
    let ci=0
    for(const o of scenery){
      while(ci<chars.length&&chars[ci].z<o.z)blit(chars[ci++],true)
      blit(o)
    }
    while(ci<chars.length)blit(chars[ci++],true)
    if(s.fish){
      const f=s.fish,[x,y]=project(f.x,f.y),[cx,cy]=screen(x,y)
      const bounce=Math.round(2+2*Math.sin(s.t*5))
      ctx.drawImage(A.koi(bounce,f.flip),Math.round(x)-21,Math.round(y)-27)
      hits.push({x:cx,y:cy,p:f})
      if((s.t-f.born)%10<4)notes.push([cx,cy-30*scale,'点我摸鱼！','#c4402c'])
    }
    if(showLabels&&!preview)for(const r of s.rooms){
      const [u,v]=r.type==='desk'?project(r.x-.25,r.y-.1):project(r.x+2,r.y+2)
      const [x,y]=screen(u,v-(r.type==='desk'?42:48))
      label(x,r.x===0&&r.y===0&&zoom===1&&dy===0?Math.max(y,V>730?109:89):y,r,scale<1.15)
    }
    if(!preview)for(const [x,y,n] of moods){
      const len=Math.round(H.clamp(11*scale,13,24))
      if(notes.some(([a,b])=>Math.abs(a-x)<34&&Math.abs(b-y)<16))continue
      ui.drawImage(A.mood(n),Math.round(x-len/2),Math.round(y-len/2),len,len)
    }
    if(!preview)for(const args of notes){
      if(tags.some(r=>Math.abs(r.x+r.w/2-args[0])<r.w/2+15&&Math.abs(r.y+r.h/2-args[1])<23))continue
      bubble(...args)
    }
    if(!preview&&charts.length){
      ui.font='bold 13px sans-serif'
      for(const a of charts.sort((a,b)=>b.priority-a.priority)){
        const w=Math.ceil(ui.measureText(a.text).width)+12
        const x=H.clamp(a.x,8+w/2,W-8-w/2)
        for(let i=0;i<4;i++){
          const y=a.y-i*24
          if(y<15||y>V-15)continue
          if(tags.some(r=>Math.abs(r.x+r.w/2-x)<(r.w+w)/2+2&&Math.abs(r.y+r.h/2-y)<24))continue
          if(!a.priority&&notes.some(([u,v])=>Math.abs(u-x)<w/2+20&&Math.abs(v-y)<24))continue
          bubble(x,y,a.text,H.critical(s,a.p)?'#b43232':'#195f60')
          tags.push({x:x-w/2,y:y-10,w,h:21,r:a.p})
          break
        }
      }
    }
    if(preview?.b){
      const {b,why}=preview,{x,y,w,h}=H.footprint(b)
      const col=why?'#f5533f':'#159067'
      for(let i=0;i<w;i++)for(let j=0;j<h;j++)diamond(x+i,y+j,1,1,col+'66',col)
      diamond(x,y,w,h,'#0000',col,2)
      if(b.type==='bench')for(const seat of H.seats(b))diamond(seat.spot.x,seat.spot.y,1,1,'#fadc5866','#edb938')
      if(H.rooms[b.type]&&b.type!=='desk'){
        if(!why)showPath(H.previewRoute(s,b))
        const props=[]
        for(const [t,dx,dy,rev] of mapProps[b.type]){
          const pos=H.roomPoint(b,dx,dy)
          add(props,A.furniture(t,!!rev!==H.mirror(b)),pos.x,pos.y,74,83)
        }
        ctx.globalAlpha=why ? .32 : .74
        for(const o of props.sort((a,b)=>a.z-b.z))blit(o)
        ctx.globalAlpha=1
        const outside=H.openDoor(b)
        diamond(outside.x,outside.y,1,1,why?'#d73b32aa':'#ffee7f99','#ffe89a',2)
      }
      if(H.rooms[b.type]){
        const d=b.type==='desk'?H.openDoor(b):H.door(b,2)
        diamond(d.x,d.y,1,1,'#ffdb59','#fdf9dc',2)
      }
      const [u,v]=project(x+(w-1)/2,y+(h-1)/2)
      if(b.type==='desk'||H.items[b.type]){
        ctx.drawImage(A.furniture(b.type==='desk'?'reception':b.type,b.rev),u-74,v-83)
      }
      bubble(...screen(u,v-(w===5?76:42)),why||(preview.pinned?(Locale.en?'Confirm placement':'确认放置'):'点击放置'),col)
    }
    drawMini()
  }
  function hit(s,x,y){
    const tag=tags.find(a=>x>=a.x&&x<=a.x+a.w&&y>=a.y&&y<=a.y+a.h)
    if(tag)return tag.r
    const fish=hits.find(o=>o.p===s.fish&&Math.abs(x-o.x)<18*scale&&Math.abs(y-o.y+14*scale)<15*scale)
    if(fish)return fish.p
    const char=hits.filter(o=>Math.abs(x-o.x)<8*scale&&y<=o.y&&y>o.y-32*scale).sort((a,b)=>b.y-a.y)[0]
    if(char)return char.p
    // Check the visible pixels above each footprint, front to back.
    const u=Math.floor(x*canvas.width/W)-originX,v=Math.floor(y*canvas.height/V)-originY
    for(let i=scenery.length-1;i>=0;i--){
      const o=scenery[i]
      if(!o.thing)continue
      const a=u-Math.round(o.x)+o.ox,b=v-Math.round(o.y)+o.oy,img=o.img
      if(a<0||b<0||a>=img.width||b>=img.height)continue
      if(!masks.has(img))masks.set(img,img.getContext('2d').getImageData(0,0,img.width,img.height).data)
      if(masks.get(img)[(a+b*img.width)*4+3]>127)return o.thing
    }
    const p=tile(x,y)
    return s.items.find(a=>a.x===p.x&&a.y===p.y||a.type==='bench'&&a.x+(a.rev?0:1)===p.x&&a.y+(a.rev?1:0)===p.y)||
      s.rooms.find(r=>r.type==='desk'?Math.abs(p.x-r.x)<=1&&p.y===r.y:H.inside(p,r))
  }
  map(initial)
  resize()
  return {resize,map,pan,magnify,home,focus,tile,draw,hit}
}
