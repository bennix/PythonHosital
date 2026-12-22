/* 摸鱼医院 · 复古纸模
 * Brief: a sunny 90s town hospital. CorsixTH informed queueing and camera controls.
 * Subject: cutaway clinic, a brass bell and a fish at reception. No borrowed sprites.
 * Stock: 1px cut edge, 3-5 print layers, 3% speckle on tile and grass.
 * Palette: #98c964 #79b549 lawn, #f6ebc9 #c7dfde tile, #278694 #295574 trim,
 * #ed5645 #ffc44a accents, #253343 ink, #365675 shade, #a4daea glass.
 * Light: warm key 60° left/50° high, 28% fill, blue contact shade.
 * Lens: 2:1 orthographic for grid hits. Full focus, 0px blur to preserve pixel art.
 * Format: 1440x900 at 60fps, fluid canvas, 100px tool margin. No single avatar.
 * Ground: terrazzo and linoleum, clipped lawns, paving and a two-lane ambulance road.
 * Layout: from the sliding doors through a 3-tile counter to six 5x5 treatment sets.
 * Motion: 0.6s hinge on placement, 2px gait. Life: patients, staff, hearts, bubbles.
 * Types: folded rooms, slotted trees, cutout people, stepped icons. Soft 0.05 gain audio.
 * Avoid: glossy gradients, soft scaled sprites, blank walls. QA: test sprite, whole map,
 * mid-build, zoom, narrow screen, hit tests and throughput at 1/2/4x.
 */
const Art = (() => {
  const ink = '#253343', white = '#fff9dc', red = '#e44943', teal = '#287588'
  const cache = new Map()
  let c
  function paint(w,h,draw) {
    const sheet = document.createElement('canvas'), prev=c
    sheet.width=w; sheet.height=h
    c=sheet.getContext('2d')
    c.imageSmoothingEnabled=false
    draw()
    c=prev
    return sheet
  }
  function sprite(key,w,h,fn) {
    if (!cache.has(key)) cache.set(key,paint(w,h,fn))
    return cache.get(key)
  }
  function random(seed) {
    return () => ((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  }
  function rect(x,y,w,h,col){
    c.fillStyle=col
    c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))
  }
  function line(x,y,X,Y,col,n=1){
    const count=Math.max(Math.abs(X-x),Math.abs(Y-y),1)
    for(let i=0;i<=count;i++) rect(x+(X-x)*i/count,y+(Y-y)*i/count,n,n,col)
  }
  function oval(x,y,rx,ry,col){
    for(let j=-ry;j<=ry;j++){
      const a=Math.round(rx*Math.sqrt(1-j*j/((ry+.3)**2)))
      rect(x-a,y+j,2*a+1,1,col)
    }
  }
  function panel(x,y,w,h,bg,edge=ink,r=1){
    rect(x+r,y,w-2*r,h,edge);rect(x,y+r,w,h-2*r,edge)
    if(r>1)rect(x+1,y+1,w-2,h-2,edge)
    rect(x+r,y+1,w-2*r,h-2,bg);rect(x+1,y+r,w-2,h-2*r,bg)
  }
  function plus(x,y,n,color) {
    rect(x-1.5*n,y-n/2,3*n,n,color)
    rect(x-n/2,y-1.5*n,n,3*n,color)
  }
  function shadow(x,y,r=8,h=3){
    oval(x+3,y-1,r+2,h+1,'#31537935');oval(x,y,r,h,'#27395a50')
  }
  // u,v are distances along the two equal slopes in a 40 x 20 tile.
  const px=(u,v)=>Math.round(u-v), py=(u,v)=>Math.round((u+v)/2)
  function plane(x,y,w,d,col){
    for(let i=-d;i<w;i++){
      const top=Math.floor(Math.abs(i+.5)/2), low=Math.floor((w+d-Math.abs(i+.5-w+d))/2)
      rect(x+i,y+top,1,low-top+1,col)
    }
  }
  function box(u,v,z,w,d,h,top,left,right,edge=ink) {
    const x=px(u,v),y=py(u,v)-z-h
    for(let i=-d;i<w;i++){
      const a=Math.floor((w+d-Math.abs(i+.5-w+d))/2)
      rect(x+i,y+a,1,h,i<w-d?left:right)
      if(edge)rect(x+i,y+a+h,1,1,edge)
    }
    plane(x,y,w,d,top)
    if(!edge)return
    line(x-d,y+d/2,x,y,edge);line(x,y,x+w-1,y+w/2-1,edge)
    for(const [a,b] of [[-d,d/2],[w-1,w/2],[w-d,(w+d)/2]])rect(x+a,y+b,1,h,edge)
  }
  function person(a,phase=0,back=false,flip=false,action='',seated=false){
    const role=a.role||'visitor',k=a.look%12,swollen=action.startsWith('bubble')
    return sprite('P'+[k,role,phase,back,flip,action,seated].join(),40,swollen?62:48,()=>{
      c.translate(20,swollen?58:44);if(flip)c.scale(-1,1)
      const nurse=role==='nurse',doctor=role==='doctor',clerk=role==='desk'
      const [coat,fold,light]=role==='audit'?['#2d507a','#182d53','#91aecd']:role==='tech'?['#38c1a2','#24747b','#97f3d0']:role==='scientist'?['#f6f2f4','#ae95ca','#fffbfa']:doctor?['#fff8ed','#92bdcb','#ffffff']:nurse?['#5bcae0','#318ab3','#aff9f2']:clerk?['#f07b7a','#af4452','#ffb299']:[
        ['#e85d42','#b03936','#ff9b56'],['#4a96da','#32589a','#91dfff'],['#e8ad34','#be642d','#ffde73'],['#9861b4','#65377c','#d9a3f2'],
        ['#3fb884','#237667','#86e69d'],['#ed718f','#b13c69','#ffbca7']][k%6]
      const [skin,shade]=k===3||k===8?['#d58e5c','#a85842']:k===7?['#ad6347','#794031']:['#ffce91','#dc865c']
      const [hair,tip]=[['#623b2d','#995330'],['#292f3b','#4a5363'],['#9c4526','#dc7232'],['#342536','#59434c'],['#d29236','#ffcd5a'],['#764132','#a95b3b'],['#354255','#637084'],['#453136','#774231'],['#302f38','#615547'],['#b4b2a6','#ece0ca'],['#933c31','#e05c36'],['#c6822e','#ffb845']][k]
      const stride=[0,1,0,-1][phase],long=!swollen&&(k%3===2||nurse||clerk)
      if(seated)c.translate(0,3)
      for(const side of [-1,1]){
        if(seated){
          line(side*2-1,-9,side*2+2,-7,ink,4)
          rect(side*2+2,-6,4,5,ink);rect(side*2+3,-6,2,4,'#436388')
          rect(side*2+3,-2,5,2,ink)
          continue
        }
        let x=side*(2+stride),y=side*stride>0?-1:0
        rect(x-2,-8,4,8+y,ink);rect(x-1,-8,2,6+y,nurse?'#efeff2':'#41547a')
        rect(x-(back?3:1),y-2,5,2,ink);rect(x-1,y-2,2,1,nurse||doctor?white:'#826252')
      }
      c.translate(0,phase%2?-1:0)
      if(long)panel(-7,-26,13,16,hair,ink,2)
      panel(-5,-17,11,doctor||nurse?13:11,fold,ink,2)
      rect(-3,-15,8,doctor||nurse?9:7,coat);rect(-3,-14,1,6,light)
      if(!back){
        rect(0,-16,3,3,shade)
        if(doctor){
          rect(1,-14,1,7,teal);rect(0,-13,3,1,teal)
          line(-3,-15,-1,-11,'#7597ac');line(4,-15,2,-11,'#7597ac')
          rect(3,-10,2,2,'#668bb5');rect(3,-11,1,1,red)
        } else if(nurse||clerk) {
          rect(0,-14,3,1,white);rect(1,-13,1,6,white);rect(3,-11,2,2,white)
        } else if(k%3===1)rect(-3,-11,8,2,light)
      }
      for(const side of [1,-1]){
        const x=side*5-stride*side, y=action==='treat'?-13:-9
        line(side*5-1,-14,x-1,y,ink,4);line(side*5,-14,x,y,side<0?coat:fold,2)
        rect(x,y+1,2,2,skin)
      }
      if(long)panel(-9,-28,6,6,hair,ink,2)
      if(role==='audit'){
        rect(0,-14,3,6,white);rect(1,-14,1,5,red)
        panel(-8,-13,7,10,'#db9651');rect(-7,-11,5,6,white);rect(-6,-10,3,1,ink)
      }
      if(swollen){
        const frame=Number(action.slice(6))
        const r=frame<6?14:Math.min(8,3+Math.floor((frame-6)/2)),y=-15-r
        oval(0,y,r+1,r+1,ink);oval(0,y,r,r,shade)
        oval(0,y-1,r-1,r-1,skin)
        oval(0,y-Math.round(r*.65),r-1,Math.ceil(r*.38),hair)
        rect(-r+3,y-r+1,Math.ceil(r*.65),2,tip)
        if(back)oval(0,y,r-1,r-1,hair)
        else{
          const d=Math.floor(r*.52)
          rect(1-d,y-1,1,3,ink);rect(1+d,y-1,1,3,ink)
          oval(1,y+Math.floor(r*.5),Math.ceil(r*.16),1,ink)
          if(r>10){rect(-10,y+1,4,3,'#ed8472');rect(8,y+1,4,3,'#ed8472');rect(4,y-6,5,2,white)}
        }
        if(frame===6||frame===7)for(let j=0;j<10;j++){
          const angle=j*Math.PI/5
          const x=Math.round(15*Math.cos(angle)),h=Math.round(15*Math.sin(angle))-28
          plus(x,h,2,j%2?'#fec935':white)
          rect(x,h,2,2,red)
        }
        return
      }
      panel(-7,-29,15,14,shade,ink,2)
      rect(-6,-26,13,8,skin);rect(-4,-19,10,2,skin)
      rect(-8,-23,2,4,ink);rect(-7,-22,2,3,shade)
      if(!back){
        rect(-1,-22,1,2,ink);rect(5,-22,1,2,ink)
        rect(-3,-20,2,1,'#ed906c');rect(6,-20,1,1,shade)
        rect(2,-18,3,1,'#8e4939');rect(3,-20,1,1,shade)
        if(k===6||k===9||doctor||role==='scientist'){
          for(const x of [-3,3]){
            rect(x,-23,5,1,ink);rect(x,-22,1,2,ink);rect(x+4,-22,1,2,ink)
            rect(x+1,-20,3,1,ink);rect(x+1,-22,1,1,white)
          }
          rect(1,-22,3,1,ink)
        }
      }
      panel(-7,-31,15,7,hair,ink,2)
      rect(-6,-28,13,4,hair);rect(-6,-27,4,6,hair)
      if(back){rect(-6,-26,13,9,hair);rect(-3,-17,7,1,hair);rect(-6,-22,2,4,tip)}
      if(k%3===0){rect(-4,-32,7,3,ink);rect(-3,-31,5,3,hair);rect(-4,-27,5,4,hair)}
      else if(k%3===1){rect(-2,-26,5,3,hair);rect(5,-26,2,3,hair)}
      else {rect(-5,-26,6,3,hair);rect(6,-26,1,4,hair)}
      rect(-4,-29,7,1,tip);rect(-5,-28,3,2,tip);rect(4,-28,2,1,tip)
      if(role==='scientist'){panel(-8,-24,16,5,'#7ae0ed',ink);rect(-3,-23,1,3,white);rect(3,-23,2,3,white)}
      if(role==='tech'){panel(-7,-32,15,6,'#3fc59b',ink,2);rect(-5,-30,10,1,'#9bf2c1')}
      if(nurse||clerk){
        panel(-5,-34,13,7,white,ink,2);rect(-4,-29,11,1,'#94c7d5')
        plus(1,-31,1,red)
      }
      if(action==='ice'){
        rect(-9,-33,20,31,'#76deff66');rect(-8,-34,18,2,'#b7f6ff');rect(-9,-3,20,2,'#3195c6');rect(-10,-32,2,29,'#60cef9');rect(10,-32,2,29,'#3195c6')
        line(-8,-29,-3,-33,white,2);line(6,-11,10,-15,white);rect(-9,-25,1,12,'#a9f6ff')
      }
      if(action==='hair'){
        for(let i=0;i<7;i++)oval(Math.round(Math.cos(i)*8),-31+Math.round(Math.sin(i)*5),6,5,ink)
        for(let i=0;i<7;i++)oval(Math.round(Math.cos(i)*8),-31+Math.round(Math.sin(i)*5),5,4,i%2?'#884e9b':'#b166ab')
      }
    })
  }
  // Interior sprites, anchored at the floor centre. Reflections share the same joinery.
  function plant(x=0,y=0,s=0){
    c.save();c.translate(x,y)
    shadow(0,0,6,2)
    panel(-5,-9,10,10,'#b45936','#593738',2)
    rect(-4,-7,4,6,'#f29950');rect(-5,-9,10,2,'#ffbf73')
    rect(-6,-11,12,3,'#914635');rect(-5,-11,10,1,'#ffbc6c')
    for(const [i,j] of [[-5,-18],[4,-17],[0,-21],[-6,-14],[6,-13],[0,-14]]){
      line(0,-11,i,j,'#255641',2)
      oval(i,j,3,4,'#1a5443');oval(i,j-1,2,3,s?'#3f9961':'#57aa45')
      rect(i-1,j-3,2,3,'#afdc56')
    }
    if(s)for(let i=-1;i<=1;i++){oval(i*4,-18+i*2,2,2,'#ed5857');rect(i*4,-18+i*2,1,1,'#ffde60')}
    c.restore()
  }
  function monitor(x,y){
    panel(x-4,y-3,9,4,'#7392a0',ink)
    panel(x-7,y-13,14,12,'#c3d5d4',ink,2)
    rect(x-5,y-11,10,7,'#21537a');rect(x-4,y-10,8,5,'#4ea7b9')
    line(x-3,y-6,x-2,y-8,'#9dfebc');line(x-2,y-8,x,y-7,white)
    rect(x+3,y-3,2,1,'#34a27b')
  }
  function furniture(type,rev=false){
    return sprite('F'+type+rev,148,108,()=>{
      c.translate(74,83);if(rev)c.scale(-1,1)
      const wood=['#ffcf7f','#d98b4c','#945331'], steel=['#f9ffed','#b3d1d3','#789cac'],
        sea=['#96ebe2','#39b8bf','#25728c'],blue=['#89cdf1','#4989cd','#385699'],
        pink=['#ff9d80','#e15756','#a3364b'], violet=['#dfc4f8','#ad81d0','#695998']
      function block(u,v,z,w,d,h,palette=steel){box(u,v,z,w,d,h,...palette)}
      function bottle(x,y,i) {
        const color=['#e54d52','#4da1bc','#f4a443','#62b27a','#9661bb'][i%5]
        rect(x,y-4,3,5,color);rect(x,y-5,3,1,ink);rect(x,y-3,2,2,white)
      }
      function shelf(kind){
        const drugs=kind==='drugs', books=kind==='books'
        const w=30,h=books?27:32
        shadow(0,0,16,4)
        block(-15,-5,0,w,10,h,books?wood:steel)
        for(let j=0;j<3;j++){
          for(let i=0;i<26;i++) {
            const y=Math.floor(i/2)-h-1+j*9
            rect(i-23,y,1,7,drugs?'#437582':books?'#753e34':'#87b1bf')
            rect(i-23,y+7,1,1,books?'#ffd49a':white)
          }
          if(drugs)for(let i=0;i<6;i++)bottle(i*4-22,Math.floor(i*2)-h+5+j*9,i*i+j*3)
          else if(books)for(let i=0;i<8;i++){
            let x=i*3-22,y=-h+5+j*9+Math.floor(i*1.5)
            rect(x,y-5,2,6,[red,'#5998ae','#f8ce4d',white,'#63b488'][(i+3*j)%5])
            rect(x,y-4,2,1,white)
          }
          else line(-14,-h+10+j*9,-9,-h+12+j*9,ink)
        }
      }
      switch(type){
      case 'plant': case 'flower': plant(0,0,type==='flower');break
      case 'bench': case 'couch':{
        let couch=type==='couch',p=couch?pink:blue
        shadow(0,1,19,5)
        for(let u of [-14,11])for(let v of [3,-6])block(u,v,0,3,3,5)
        for(let i=-1;i<=1;i++){
          block(-5+i*11,-7,6,11,4,couch?14:12,p)
          block(-5+i*11,-3,4,11,11,couch?6:3,p)
        }
        for(let u of [-17,15])block(u,-5,5,3,13,couch?10:6,couch?p:steel)
        break
      }
      case 'drugs':case 'files':case 'books':shelf(type);break
      case 'desk': case 'table':case 'counter':{
        const low=type==='table',h=low?9:15
        shadow(0,0,19,6)
        for(let u of [-15,10])block(u,-6,0,6,13,h-1,wood)
        block(-16,-8,h-3,33,17,3,type==='counter'?sea:wood)
        if(low){block(-6,-4,h,10,8,1,steel);bottle(8,-6,2)}
        else if(type==='desk'){
          monitor(-4,-h)
          block(-5,3,h,9,4,1)
          block(8,0,h,6,7,1);bottle(11,-h+1,0)
        }else{
          for(let i=0;i<4;i++)bottle(i*4-14,-h-2+i*2,i)
          block(3,-6,h,9,6,6);plus(5,-h-1,2,red)
        }
        break
      }
      case 'reception':
        shadow(0,1,31,9)
        block(-28,-14,0,9,30,16,wood);block(-29,-15,15,11,32,3,sea)
        block(-19,4,0,47,12,15,wood)
        for(let i=0;i<10;i++)line(i*4-32,-19+i*2,i*4-32,-10+i*2,'#b36239')
        block(-20,3,15,50,14,3,sea)
        panel(-21,-15,13,12,white,ink,2);plus(-15,-9,2,red)
        monitor(-12,-22)
        block(0,8,18,9,6,1)
        rect(-23,-30,5,2,'#fbd951');rect(-22,-32,3,3,'#ffda70')
        line(-23,-28,-18,-26,ink)
        panel(10,-11,7,6,white);rect(12,-10,3,2,red)
        plant(20,-5,1)
        break
      case 'stool':
        shadow(0,0,7,2);block(-2,-2,0,4,4,8)
        block(-5,-5,6,11,11,2,blue);block(-6,-5,8,3,11,9,blue);break
      case 'bed': case 'dream':{
        let dream=type==='dream'
        shadow(0,0,18,5)
        for(let u of [-7,5])for(let v of [-16,13])block(u,v,0,2,2,6)
        block(-8,-17,4,16,34,4);block(-8,-17,4,16,3,14,dream?violet:steel)
        block(-7,-14,8,14,27,3);block(-5,-13,11,10,7,2)
        block(-8,-4,8,16,19,5,dream?violet:sea)
        block(-8,-4,12,16,3,2)
        block(-8,14,4,16,3,10)
        if(dream){oval(13,-25,8,8,'#ffcf4f');oval(16,-27,6,6,'#8968ac')}
        break
      }
      case 'iv':
        shadow(0,0,5,2);rect(-5,-2,11,2,ink)
        rect(-1,-29,3,28,ink);rect(0,-28,1,27,white);rect(-5,-30,11,2,ink)
        panel(-7,-28,6,10,'#a6e5ea');rect(-6,-23,4,4,'#4cb5db')
        line(-4,-18,-6,-9,'#51728c');break
      case 'snack':{
        shadow(0,0,14,5);block(-10,-6,0,20,12,32,['#ffe487','#f3ac37','#b95a38'])
        panel(-15,-33,15,21,'#49375b')
        for(let i=0;i<3;i++)for(let j=0;j<2;j++){
          const x=-14+i*4,y=-31+j*9
          rect(x,y,4,7,[red,'#64bf78','#dd73b3','#528ed5','#f3ac37','#e15e3c'][j*3+i])
          rect(x,y,4,1,white);rect(x+1,y+3,2,2,white)
        }
        panel(-12,-10,10,4,ink);rect(1,-19,2,4,teal);rect(1,-19,1,1,white);break
      }
      case 'ct':case 'mri':{
        const m=type==='mri'
        shadow(0,0,28,9)
        block(-11,-12,0,24,24,8,steel)
        for(let j=m?17:7;j>=0;j--){
          if(j===0||j===(m?17:7))oval(j,-21-Math.floor(j/2),20,22,ink)
          oval(j,-21-Math.floor(j/2),19,21,j===0?'#f0faf2':j%7===1?'#608898':m?'#98b5d0':'#74bdbb')
        }
        oval(0,-21,14,16,m?'#6267b4':'#148b91')
        oval(0,-21,12,14,m?'#adb6fa':'#87ece1')
        oval(0,-21,11,13,'#263550');oval(2,-22,8,10,'#47647e')
        panel(14,-22,6,9,'#4d7986');rect(16,-20,2,2,'#9ef493');rect(16,-16,2,2,red)
        block(-4,14,0,8,9,10,steel)
        block(-6,1,8,12,34,4,m?violet:sea)
        block(-5,0,12,10,34,2,steel)
        break
      }
      case 'lab':{
        shadow(0,0,22,6);block(-16,-7,0,32,14,14,sea);block(-17,-8,14,34,16,3,steel)
        for(let i=-1;i<=1;i++){
          let x=i*10,y=-21+i*5
          panel(x-2,y-14,5,10,'#a2d7df')
          oval(x,y-5,5,6,ink);oval(x,y-5,4,5,'#bfe9ec')
          oval(x,y-4,4,3,[red,'#a85ad9','#28b678'][i+1])
          rect(x-2,y-8,2,3,white);rect(x-3,y-15,7,2,ink)
        }
        break
      }
      case 'bubble':{
        shadow(0,0,21,7);block(-12,-8,0,25,17,5,blue)
        panel(-12,-37,10,37,'#198e99');panel(-9,-43,26,9,'#80d4be')
        oval(-6,-30,10,10,ink);oval(-6,-30,9,9,'#f8eed0')
        for(let j=0;j<5;j++)rect(-13+j*3,-34+Math.abs(j-2),2,2,j>2?red:teal)
        line(-6,-30,-2,-35,red,2);rect(-6,-12,10,5,ink);rect(-5,-11,8,2,'#ffbe35')
        panel(8,-29,10,24,'#ed7647');rect(11,-28,2,21,'#ffa86b')
        rect(11,-36,4,8,ink);panel(4,-39,18,5,'#3e8996')
        break
      }
      case 'machine':case 'vendor':case 'tv':{
        let tv=type==='tv',v=type==='vendor'
        shadow(0,0,14,5)
        block(-10,-6,0,20,12,tv?21:32,tv?steel:v?pink:blue)
        if(tv){panel(-15,-22,16,14,'#36415f');rect(-13,-20,12,9,'#61b6c7');line(-11,-13,-6,-17,white,2);rect(-13,-7,10,1,ink)}
        else{
          panel(-15,-33,13,20,v?'#f8deac':'#174862')
          if(v){
            for(let j=0;j<3;j++)for(let i=0;i<3;i++)bottle(-14+i*4,-27+6*j,i+j*2)
            panel(-13,-10,10,4,ink);rect(-1,-20,3,5,'#852639');rect(0,-19,1,2,'#ffc64e')
          }else{
            line(-13,-25,-10,-25,'#76f893');line(-10,-25,-9,-29,'#76f893')
            line(-9,-29,-7,-20,'#76f893');line(-7,-20,-5,-25,'#76f893')
            for(let j=0;j<3;j++)rect(-13+j*4,-10+j*2,3,2,white)
          }
        }
        break
      }
      case 'cooler':
        shadow(0,0);block(-5,-5,0,10,10,17)
        panel(-6,-30,12,14,'#539ece',ink,2)
        rect(-4,-28,3,9,'#95deed');rect(-5,-21,10,1,'#246ea1');rect(-6,-12,6,6,'#528199')
        rect(-2,-11,2,2,red);rect(-5,-12,2,2,white);break
      case 'thaw':case 'hair':case 'audio':{
        let p=type==='thaw'?blue:type==='hair'?pink:violet
        shadow(0,0,21,6)
        for(let i=0;i<3;i++){
          oval(0,-2-i*3,20-i*2,9-i,ink);oval(0,-4-i*3,19-i*2,8-i,i===1?p[1]:i===2?'#426079':p[0])
        }
        if(type==='hair'){
          for(let side of [-1,1]){
            panel(side*13-4,-37,9,30,white)
            for(let k=0;k<4;k++)line(side*13-2,-31+6*k,side*13+1,-34+6*k,k%2?red:teal,2)
          }
          panel(-16,-43,33,10,'#e26254',ink,3)
          oval(0,-42,10,5,ink);oval(0,-43,9,4,'#fa9270')
          panel(-9,-27,19,17,'#a93d45',ink,3);rect(-7,-25,15,8,'#f27758')
          panel(-12,-17,25,9,'#d9493d',ink,2);rect(-10,-16,20,2,'#ffb188')
        }else if(type==='audio'){
          for(let i=0;i<5;i++){
            oval(0,-22,16-i,18-i,i===0||i===4?ink:p[Math.min(2,i-1)])
          }
          oval(0,-20,11,12,'#5a427c')
          for(let s of [-1,1]){
            panel(s*13-5,-26,11,18,'#473264',ink,3);panel(s*13-3,-24,7,14,'#f6b452',ink)
          }
          rect(-1,-26,2,10,white);rect(-1,-26,6,2,white);oval(-3,-16,3,2,white)
        }else{
          panel(-15,-40,31,34,p[1],ink,3)
          panel(-12,-37,25,29,'#216685',ink,3)
          rect(-10,-33,20,20,'#42b6d2');rect(-8,-31,4,16,'#a1edf6')
          line(-7,-23,3,-33,'#b5fbfc',2);line(-3,-21,6,-30,'#8ce4f0',2)
          oval(0,-39,16,7,ink);oval(0,-40,15,6,p[0]);oval(0,-41,10,4,p[2])
          panel(-4,-51,9,9,'#ff5549',ink,2);rect(-2,-49,3,3,white)
          for(let s of [-1,1])panel(14*s-3,-37,6,29,p[2])
          for(let i=-1;i<=1;i++)rect(i*5-2,-10,4,2,i?white:'#fdd44c')
        }
        break
      }
      }
    })
  }
  const tones={
    gp:['#f6e3af','#edd39b','#da8a41'],drug:['#d1eed2','#b3dfc6','#269776'],
    ward:['#d3eafa','#baddef','#3981bc'],thaw:['#c5e7ed','#a0d5df','#3588b3'],
    audio:['#e7def4','#d5c3e5','#9465ac'],lounge:['#fbe1bc','#f2cb9c','#d66450'],
    hair:['#fbe0d7','#f6c2b9','#cd5087'],dream:['#e5d8fc','#cfbee8','#8266c1'],
    ct:['#d5ebea','#b7dedc','#32899c'],mri:['#e2e1fc','#cbcdeb','#6575ac'],
    lab:['#ceecd9','#aed9cd','#26986e'],bubble:['#ffe4d0','#f2c8b6','#e66646'],
    hall:['#f6f1d9','#eee8d0','#35888e']
  }
  function wall(type,rev,part,low=false) {
    return sprite('W'+[type,rev,part,low].join(),54,74,()=>{
      c.translate(27,54);if(rev)c.scale(-1,1)
      let tint=tones[type][2]
      if(part==='gap'){
        box(0,0,0,2,3,low?9:30,white,teal,'#3e5978')
        box(18,0,0,2,3,low?9:30,white,teal,'#3e5978')
        if(!low)box(0,0,29,20,3,4,white,tint,teal)
        return
      }
      const h=low?8:36
      box(0,0,0,20,4,h,'#e4efe0',rev?'#c3d6d2':'#fff2d0','#6e8f98','#334960')
      for(let i=0;i<20;i++){
        let y=Math.floor(i/2)+1
        rect(i-4,y-2,1,3,rev?'#416474':'#52788c')
        rect(i-4,y-4,1,2,'#bdd5ce')
        if(!low){
          rect(i-4,y-10,1,6,rev?'#88b9bd':'#b2dbd1')
          rect(i-4,y-14,1,4,tint);rect(i-4,y-15,1,1,white)
          rect(i-4,y-33,1,3,rev?'#649da0':'#82b4ab');rect(i-4,y-34,1,1,'#447184')
        }else rect(i-4,y-7,1,3,tint)
      }
      if(part==='window'){
        for(let i=0;i<18;i++){
          const y=Math.floor((i+1)/2)-29
          rect(i-3,y,1,17,'#466281')
          if(i>0&&i<17){
            rect(i-3,y+1,1,15,'#e7f7e2')
            if(i!==8&&i!==9){
              rect(i-3,y+2,1,12,'#62a6cb')
              rect(i-3,y+4,1,9,'#97dbe7')
              rect(i-3,y+13,1,2,'#70b6d9')
              if(i%9<3)rect(i-3,y+3,1,7,'#ddf7ee')
            }
          }
        }
        line(-4,-14,13,-6,white,2)
      }else if(part==='poster'||part==='chart'){
        for(let i=0;i<12;i++){
          const y=Math.floor(i/2)-26
          rect(i,y,1,15,'#48627a')
          if(i&&i<11)rect(i,y+1,1,13,white)
        }
        if(part==='poster')plus(6,-16,2,red)
        else for(let j=0;j<4;j++)for(let i=0;i<=j;i++)rect(5-j+i*2,-22+j*3+i,2,2,j===2?red:'#3e5b6c')
      }else if(part==='clock'){
        oval(5,-21,7,8,ink);oval(5,-21,6,7,'#e24942');oval(5,-21,5,6,white)
        rect(5,-25,1,5,ink);line(5,-21,8,-19,ink)
      }
    })
  }
  function floor(map){
    const rand=random(392+map.site)
    const locationsFloor=[tones.hall,['#dbefdf','#c0e6dd'],['#fae3bd','#f0c7ab'],['#e0e5f6','#cddfec']]
    return paint(2048,1360,()=>{
      c.translate(1024,480)
      const lawns=['#8dbe56','#89c691','#d2b662','#acccbd']
      rect(-1024,-480,2048,1360,lawns[map.site])
      for(let i=0;i<14000;i++){
        const x=Math.floor(rand()*2048)-1024,y=Math.floor(rand()*1360)-480
        oval(x,y,Math.floor(rand()*12),Math.floor(rand()*6),rand()<.5?'#689e4228':'#b1db682e')
      }
      for(let i=0;i<65000;i++){
        const x=rand()*2048-1024,y=rand()*1360-480
        rect(x,y,1+rand()*2,1,rand()<.5?'#78ad45':'#b4d863')
        if(i%10===0){
          rect(x-1,y-2,1,2,'#5b9f49');rect(x+2,y-2,1,2,'#6fa33a')
          if(i%50===0)rect(x,y-3,2,2,rand()>.5?white:'#ffcf3a')
        }
      }
      for(let u=-44;u<69;u++)for(let v=-42;v<66;v++){
        const x=20*(u-v),y=10*(u+v)
        if(v>=21&&v<26){
          plane(x,y,20,20,(u+v)%3===1?'#797f8b':'#767d8a')
          if(v===23&&u%2===0)plane(x-9,y+4,21,2,'#f6e5b2')
          if(v===21||v===25)plane(x-(v===25?17:1),y+(v===25?8:0),20,2,'#e9eece')
          if(u===8||u===9)for(let j=0;j<2;j++)plane(x-j*10+1,y+j*5+2,16,5,'#e2e5d7')
          continue
        }
        if(v===20||v===26||(u>=-1&&u<=map.width&&v>=-1&&v<=18)||(v===19&&u>=7&&u<11)){
          plane(x,y,20,20,'#9fa897');plane(x,y,19,19,'#d9d5b6')
          plane(x,y+1,18,18,(u+v)%2?'#c7c7ae':'#d2cdb6')
        }
      }
      plane(10,16,map.width*20,360,'#385f5444')
      plane(4,12,map.width*20,360,'#314d6744')
      box(0,0,-9,map.width*20,360,9,'#b0ccbc','#628499','#436379')
      for(let i=0;i<map.width;i++)for(let j=0;j<18;j++){
        const r=map.rooms.find(a=>a.type!=='desk'&&Hospital.inside({x:i,y:j},a))
        const colors=r?tones[r.type]:locationsFloor[map.site],x=(i-j)*20,y=(i+j)*10
        plane(x,y,20,20,'#a5b9ae')
        plane(x,y,19,19,'#fcf5dc')
        plane(x,y+1,18,18,colors[(i+j)%2])
        for(let k=0;k<6;k++)rect(x+rand()*15-7,y+6+rand()*8,1,1,rand()>.4?'#50767618':'#ffffe966')
        if(r&&(i===r.x||j===r.y))plane(x,y,i===r.x?10:20,j===r.y?10:20,'#36567536')
      }
      // Open the foundation at the threshold. The pavement meets the lobby floor here.
      plane(-200,260,40,60,'#7f9c98')
      for(let i=0;i<2;i++)for(let j=0;j<3;j++){
        const x=-200+i*20-j*20,y=260+i*10+j*10
        plane(x,y,19,19,'#f4eacb')
        plane(x,y+1,18,18,'#d6d4ba')
      }
      plane(-159,249,38,21,'#28648c');plane(-159,250,36,19,'#379baa')
      for(let i=0;i<5;i++)line(-171+6*i,258+3*i,-160+6*i,253+3*i,'#80d3c6')
    })
  }
  function tree(k,small=false,site=0){
    return sprite('T'+k+small+site,88,110,()=>{
      c.translate(44,97)
      let rand=random(4805+k*59)
      const regional=[null,
        ['#15534f','#26786a','#309f86','#66c985','#b1e679'],
        ['#722e34','#a5432e','#d85b30','#fb9030','#ffce48'],
        ['#3f435d','#526d84','#639696','#91c7ae','#dbede5']]
      const pal=site&&k%3?regional[site]:[
        ['#224d41','#307446','#4c9b44','#7fbc3c','#b9d750'],
        ['#215344','#31734b','#419851','#6bb951','#a7da64'],
        ['#415a38','#648135','#98ae35','#c4cc3c','#f7e159'],
        ['#1a5443','#2b7756','#4aa863','#74c15b','#b6de68']
      ][k%4]
      const h=small?9:35+Math.floor(rand()*18)+(k%3)*5
      oval(6,-2,small?14:26,small?6:11,'#2f663d55');oval(0,0,small?11:14,5,'#30543466')
      if(!small){
        line(-3,-6,14,-h/2,'#33623e66',7)
        line(-4,-h,-4,-8,'#503b31',9);rect(-3,-h,4,h-2,'#996143');rect(-2,-h,2,h-4,'#c18b45')
        line(-7,-2,-2,-11,'#6c452d',3);line(6,-2,1,-11,'#563927',3)
      }
      const tufts=small?[[0,0,10],[-7,0,7],[7,1,6]]:[[-9,5,16],[9,5,16],[0,-4,18],[-14,-5,11],[12,-8,12],[0,-16,13],[-5,1,13]]
      for(const [a,b,l] of tufts){
        let x=a+Math.round(rand()*6-3),y=b-h,r=l+Math.floor(rand()*4)-(k%3)
        oval(x,y,r+1,r,pal[0]);oval(x,y-1,r,r-1,pal[1]);oval(x-1,y-3,r-1,r-3,pal[2])
        for(let i=0;i<34;i++){
          const dx=(rand()*2-1)*(r-2),dy=(rand()*2-1)*(r-2)
          if(dx*dx+dy*dy>r*r*.8)continue
          const col=dy+dx/2+rand()*4<0?3:2
          const w=1+Math.floor(rand()*3)
          oval(x+dx,y+dy,w,w,pal[col-1]);oval(x+dx-1,y+dy-2,w,w-1,pal[col])
          if(rand()>.4)rect(x+dx-1,y+dy-w-1,w,1,pal[col+1])
        }
      }
      if(small&&k%2===1)for(let i=0;i<7;i++){
        let x=rand()*21-10,y=-rand()*9-6
        oval(x,y,2,2,i%2===0?'#ef6352':white);rect(x-1,y-1,2,2,'#ffd239')
      }
    })
  }
  function ambulance(){
    return sprite('ambulance',144,103,()=>{
      c.translate(72,75)
      oval(2,0,51,16,'#33436066')
      box(-30,-13,3,62,26,13,'#fffcd8','#ece8d8','#9faec1')
      box(-30,-13,16,43,26,18,'#fffcee','#f5f3de','#c0d6da')
      box(13,-12,16,14,24,10,'#dbecd9','#254568','#284463')
      box(14,-11,25,13,23,2,white,white,'#e4dbcd')
      for(let i=0;i<62;i++)rect(-43+i,Math.floor(i*.5)-21,1,4,'#e94c39')
      rect(24,6,6,3,'#ffe572');rect(39,0,4,3,'#ffc532')
      for(const i of [-32,8]){
        let y=i*.5+13
        oval(i,y,7,8,ink);oval(i,y,4,5,'#819599');oval(i,y,2,3,'#dce9d9')
      }
      box(13,-7,27,4,13,4,'#ff8673',red,'#a8323d')
      plus(-21,-22,4,'#dd3d37')
      plane(-14,-43,5,17,red);plane(-26,-43,17,5,red)
      rect(4,-16,8,6,'#86cad6');rect(4,-17,2,7,ink)
    })
  }
  function entrance(step){
    return sprite('entry'+step,120,108,()=>{
      c.translate(60,75)
      // The leaves run on a rail parallel to the front wall, 2 screen pixels per rise.
      for(let u=-23;u<23;u++){
        const y=Math.floor(u/2)
        rect(u,y-1,1,3,'#41667a');rect(u,y,1,1,'#a6c7c8')
      }
      for(const side of [-1,1]){
        // Glazed pockets behind the moving leaves keep the rail covered when open.
        for(let i=20;i<40;i++){
          const u=side*(i+1)-(side<0?1:0),y=Math.floor(u/2)
          rect(u,y-41,1,40,'#73c3d56b')
          rect(u,y-21,1,3,'#c9e7de')
          rect(u,y-5,1,4,'#32687b')
          rect(u,y-41,1,3,'#3d8291')
          rect(u,y-42,1,1,white)
        }
        box(side*41-1,-1,0,2,3,42,white,'#6da5b4','#3a6176')
        for(let i=0;i<20;i++){
          const u=side*(i+step)-(side<0?1:0),y=Math.floor(u/2)
          if(i===0||i===19){
            rect(u,y-41,1,41,'#25526c')
            continue
          }
          rect(u,y-41,1,40,'#74cce893')
          rect(u,y-39,1,2,'#316d89')
          rect(u,y-36,1,2,'#b8f4f6')
          rect(u,y-21,1,3,'#e2f6f2')
          rect(u,y-19,1,1,'#3198a9')
          rect(u,y-5,1,4,'#407a90')
          rect(u,y-5,1,1,'#b3e3e4')
          if(i===1||i===18)rect(u,y-37,1,32,'#a2dee3')
          if(i>=4&&i<=12)rect(u,y-24-i,1,3,'#e2fbf599')
        }
      }
      for(const u of [-24,20]){
        box(u,-2,0,4,5,41,white,'#b3ddd6','#538697')
        box(u,-2,1,4,5,4,white,teal,'#235575')
      }
      box(-25,-4,40,51,8,7,white,'#339caa','#21556d')
      panel(-12,-60,22,20,white,ink,3)
      plus(-1,-50,4,red)
      panel(-5,-40,8,4,'#254459');rect(-3,-39,4,2,step?'#7ffa77':'#ffb844')
    })
  }
  function mood(n){
    return sprite('mood'+n,14,15,()=>{
      oval(7,7,6,6,ink);oval(7,7,5,5,['#fd7055','#ffc854','#99dc65'][n])
      rect(4,5,2,2,ink);rect(9,5,2,2,ink);rect(6,3,3,1,white)
      rect(5,n===0?8:9,5,1,ink)
      if(n!==1)for(const x of [4,10])rect(x,n===0?9:8,1,1,ink)
    })
  }
  function scan(type,frame,rev=false){
    return sprite('scan'+type+frame+rev,96,77,()=>{
      c.translate(48,57);if(rev)c.scale(-1,1)
      const slide=Math.round(Math.sin(Math.PI*frame/32)*16)
      c.save()
      c.beginPath();c.rect(-44,-41,52,55);c.clip()
      c.translate(-9+slide,-14-Math.floor(slide/2))
      line(-19,10,0,0,ink,6);line(-18,11,0,1,'#53a4cf',4)
      line(-16,7,-4,1,ink,8);line(-16,8,-4,2,'#80d6c0',6)
      panel(-3,-6,12,11,'#ffc997',ink,2);rect(5,-5,3,7,'#6f3b2c')
      rect(-1,-4,2,1,ink);rect(0,-1,2,1,ink)
      c.restore()
      if(frame>4&&frame<28){
        const x=-7-(frame%7)
        line(x,-15,x+7,-10,type==='ct'?'#ff6b60':'#78ffeb',2)
        rect(-4,-41,8,2,frame%2?'#42ed85':white)
      }
    })
  }
  function pump(frame){
    return sprite('pump'+frame,96,82,()=>{
      c.translate(48,62)
      if(frame<7){
        const y=-56+Math.min(frame,5)*2
        line(27,-50,11,-59,ink,4);line(11,-59,-1,y-5,ink,4)
        line(28,-49,12,-58,'#81b8c5',2);line(12,-58,0,y-4,'#aedbda',2)
        panel(-3,y-5,7,6,'#f69440');rect(0,y,1,4,ink)
      }else if(frame<19){
        const j=frame%4<2?0:6
        line(21,-28,20,-9,ink,3);line(20,-9,6,-18,ink,3)
        line(22,-28,21,-8,'#eca339');line(21,-8,7,-17,'#eca339')
        rect(18,-39+j,4,13-j,ink);panel(12,-41+j,17,5,red)
        line(18,-29,18,-20,'#61828b',4)
        for(let i=0;i<3;i++)rect(16,-25+2*i,8,1,white)
      }
    })
  }
  function effect(type,frame){
    return sprite('fx'+type+frame,48,50,()=>{
      for(const a of [-1,1]){
        const n=(frame+(a===1?4:0))%8
        const x=24+a*(12+Math.round(2*Math.sin(n))),y=36-n*4
        if(type==='thaw'){
          oval(x,y,2,3,'#f67b35');rect(x-1,y,3,3,'#ffda59')
          rect(x-1,y-5,2,3,'#f67b35')
        }else if(type==='audio'){
          oval(x,y,3,2,'#653792');rect(x+1,y-7,2,7,'#653792')
          rect(x+2,y-7,3,2,'#653792')
        }else{
          plus(x,y,3,'#276755');plus(x,y,2,type==='ward'?'#6aee8a':'#f8d276')
        }
      }
    })
  }
  function koi(frame,flip){
    return sprite('koi'+frame+flip,42,34,()=>{
      c.translate(21,27);if(flip)c.scale(-1,1)
      shadow(0,0,10,3)
      c.translate(0,-10-frame)
      for(let i of [-1,1]){
        line(-13,-2+i*5,-6,-2,ink,4);line(-12,-1+i*5,-5,-1,'#f3832b',2)
      }
      oval(1,0,10,7,ink);oval(1,0,9,6,'#ed542d')
      oval(2,1,8,4,'#ffad33');oval(4,3,5,2,white)
      panel(-6,-6,6,10,'#f67920','#e35229')
      panel(-4,-9,10,5,white);plus(1,-7,1,red)
      rect(0,-3,11,2,ink);rect(1,-2,4,3,ink);rect(7,-2,3,3,ink)
      rect(2,-2,1,1,white);rect(8,-2,1,1,white);rect(9,2,3,1,red)
    })
  }
  function postcard(id){
    return sprite('site'+id,96,56,()=>{
      const rand=random(160+id),roof=[red,'#239aa5','#be5333','#666cad'][id]
      rect(0,0,96,56,['#99d9ef','#62cbe1','#f6bd78','#b5c6ec'][id])
      oval(75,12,7,7,'#fff2ad')
      for(let x of [11,41,88]){
        const y=7+Math.floor(rand()*9)
        oval(x,y,8,2,white);oval(x+2,y-2,4,3,white)
      }
      for(let i=0;i<12;i++){
        const x=i*9,h=6+Math.floor(rand()*17)
        if(id===3){
          rect(x,33-h,8,h,'#7988b6')
          for(let j=0;j<h-3;j+=4)rect(x+2,35-h+j,4,2,'#bce1e9')
        }else oval(x,34,18,h*.6,id===2?'#cc7848':'#65a572')
      }
      rect(0,32,96,24,['#97c75c','#f3d48c','#e2ab52','#97c7b8'][id])
      if(id===1){
        rect(0,27,96,8,'#35a8c7')
        for(let i=0;i<18;i++)rect(rand()*96,27+rand()*8,6,1,'#9ee7ef')
        rect(84,18,1,12,ink)
        for(let j=0;j<8;j++)rect(85,19+j,j,1,white)
        rect(79,28,12,2,red)
      }
      rect(0,48,96,7,'#737e87')
      for(let i=0;i<96;i+=12)rect(i,51,6,1,white)
      for(let x of [5,15,77,90]){
        const y=39+Math.floor(rand()*8)
        rect(x-1,y-12,3,13,'#785037')
        oval(x,y-12,6,8,id===2?'#a54a2c':'#287059')
        oval(x-1,y-14,5,6,id===2?'#f56a35':'#67a84d')
        oval(x-2,y-16,3,3,id===2?'#ffb034':'#a5d35b')
      }
      panel(22,26,49,19,'#ebca95')
      panel(21,24,51,5,roof)
      for(let i=25;i<70;i+=8)panel(i,32,5,7,'#6cc7d3')
      panel(35,17,23,28,white);panel(33,15,27,5,roof)
      plus(46,25,3,red)
      panel(39,31,15,14,'#3694a4');rect(40,32,12,3,'#98dfed');rect(46,32,1,12,ink)
      rect(35,44,23,2,'#ac8d75');rect(33,46,27,2,'#f5e7be')
    })
  }
  function icon(type){
    return sprite('icon'+type,24,24,()=>{
      const gold='#ffbd32', dark='#a45626',blue='#468bce',green='#4fb874',pale='#a6e3f2'
      const stroke=(x,y,w,h,col)=>{rect(x,y,w,h,ink);rect(x+1,y+1,w-2,h-2,col)}
      function coin(x,y){
        panel(x,y,13,7,dark,ink,2);rect(x+2,y+3,9,2,gold)
        for(let j=3;j<11;j+=3)rect(x+j,y+4,1,1,dark)
        oval(x+6,y+2,5,2,'#ffe865');rect(x+4,y+2,5,1,'#ec9236')
      }
      function head(x,y,hat,shirt){
        panel(x-5,y+4,12,7,shirt,ink,2);rect(x,y+6,2,3,white)
        panel(x-4,y-4,10,10,'#ffbf82',ink,2)
        rect(x-3,y-3,8,3,'#82412c');rect(x-2,y-2,2,3,'#82412c')
        rect(x-1,y+1,1,2,ink);rect(x+3,y+1,1,2,ink)
        if(hat){panel(x-4,y-7,10,6,white,ink,2);plus(x+1,y-4,1,red)}
      }
      function heart(x,y) {
        const widths=[3,5,6,6,6,6,5,4,3,2,1]
        for(let i=0;i<widths.length;i++){
          const w=widths[i]
          rect(x-w,y+i,w*2+1,1,ink)
          if(i>0&&i<10)rect(x-w+1,y+i,2*w-1,1,i>6?'#c93445':'#f85450')
        }
        rect(x-1,y,3,1,'#0000');rect(x,y+1,1,1,ink);rect(x-3,y+2,2,2,'#ffb295')
      }
      switch(type){
      case 'logo':case 'cured':
        for(let i=0;i<2;i++){
          c.save();if(i){c.translate(24,0);c.scale(-1,1)}
          for(let j=0;j<3;j++){
            panel(j*2,6+j*3,10,5,'#a9d6ec',ink,1)
            rect(j*2+1,7+j*3,6,2,white)
          }
          c.restore()
        }
        for(let i=0;i<14;i++){
          let w=[4,6,7,7,7,7,7,6,5,4,3,2,1,0][i]
          rect(12-w,4+i,w*2+1,1,ink)
          if(i&&w)rect(13-w,4+i,w*2-1,1,i<8?'#fc504a':'#c73744')
        }
        rect(11,4,3,1,ink);rect(12,5,1,1,ink)
        rect(8,6,2,1,'#ffb090');plus(12,10,2,white);break
      case 'cash':coin(1,15);coin(1,11);coin(1,7);coin(1,3);coin(10,16);coin(10,12);plus(18,5,1,'#d87d28');break
      case 'rep':{
        const widths=[1,2,2,3,3,4,10,10,9,8,7,6,6,6,7,7,7,8,8]
        widths.forEach((w,j)=>{
          rect(12-w,2+j,w*2+1,1,ink)
          if(j>0&&j<18)rect(13-w,2+j,w*2-1,1,j>11?'#ef8b30':gold)
          if(j>=14){let a=(j-14)*1.6;rect(12-Math.floor(a),j+2,Math.floor(a)*2+1,1,ink);c.clearRect(13-Math.floor(a),j+3,Math.max(0,Math.floor(a)*2-1),1)}
        })
        rect(8,9,5,2,'#fff484');rect(11,6,2,4,'#ffef85');break
      }
      case 'sites':
        stroke(1,7,22,14,'#8fc6c4');stroke(6,2,13,19,white)
        plus(12,8,3,red);stroke(9,14,7,7,teal)
        for(const x of [3,20])for(const y of [10,15])rect(x,y,2,3,ink)
        rect(0,20,24,2,ink);break
      case 'inside':head(12,10,false,blue);break
      case 'build':
        for(const [x,y] of [[1,17],[12,17],[6,12]]){
          stroke(x,y,11,6,'#cf5637');rect(x+1,y+1,9,2,'#ff9153')
        }
        line(6,15,16,5,ink,5);line(7,16,17,6,'#92512b',3);line(7,16,16,7,'#ffa94d',2)
        line(9,1,18,10,ink,5);line(10,2,19,11,'#7195ab',3)
        line(10,2,17,9,'#bfe4ec',2);line(7,3,11,1,ink,2);stroke(17,10,6,6,'#80afc5');break
      case 'items':case 'plant':case 'flower':
        for(let [x,y] of [[6,9],[17,9],[11,5]]){
          oval(x,y,5,5,ink);oval(x,y,4,4,'#399a4f');rect(x-3,y-3,4,3,'#96d94a');rect(x-2,y-3,2,1,'#dcf169')
        }
        panel(6,13,12,10,'#d26137');stroke(4,12,16,5,'#f79747');rect(6,13,12,1,'#ffdc82')
        rect(8,17,3,4,'#f88a48');rect(11,8,2,5,'#277544');break
      case 'staff':head(16,8,true,'#e3556a');head(7,12,false,blue);break
      case 'hire':head(8,11,true,blue);rect(6,20,5,2,white);plus(17,15,5,ink);plus(17,15,4,green);plus(17,15,2,'#a3f570');break
      case 'patients':
        panel(3,3,17,20,'#c78343',ink,2);stroke(5,5,13,16,white)
        panel(7,1,9,5,'#8ba5b6');plus(11,10,2,red);rect(7,15,9,1,teal);rect(7,17,6,1,teal);break
      case 'lab':
        stroke(8,1,9,12,'#a3e2e0');oval(12,15,9,8,ink);oval(12,15,7,6,'#9be1eb')
        oval(12,17,6,4,'#58bf83');rect(8,13,3,3,white);stroke(7,1,11,4,'#af6e45');break
      case 'ct':case 'mri':
        oval(12,11,10,10,ink);oval(12,11,9,9,'#a6d7de');oval(12,11,7,7,type==='ct'?teal:'#8e72c4')
        oval(12,11,5,5,ink);stroke(7,13,11,9,white);break
      case 'bubble':
        oval(11,11,10,10,ink);oval(11,11,9,9,'#ffab7c');oval(8,7,2,2,white);rect(9,11,2,2,ink);rect(15,11,2,2,ink);rect(12,16,3,1,ink);break
      case 'finance':
        for(let j=0;j<3;j++){
          stroke(2+j*7,14-j*3,6,9+j*3,[blue,gold,green][j])
          rect(3+j*7,15-j*3,1,5+j*3,'#ffffff99')
        }
        line(2,9,9,4,ink,3);line(9,4,12,6,ink,3);line(12,6,19,1,ink,3)
        line(3,10,10,5,red);line(10,5,13,7,red);line(13,7,20,2,red);rect(16,1,6,2,red);rect(20,1,2,6,red);break
      case 'remove':
        panel(2,13,18,10,'#496477',ink,3)
        for(let i=0;i<3;i++){oval(6+i*5,18,2,2,'#afc2c4');rect(6+i*5,18,1,1,ink)}
        stroke(3,5,10,10,'#ec8f28');stroke(5,6,7,7,pale);rect(2,4,12,2,ink)
        stroke(1,12,17,5,gold);stroke(15,7,3,6,'#6e7e85')
        line(19,11,21,18,ink,3);line(20,12,22,19,'#acb7ba');rect(16,20,8,2,ink);break
      case 'goal':
        panel(1,4,22,10,gold,ink,3);rect(4,6,16,5,'#fff0bb')
        stroke(10,12,4,9,gold);panel(5,2,14,14,gold,ink,3)
        rect(7,4,3,8,'#ffe978');rect(16,5,2,7,'#e58721');stroke(5,2,14,4,'#ffe77a')
        stroke(7,19,10,4,'#bb6c35');rect(10,20,4,2,gold);break
      case 'mail':
        panel(1,5,22,15,'#efb76a',ink,2);rect(3,6,18,10,white)
        line(2,7,11,14,ink);line(12,14,21,7,ink);panel(10,12,5,5,red);break
      case 'sound':case 'mute':
        for(let i=0;i<7;i++)rect(5+i,8-i,2,8+2*i,ink)
        for(let i=0;i<6;i++)rect(6+i,9-i,1,6+2*i,'#498cbd')
        stroke(2,8,5,8,pale)
        if(type==='mute'){line(15,9,20,14,red,2);line(15,14,20,9,red,2)}
        else for(let i=0;i<2;i++){line(14+i*3,8-i*2,16+i*4,11,ink,2);line(16+i*4,12,14+i*3,15+i*2,ink,2)}
        break
      case 'settings':
        for(let j=0;j<8;j++)stroke(9+Math.round(Math.cos(j*Math.PI/4)*8),9+Math.round(Math.sin(j*Math.PI/4)*8),6,6,'#92b7c8')
        oval(12,12,9,9,ink);oval(12,12,8,8,'#7399b1');oval(11,11,7,7,'#bcd7dc');oval(12,12,5,5,ink);oval(12,12,3,3,white);break
      case 'sun':
        for(let j=0;j<8;j++)rect(11+Math.round(Math.cos(j*Math.PI/4)*9),11+Math.round(Math.sin(j*Math.PI/4)*9),3,3,'#db8128')
        oval(12,12,7,7,dark);oval(12,12,6,6,gold);oval(11,11,5,5,'#ffe358');rect(8,9,3,2,white);break
      case 'heart':heart(12,7);break
      case 'gp':case 'drug':
        if(type==='drug'){
          line(6,14,14,6,ink,7);line(7,15,11,11,red,5);line(11,11,15,7,white,5)
        }else{panel(3,6,18,15,'#d4463b');stroke(8,3,8,4,ink);plus(12,13,3,white)}
        break
      case 'ward':case 'dream':case 'lounge':
        stroke(2,6,4,14,'#927150');stroke(18,10,4,10,'#927150');stroke(5,9,14,7,type==='lounge'?red:blue);rect(6,10,4,4,white);break
      case 'thaw':for(let i=0;i<3;i++){line(11,2,11,20,blue,2);rect(8,5,8,2,blue);rect(8,16,8,2,blue);c.translate(12,12);c.rotate(Math.PI/3);c.translate(-12,-12)}break
      case 'audio':case 'hair':
        oval(12,12,9,9,ink);oval(12,12,7,7,white);panel(2,11,7,10,'#ae75c5');panel(15,11,7,10,'#ae75c5');break
      case 'desk':oval(12,13,8,8,ink);oval(12,13,7,7,gold);stroke(3,17,19,4,gold);rect(11,3,3,3,ink);break
      case 'target':
        oval(12,12,8,8,ink);oval(12,12,6,6,white);plus(12,12,2,teal)
        for(let i of [1,18]){rect(i,11,5,2,ink);rect(11,i,2,5,ink)}break
      default:plus(12,12,4,teal)
      }
    })
  }
  return {mood,scan,pump,effect,koi,person,tree,entrance,floor,wall,furniture,ambulance,postcard,icon,random,tones}
})()
