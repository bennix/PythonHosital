'use strict'
// Additional hand-drawn frames use the hospital's pixel grid and a common foot anchor.
const WardShow=(()=>{
  const ink='#243348',milk='#fff8d9',sun='#ffcc50',aqua='#78ebee',rose='#f16152'
  const motions={
    tail:[201,602,605,1306],hiccup:[202,301,704,903,1106],echo:[203,503,601,607,701,902,1205],
    steam:[204,401,501,806,1002,1212,1304,1305],zap:[205,302,604,803,1004,1103,1207,1210],
    cloud:[206,303,403,404,901,1201,1302],dizzy:[304,505,603,703,801,1003,1104,1211,1303],
    alarm:[305,405,504,805,904,1105,1208,1214],twin:[402,702,804,1204,1209],
    skip:[502,606,705,802,1001,1101,1203,1206,1213],dream:[905,1005,1102,1202,1301]
  }
  const types=new Map(Object.entries(motions).flatMap(([kind,ids])=>ids.map(id=>[id,kind])))
  const effects=Object.keys(motions)
  for(const c of AdditionalCases){
    const special=[[/回声|重复|叠|克隆|搭档/,'echo'],[/泡|打嗝|打喷嚏/,'hiccup'],[/热|烧|蒸发/,'steam'],
      [/尾|长|拉链/,'tail'],[/电|光|断线/,'zap'],[/梦|睡/,'dream'],[/双|两|分身/,'twin'],
      [/云|雾|冰/,'cloud'],[/警|漏报|失踪/,'alarm'],[/旋风|倒|翻|头疼/,'dizzy']]
      .find(([re])=>re.test(c.name))
    types.set(c.id,special?.[1]||effects[(c.id*7+c.week)%effects.length])
  }
  const cache=new Map()
  function actor(p,phase,back,flip,action,sitting,now,stage){
    const frame=Math.floor(now/105+(p.id||0))%16
    const kind=stage||(p.died?'ghost':p.failed?'sad':p.approved&&p.target==='out'?'happy':types.get(p.card)||'dizzy')
    const key=[kind,p.look,phase,back,flip,action,sitting,frame].join()
    if(cache.has(key))return cache.get(key)
    const sheet=document.createElement('canvas')
    sheet.width=72;sheet.height=80
    const g=sheet.getContext('2d')
    g.imageSmoothingEnabled=false
    const R=Math.round,angle=frame*Math.PI/8,wave=Math.sin(angle),sway=R(wave*2)
    const rect=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(R(x),R(y),w,h)}
    function ball(x,y,r,col){
      for(let j=-r;j<=r;j++){
        const dx=Math.floor(Math.sqrt(r*r-j*j))
        rect(x-dx,y+j,dx*2+1,1,col)
      }
    }
    function star(x,y,col){
      rect(x-2,y,5,1,ink);rect(x,y-2,1,5,ink)
      rect(x-1,y,3,1,col);rect(x,y-1,1,3,col)
    }
    function heart(x,y){
      rect(x-3,y,7,3,ink);rect(x-2,y+3,5,1,ink);rect(x-1,y+4,3,1,ink)
      rect(x-2,y-1,2,1,ink);rect(x+1,y-1,2,1,ink)
      rect(x-2,y,2,1,rose);rect(x+1,y,2,1,rose);rect(x-2,y+1,5,2,rose);rect(x-1,y+3,3,1,rose)
    }
    g.translate(36,72)
    const sick=!['ghost','sad','happy','clear'].includes(kind)
    const hop=sitting?0:kind==='happy'?Math.max(0,R(wave*6)):kind==='cloud'?3+sway:kind==='hiccup'?[0,2,5,3,1][frame]||0:0
    const shake=kind==='zap'&&frame<6?frame%2*2-1:kind==='steam'&&frame<4?1:0
    g.translate(shake,-hop)
    if(kind==='ghost'){
      g.translate(sway,-7+R(3*wave))
      for(const side of [-1,1]){
        rect(side*11-3,-17+sway,7,5,ink);rect(side*11-2,-16+sway,5,3,milk)
        rect(side*13-2,-19+sway,4,2,milk)
      }
      ball(0,-20,10,ink);ball(0,-20,9,'#f8fffc')
      rect(-10,-20,21,15,ink);rect(-9,-20,19,14,'#c4eef9');rect(-8,-21,15,13,'#f8fffc')
      for(let i=-1;i<=1;i++){
        const y=-5+(frame%6>2?i+1:1-i)
        rect(i*7-3,-8,7,10+y,ink);rect(i*7-2,-8,5,9+y,'#c4eef9')
        rect(i*7-2,y,5,1,ink)
      }
      rect(-4,-21,2,4,ink);rect(3,-21,2,4,ink);rect(-1,-14,3,2,ink)
      rect(-6,-35,12,4,'#b67a26');rect(-8,-34,16,2,sun);rect(-5,-34,10,1,milk)
      star(12,-30+sway,sun)
    }else{
      const a=sick?action:'',offset=a.startsWith('bubble')?58:44
      const image=Art.person(p,phase,back,flip,a,sitting)
      const top=offset===58?-49:a==='hair'?-42:-35
      if(kind==='tail'){
        const dir=flip?1:-1
        for(let i=0;i<12;i++){
          const x=dir*(i+3),y=-9+R(4*Math.sin(i/3+angle))
          ball(x,y,2,ink);ball(x,y,1,i%4?sun:rose)
        }
        ball(dir*16,-11-sway,3,ink);ball(dir*16,-11-sway,2,rose)
      }
      if(kind==='echo'){
        g.globalAlpha=.35
        g.drawImage(image,-30+sway,-offset-2)
        g.drawImage(image,-10-sway,-offset-1)
        g.globalAlpha=1
      }
      if(kind==='twin'){
        g.drawImage(image,0,0,40,offset-15,-7+sway,-offset-4,40,offset-15)
      }
      g.drawImage(image,-20,-offset)
      if(kind==='hiccup'||kind==='cloud'){
        for(let i=0;i<3;i++){
          const k=(frame+i*5)%16,x=(flip?-1:1)*(10+R(k*.75)),y=-18-k*2
          const r=kind==='cloud'?4:1+Math.floor(k/4)
          ball(x,y,r+1,ink);ball(x,y,r,kind==='cloud'?milk:aqua);rect(x-1,y-1,2,1,'white')
        }
      }else if(kind==='steam'){
        for(const side of [-1,1])for(let i=0;i<3;i++){
          const k=(frame+i*5+(side+1)*2)%16
          ball(side*(8+R(k/3))+sway,top-k,1+Math.floor(k/6),i===0?'#ff9769':milk)
        }
      }else if(kind==='zap'||kind==='alarm'){
        for(const side of [-1,1]){
          const x=side*(10+sway),y=top+2
          if(kind==='zap'){
            for(let j=0;j<8;j++)rect(x+R(j/3)-(j>3?3:0),y+j,3,1,frame%4<2?sun:rose)
          }else{
            rect(x-2,y-6,5,10,ink);rect(x-1,y-5,3,8,frame%8<4?rose:sun)
            rect(x,y-4,1,4,milk);rect(x,y+1,1,1,milk)
          }
        }
      }else if(kind==='dream'){
        for(let i=0;i<2;i++){
          const k=(frame+i*8)%16,x=8+R(k/2),y=top-k
          rect(x,y,6,2,ink);rect(x,y+5,6,2,ink)
          for(let j=0;j<4;j++)rect(x+4-j,y+1+j,2,1,ink)
        }
      }else if(kind==='skip'){
        for(let i=0;i<4;i++){
          const y=-30+(frame*2+9*i)%29
          rect(-11+R(10*Math.sin(i+angle)),y,7+i,2,i%2?aqua:sun)
        }
      }else if(kind==='dizzy'){
        for(let i=0;i<3;i++){
          const u=angle+i*2.094
          star(13*Math.cos(u),top+3*Math.sin(u),i%2?sun:milk)
        }
      }else if(kind==='happy'){
        heart(4+sway,-36-frame*.6)
        star(11,-20+sway,sun);star(-11,-27-sway,sun)
      }else if(kind==='sad'){
        for(const side of [-1,1])ball(side*9,-20+(frame*2)%14,2,'#5bb1e4')
      }
      if(sick&&!sitting){
        const x=flip?-10:4
        rect(x,-13,7,9,ink);rect(x+1,-12,5,7,milk);rect(x+2,-11,3,1,rose)
        rect(x+3,-12,1,3,rose);rect(x+2,-8,3,1,'#58969d')
      }
    }
    if(cache.size>480)cache.delete(cache.keys().next().value)
    cache.set(key,sheet)
    return sheet
  }
  const jokes=[
    '体重秤已出院。它坚持说重的是工牌。~The scale blames the weight on its ID badge.',
    '复读机已经好了。已经好了。~The echo is gone. Is gone.',
    '护士把漏掉的气装进了年终奖。~The nurse inflated the annual bonus.',
    '今天成功跳过周一。明天还是周一。~Monday skipped. Tomorrow is Monday again.',
    '石膏已拆，影子还在排队报销。~Cast removed. The shadow still wants a refund.',
    '重复的患者合并了，饭票留了两张。~Duplicate patients merged. Both lunch tickets survived.',
    '抽筋消失了，钱包开始分期颤抖。~Cramp cured. Wallet trembles in instalments.',
    '梦游患者终于在梦里请到了假。~The sleepwalker got a vacation in a dream.',
    '手术很成功，主刀医生被拆成三个模块。~Success. The surgeon is now three modules.',
    '病历已归档，患者要求另存为富翁。~Record saved. Patient chose Save As Millionaire.',
    '表格喝完了水，空白处开始长蘑菇。~The spreadsheet drank water. Mushrooms grew in empty cells.',
    '接口恢复了。患者给医院回了一个 200。~Connection restored. The patient replied with a 200.'
  ]
  function play(p,c,ending){
    const canvas=document.getElementById('wardFilm')
    if(!canvas)return
    const g=canvas.getContext('2d'),start=performance.now()
    g.imageSmoothingEnabled=false
    const paint=now=>{
      if(!canvas.isConnected)return
      const elapsed=(now-start)/1000,frame=Math.floor(elapsed*8),u=elapsed%5
      g.fillStyle=ending==='ghost'?'#9dabcc':'#b4ded2';g.fillRect(0,0,128,68)
      g.fillStyle='#ecf2ce';g.fillRect(0,38,128,30)
      for(let i=0;i<9;i++){
        g.fillStyle='#a8cdc4';g.fillRect(i*16,0,1,38)
        g.fillStyle='#dfdebd';g.fillRect(i*16,40,1,28)
      }
      g.fillStyle='#559890';g.fillRect(0,35,128,4)
      g.fillStyle='#fff5d6';g.fillRect(45,5,37,6)
      g.fillStyle=ink;g.fillRect(8,12,25,17);g.fillStyle='#345866';g.fillRect(10,14,21,13)
      for(let i=0;i<19;i++){
        const a=(i+frame)%19
        g.fillStyle='#9dffad';g.fillRect(11+i,21+([0,0,0,-1,-5,3,1,-2][a]||0),1,2)
      }
      const x=Math.floor(!ending?57+5*Math.sin(elapsed*2):u<1?23+34*u:57)
      const state=ending&&u>=1.2?ending:undefined
      const pose=p.d===7?'bubble0':p.d===1?'ice':p.d===5?'hair':''
      const patient={...p,failed:false,died:false,approved:false}
      const y=state==='ghost'?Math.floor(53-Math.min(12,5*(u-1.2))):56
      g.fillStyle='#9fae94';g.fillRect(x-9,54,18,3);g.fillRect(85,54,16,3)
      g.drawImage(Art.person({role:'doctor',look:6},0,false,true,frame%8<4?'treat':''),73,12)
      g.drawImage(actor(patient,frame%4,false,false,pose,false,now,state),x-36,y-72)
      if(ending&&u>.95&&u<1.75){
        for(let i=0;i<12;i++){
          const a=i*Math.PI/6,r=(u-.95)*38
          g.fillStyle=i%2?sun:milk;g.fillRect(Math.round(x+Math.cos(a)*r),Math.round(33+Math.sin(a)*r),3,3)
        }
      }
      requestAnimationFrame(paint)
    }
    paint(start)
  }
  return {actor,jokes,play,types}
})()
