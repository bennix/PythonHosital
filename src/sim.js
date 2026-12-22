'use strict'
const Hospital = (() => {
  const rooms = {
    desk:  ['接待台',800,'desk',2.8,30,'占地 3 × 1 格，请单独招聘接待员。黄色格是排队入口。'],
    gp:    ['全科诊室',3200,'doctor',6,110,'问诊后分流到专科。多开一间能缩短初诊队伍。'],
    drug:  ['药房',2600,'nurse',7,380,'调配特效药，专治奶茶依赖和键盘粘手。'],
    ct:    ['CT 室',5000,'tech',6,350,'全科转来的患者在这里做断层扫描。检查后去专科，不重复检查。'],
    mri:   ['核磁共振室',6900,'tech',8,490,'磁共振扫描。先取下金属物品，包括铁饭碗。检查后去专科。'],
    bubble:['气压诊室',5200,'doctor',10,820,'泡泡头综合征专科。戳破大泡泡，再用脚踏气泵校准脑袋。'],
    lab:   ['研究室',3900,'scientist',0,0,'研究员在岗时产出科研点。升级房间、培训研究员都能加快研究。'],
    ward:  ['住院部',4500,'nurse',13,730,'给低电量患者接上充电线，睡醒恢复出厂设置。'],
    thaw:  ['解冻室',5100,'doctor',10,680,'周一石化症专用。把患者从周一加热到周五。'],
    audio: ['消音室',4800,'doctor',9,620,'消息过敏症的克星。戴上耳机，全世界都已读。'],
    lounge:['休息室',1800,null,0,0,'疲劳的员工在这里喝杯咖啡，恢复速度提升三倍。'],
    hair:  ['理发科',5300,'doctor',9,920,'为爆米花头患者修剪发型。开设后吸引新客源。'],
    dream: ['造梦室',5900,'nurse',12,1060,'为加班梦游患者植入带薪休假梦。开设后吸引新客源。']
  }
  const items = {
    bench:['长椅',260,'排队时耐心消耗减少，每张提供两个座位。'],
    plant:['盆栽',160,'绿化改善环境，让所有患者更有耐心，最多计 8 盆。'],
    vendor:['饮料机',650,'挂号后的患者会绕到机器前买饮料，恢复心情和耐心。'],
    snack:['零食机',750,'问诊后可购买小食品。实际购买才收费，每人限购一份。'],
    cooler:['饮水机',390,'免费热水让候诊更舒适，最多计 3 台。']
  }
  const roles={doctor:['医生',850,95],nurse:['护士',560,65],desk:['接待员',400,48],tech:['影像技师',950,105],scientist:['研究员',1100,120]}
  const diseases=[
    ['奶茶依赖症','drug','血管里流的是七分甜。'],['周一石化症','thaw','一听见闹钟，就冻成了冰棍。'],
    ['消息过敏症','audio','连门铃声都听成了工作群。'],['低电量综合征','ward','还剩 1%，坚持走到了医院。'],
    ['键盘粘手症','drug','已经连续按了三天回车。'],['爆米花头','hair','头发遇热就开花。'],['加班梦游症','dream','梦里也在改第八版方案。'],
    ['泡泡头综合征','bubble','被夸了两句，脑袋膨胀到过不了门。']
  ]
  const projects={
    care:['人体工学长椅',30,'坐下时耐心消耗再减半，心情恢复加快。'],
    service:['快速分诊',45,'挂号、全科和影像检查用时减少 20%。'],
    therapy:['精准治疗',65,'所有治疗室用时减少 20%。'],
    taste:['快乐配方',35,'饮料和零食额外恢复 12 点心情和耐心。']
  }
  const specialty=type=>diseases.some(d=>d[1]===type)
  const retail={vendor:18,snack:24}
  const fees={...Object.fromEntries(Object.entries(rooms).filter(([,v])=>v[4]).map(([k,v])=>[k,v[4]])),...retail}
  const rate=(s,k)=>s.rates[k]??100
  const reputationBonus=s=>Math.floor(s.rep)*.4
  const trialDays=s=>s.site?Math.max(0,30-s.t/day):0
  const arrivalDelay=s=>7.9-s.rep*.035-s.level*.45+trialDays(s)*.3
  const baseFee=(s,k)=>Math.round(fees[k]*rate(s,k)/100)
  const fee=(s,k)=>Math.round(baseFee(s,k)*(1+(retail[k]?0:reputationBonus(s)/100)))
  const wage=a=>roles[a.role][2]+20*(a.level-1)
  const payroll=s=>s.staff.reduce((n,a)=>n+wage(a),0)
  function adjustPrice(s,k,delta){
    if(fees[k])s.rates[k]=clamp(rate(s,k)+delta,70,150)
  }
  function charge(s,k,p){
    if(s.study&&!p.approved){
      p.invoice??=[]
      p.invoice.push(k)
      return
    }
    const amount=fee(s,k),bonus=amount-baseFee(s,k)
    pay(s,amount,(rooms[k]||items[k])[0]+(k==='desk'?'挂号费':retail[k]?'销售':k==='gp'?'诊费':specialty(k)?'治疗费':'检查费'))
    const bill=s.sales[k]??={count:0,total:0,bonus:0}
    bill.count++;bill.total+=amount;bill.bonus+=bonus
    p.paid=(p.paid||0)+amount
    p.mood=clamp(p.mood-(rate(s,k)-100)*.3,0,100)
    p.earn=amount;p.last=s.t
  }
  function research(s,k){
    if(!projects[k]||s.discoveries[k]||s.points<projects[k][1])return false
    s.points-=projects[k][1];s.discoveries[k]=true
    log(s,'研究完成 · '+projects[k][0])
    return true
  }
  const researchRate=(s,r)=>{
    const a=worker(s,r)
    return a?.mode==='work' ? 1+.4*(r.level-1)+.3*(a.level-1) : 0
  }
  const goals=[
    [['治愈患者','cured',18],['医院声望','rep',72],['建成诊室','built',2]],
    [['治愈患者','cured',48],['集体急诊成功','rescues',1],['医院声望','rep',82]],
    [['治愈患者','cured',100],['开设专科','specials',6],['可用资金','cash',50000]]
  ]
  const locations=[
    {name:'鱼丸镇',cost:0,width:18,desc:'总院 · 镇上第一家允许医生摸鱼的医院。'},
    {name:'海盐湾',cost:16000,width:18,disease:0,desc:'海边的奶茶比海水便宜。药房开诊后，奶茶依赖症多发。'},
    {name:'枫叶里',cost:24000,width:24,disease:3,desc:'全区只有一个插座。住院部开诊后，低电量患者多发。'},
    {name:'云顶城',cost:32000,width:30,disease:2,desc:'办公楼比云还高。消音室开诊后，消息过敏症多发。'}
  ]
  const sites=hq=>[hq,...hq.branches]
  const total=(hq,k)=>hq.branches.reduce((n,s)=>n+s[k],hq[k])
  // Each branch owns its simulation. Shared values are stored once, on the main site.
  function connect(hq,s){
    for(const key of ['cash','rep','level','over']){
      Object.defineProperty(s,key,{configurable:true,enumerable:false,get:()=>hq[key],set:v=>hq[key]=v})
    }
    return s
  }
  function closeListing(hq){
    if(!hq.listing)return
    hq.previousSite=hq.listing.id
    hq.listing=null
    hq.nextListing=hq.t+65+rng(hq,41)
  }
  function buySite(hq,id){
    if(!hq.listing||hq.listing.id!==id||hq.t>=hq.listing.end||sites(hq).some(s=>s.site===id))return '这块地目前没有挂牌'
    const land=locations[id]
    if(hq.cash<land.cost)return '资金不足，还差 '+price(land.cost-hq.cash)
    pay(hq,-land.cost,'购地 · '+land.name)
    const s=create()
    s.site=id;s.width=land.width;s.seed+=id*159
    hq.branches.push(connect(hq,s))
    log(hq,land.name+'分院已落地，等待筹备开业。')
    closeListing(hq)
    return ''
  }
  function landStep(hq){
    if(hq.branches.length===locations.length-1||total(hq,'cured')<50)return
    if(hq.listing){
      if(hq.t>=hq.listing.end)closeListing(hq)
      return
    }
    hq.nextListing??=hq.t+12+rng(hq,18)
    if(hq.t<hq.nextListing)return
    const available=locations.map((_,id)=>id).filter(id=>!sites(hq).some(s=>s.site===id))
    const choices=available.length>1?available.filter(id=>id!==hq.previousSite):available
    const id=choices[rng(hq,choices.length)]
    hq.listing={id,end:hq.t+90}
    log(hq,locations[id].name+'地块限时挂牌，可在院区面板购买。')
  }
  const directions=[[0,1],[1,0],[-1,0],[0,-1]]
  // Preserve saved direction IDs. Local +y is the front of every room.
  const turn=dir=>[2,0,3,1][dir]
  const arrow=dir=>['↙','↘','↖','↗'][dir]
  function roomPoint(r,x,y){
    const [dx,dy]=directions[r.dir]
    return {x:r.x+2+dy*(x-2)+dx*(y-2),y:r.y+2-dx*(x-2)+dy*(y-2)}
  }
  const door=(r,step=3)=>roomPoint(r,2,2+step)
  const mirror=r=>directions[r.dir][0]!==0
  function wallSide(r){
    const [dx,dy]=directions[r.dir]
    return dy>0?0:dx>0?1:dy<0?2:3
  }
  const inside=(p,r)=>p.x>=r.x&&p.y>=r.y&&p.x<r.x+5&&p.y<r.y+5
  const entry={x:8,y:17},exit={x:9,y:17}
  const threshold=17.5
  const key=p=>p.x+64*p.y
  const distance=(a,b)=>Math.abs(a.x-b.x)+Math.abs(a.y-b.y)
  const at=p=>({x:Math.round(p.x),y:Math.round(p.y)})
  const clamp=(a,b,c)=>Math.min(c,Math.max(b,a))
  const price=n=>'¥'+Math.round(n).toLocaleString('en-US')
  const day=12
  const first='陆白林王江徐马李夏陈顾宋叶黄杜何金罗赵许'
  const last='小满 安安 可乐 大勇 一凡 甜甜 美美 大力 云飞 七七 远 山 河 点点 文文 阿福 好好 星星 皮皮 芝麻'.split(' ')
  function create(){
    return rebuild({version:1,seed:136,t:0,next:1,id:0,width:18,cash:28800,rep:66,cured:0,lost:0,built:0,rescues:0,
      open:false,gate:0,level:0,rooms:[],items:[],staff:[],patients:[],ledger:[],log:[],event:null,offer:null,nextEvent:34,nextFish:20,boost:0})
  }
  function setup(s){
    if(s.open)return null
    const has=type=>s.rooms.some(r=>r.type===type)
    if(!has('desk'))return ['放置接待台','choose:desk']
    if(!staffed(s,'desk'))return ['招聘接待员','hire']
    if(!has('gp'))return ['建全科诊室','choose:gp']
    if(!s.rooms.some(r=>r.type==='gp'&&worker(s,r)))return ['招聘全科医生','hire']
    const clinics=s.rooms.filter(r=>specialty(r.type))
    if(!clinics.length)return ['建药房或其他专科','build']
    if(!clinics.some(r=>worker(s,r)))return ['招聘'+roles[rooms[clinics[0].type][2]][0],'hire']
    return null
  }
  function staffed(s,type){return s.rooms.some(r=>r.type===type&&worker(s,r))}
  function rng(s,n){s.seed=(Math.imul(s.seed,1664525)+1013904223)>>>0;return Math.floor(s.seed/4294967296*n)}
  function name(s){return first[rng(s,first.length)]+last[rng(s,last.length)]}
  function employee(s,role){
    return {id:++s.id,name:name(s),role,look:rng(s,12),energy:100,level:1,job:0,mode:'free',path:[],...entry}
  }
  function patient(s,d,clinic){
    const card=s.study?availableCards(s,d)[0]:null
    if(s.study&&!card)return null
    const p={id:++s.id,name:name(s),look:rng(s,12),d,mode:'seek',target:'desk',patience:100,mood:80,path:[],...entry}
    if(s.study){
      p.card=card;p.born=s.t;p.mood=62+rng(s,24)
      // Reserve a destination before intake. Registration, GP and scans still run normally.
      const dest=clinic||nextPost(s,diseases[d][1])
      if(dest)refer(s,p,dest)
      if(s.study.next===card)delete s.study.next
    }
    s.patients.push(p)
    return p
  }
  function log(s,msg){s.log.unshift({msg,t:s.t});s.log.length=Math.min(40,s.log.length)}
  function pay(s,n,what){
    s.cash+=n
    s.ledger.unshift({n,what,t:s.t});s.ledger.length=Math.min(80,s.ledger.length)
  }
  const byId=(s,id)=>s.rooms.find(r=>r.id===id)
  function roomNumber(s,r){
    if(!s.study||!r)return ''
    const group=s.rooms.filter(o=>o.type===r.type)
    return group.length>1?' #'+(group.indexOf(r)+1):''
  }
  const worker=(s,r)=>s.staff.find(a=>a.job===r.id)
  const waiting=(s,r)=>s.patients.filter(p=>p.room===r.id&&['walk','wait'].includes(p.mode))
  const openDoor=r=>r.type==='desk'?{x:r.x,y:r.y+1}:door(r)
  const centre=r=>r.type==='desk'?openDoor(r):roomPoint(r,
    r.type==='ward'?2.4:r.type==='audio'?2.1:2.95,r.type==='ward'?3.1:2.55)
  function station(r){
    if(r.type==='desk')return {x:r.x-.08,y:r.y-.24}
    const [x,y]=({lab:[1.25,1.72],bubble:[1.1,2.75],ward:[1.15,3.2],gp:[1.1,1.87],drug:[1.15,2.06],thaw:[1,2],audio:[1.15,2.65]})[r.type]||[1.35,2.5]
    return roomPoint(r,x,y)
  }
  const exits=r=>r.type==='desk'?[]:[door(r,2),openDoor(r)]
  const hasLounge=s=>s.rooms.some(r=>r.type==='lounge')
  const dur=(s,r)=>rooms[r.type][3]*(s.discoveries[specialty(r.type)?'therapy':'service'] ? .8 : 1)/
    (1+.28*(r.level-1)+.2*((worker(s,r)?.level||1)-1))
  function grid(s,added){
    const blocks=new Set()
    for(const r of [...s.rooms,...s.items,...(added?[added]:[])]){
      if(r.type==='desk'){
        for(let i=-1;i<=1;i++)blocks.add(key({x:r.x+i,y:r.y}))
      }else if(items[r.type]){
        blocks.add(key(r))
        if(r.type==='bench')blocks.add(key({x:r.x+(!r.rev?1:0),y:r.y+(r.rev?1:0)}))
      }else for(let i=0;i<5;i++)for(let j=0;j<5;j++)blocks.add(key({x:r.x+i,y:r.y+j}))
    }
    return blocks
  }
  function rebuild(s){
    s.site??=0
    if(!s.site){
      s.activeSite??=0;s.branches??=[]
      for(const branch of s.branches)connect(s,rebuild(branch))
    }
    s.open??=true
    s.gate??=0
    s.rates??={};s.sales??={};s.discoveries??={};s.points??=0
    s.nextAudit??=s.t+72
    s.nextRadio??=s.t+5;s.radioIndex??=0
    s.auditBaseline??={cured:s.cured,lost:s.lost}
    for(const p of s.patients)p.mood??=80
    // Old saves used the same interior for every door. Keep in-flight visits intact.
    if(!s.oriented){
      for(const a of s.staff){
        const r=byId(s,a.job)
        if(!r||r.type==='desk')continue
        if(a.mode==='work')Object.assign(a,station(r))
        if(a.mode==='arrive'&&a.path.length)a.path[a.path.length-1]=station(r)
      }
      for(const p of s.patients){
        const r=byId(s,p.room)
        if(!r||r.type==='desk')continue
        if(['consult','treat'].includes(p.mode))Object.assign(p,centre(r))
        if(p.mode==='enter'&&p.path.length)p.path[p.path.length-1]=centre(r)
      }
      s.oriented=true
    }
    Object.defineProperty(s,'blocks',{value:grid(s),writable:true,enumerable:false,configurable:true})
    return s
  }
  function pass(s,p,blocks=s.blocks){return p.x>=0&&p.y>=0&&p.x<s.width&&p.y<18&&!blocks.has(key(p))}
  function reach(s,start,blocks,goal){
    const prev=new Map([[key(start),null]]),q=[start]
    for(const p of q){
      if(goal&&key(p)===key(goal))break
      for(const [dx,dy] of directions){
        const n={x:p.x+dx,y:p.y+dy}
        if(!pass(s,n,blocks)||prev.has(key(n)))continue
        q.push(n);prev.set(key(n),p)
      }
    }
    return prev
  }
  // null means unreachable. An empty path means the walker is already there.
  function pathTo(s,from,to,blocks=s.blocks){
    if(!pass(s,to,blocks))return null
    if(from.y>entry.y){
      const rest=pathTo(s,entry,to,blocks)
      return rest&&[entry,...rest]
    }
    const start=at(from),prev=reach(s,start,blocks,to)
    if(!prev.has(key(to)))return null
    let path=[]
    for(let n=to;key(n)!==key(start);n=prev.get(key(n)))path.push(n)
    if(distance(from,start)>.02)path.push(start)
    return path.reverse()
  }
  const route=(s,from,to)=>pathTo(s,from,to)||[]
  function previewRoute(s,b){
    const from=s.rooms.find(r=>r.type===(specialty(b.type)?'gp':'desk'))
    const start=from?openDoor(from):entry
    const path=pathTo(s,start,openDoor(b),grid(s,b))
    return path?[start,...path,door(b,2)]:[]
  }
  function footprint(b){
    if(b.type==='desk')return {x:b.x-1,y:b.y,w:3,h:1}
    const room=rooms[b.type],bench=b.type==='bench'
    return {x:b.x,y:b.y,w:room?5:bench&&!b.rev?2:1,h:room?5:bench&&b.rev?2:1}
  }
  function check(s,b){
    if(s.study&&specialty(b.type)&&!s.study.orders[b.type])return '本院未开设该课程'
    const isRoom=!!rooms[b.type]
    if(s.cash<(rooms[b.type]||items[b.type])[1])return '资金不足'
    const area=footprint(b)
    for(let x=area.x;x<area.x+area.w;x++)for(let y=area.y;y<area.y+area.h;y++){
      if(!pass(s,{x,y})||y===17&&(x===8||x===9))return '需要空地'
    }
    const blocks=grid(s,b),seen=reach(s,entry,blocks)
    for(const r of [...s.rooms,...(isRoom?[b]:[])])if(!pass(s,openDoor(r),blocks)||!seen.has(key(openDoor(r))))return '门口或通道受阻'
    if(seen.size!==s.width*18-blocks.size)return '请保留通道'
    for(const bench of [...s.items,b]){
      if(bench.type!=='bench')continue
      if(seats(bench).some(({spot})=>(bench===b||pass(s,spot))&&!pass(s,spot,blocks)))return '长椅前面要留出通道'
    }
    for(const p of [...s.staff,...s.patients,...(s.inspector?[s.inspector]:[])]){
      const pos=at(p)
      if(pass(s,pos)&&!pass(s,pos,blocks))return '请等行人离开'
    }
    return ''
  }
  function changeMap(s){
    rebuild(s)
    if(s.inspector)routeInspector(s)
    if(s.fish){s.fish.path=[];if(!pass(s,at(s.fish)))Object.assign(s.fish,entry)}
    for(const a of s.staff){
      if(a.mode==='rest')a.path=hasLounge(s)?route(s,a,openDoor(s.rooms.find(r=>r.type==='lounge'))):[]
    }
    for(const p of s.patients){
      if(p.mode==='shop'){
        const machine=s.items.find(m=>m.id===p.shop),spot=p.path.at(-1)||at(p)
        if(machine&&pass(s,spot)){
          p.path=route(s,p,spot)
        }else{
          Object.assign(p,{mode:'seek',path:[],shop:null})
          if(machine)shop(s,p,machine.type)
        }
      }
      if(p.mode==='wait'||p.mode==='walk'){
        if(!byId(s,p.room)||!pass(s,p.spot)||p.seat&&!s.items.some(m=>m.id===p.seat.id))requeue(p)
        else if(p.mode==='walk'){
          const path=pathTo(s,p,p.spot)
          if(path)p.path=path
          else requeue(p)
        }
      }
      if(p.mode==='enter'&&pass(s,at(p))){const r=byId(s,p.room);p.path=[...route(s,p,openDoor(r)),...exits(r).reverse(),centre(r)]}
      if(p.mode==='leave'&&p.y<=17)p.path=[...route(s,p,exit),{x:exit.x,y:20}]
    }
    for(const a of s.staff)if(a.mode==='arrive'&&pass(s,at(a)))send(s,a,byId(s,a.job))
    assign(s)
  }
  function rotateRoom(s,r){
    if(!r||r.type==='desk'||!s.rooms.includes(r))return '岗位不可用'
    if(s.patients.some(p=>p.room===r.id&&['enter','consult','treat','exit'].includes(p.mode)))return '诊疗中，请等患者出门'
    const a=worker(s,r)
    if(a&&a.mode!=='work')return '员工正在进出'
    let dir=r.dir
    for(let n=0;n<3;n++){
      dir=turn(dir)
      if(!pathTo(s,entry,openDoor({...r,dir})))continue
      r.dir=dir
      if(a)Object.assign(a,station(r))
      for(const p of waiting(s,r))requeue(p)
      changeMap(s)
      return ''
    }
    return '门口或通道受阻'
  }
  function build(s,b){
    const why=check(s,b)
    if(why)return why
    const def=rooms[b.type]||items[b.type]
    pay(s,-def[1],'建造'+def[0])
    const r={...b,id:++s.id,level:1,served:0}
    if(rooms[b.type]){
      if(s.study&&specialty(b.type)&&s.rooms.some(o=>o.type===b.type))r.invite=true
      s.rooms.push(r)
      if(b.type==='gp'||specialty(b.type))s.built++
    }else s.items.push(r)
    changeMap(s)
    return ''
  }
  function demolish(s,r){
    if(r.type==='desk'&&s.open&&s.rooms.filter(o=>o.type==='desk').length===1)return '营业中须保留一张接待台'
    if(s.patients.some(p=>p.room===r.id&&['enter','consult','treat','exit'].includes(p.mode)))return '诊疗中，请等患者出门'
    if(s.staff.some(a=>a.job===r.id&&['arrive','depart'].includes(a.mode)))return '员工正在进出'
    const a=worker(s,r)
    if(a)Object.assign(a,openDoor(r),{job:0,mode:'free',path:[]})
    if(r.type==='gp'||specialty(r.type))s.built=Math.max(0,s.built-1)
    const list=rooms[r.type]?s.rooms:s.items
    list.splice(list.indexOf(r),1)
    if(s.offer&&diseases[s.offer.d][1]===r.type&&!s.rooms.some(o=>o.type===r.type))respond(s,false)
    pay(s,refund(r),'回收'+(rooms[r.type]||items[r.type])[0])
    changeMap(s)
    return ''
  }
  const refund=r=>Math.floor((rooms[r.type]||items[r.type])[1]*.6)
  function hire(s,role,post){
    const r=post&&byId(s,post)
    if(post&&(!r||rooms[r.type][2]!==role||worker(s,r)))return '岗位不可用'
    if(s.cash<roles[role][1])return '资金不足'
    pay(s,-roles[role][1],'招聘'+roles[role][0])
    const a=employee(s,role)
    s.staff.push(a)
    if(r)send(s,a,r)
    assign(s)
    return ''
  }
  function dismiss(s,a){
    if(['arrive','depart'].includes(a.mode)||a.job&&s.patients.some(p=>p.room===a.job&&['enter','consult','treat'].includes(p.mode)))return '员工正在赶路或接诊，稍后再试'
    s.staff.splice(s.staff.indexOf(a),1)
    assign(s)
    return ''
  }
  function send(s,a,r){
    a.job=r.id
    if(s.study&&r.invite)s.next=Math.min(s.next,s.t+1)
    if(!s.open){Object.assign(a,station(r),{mode:'work',path:[]});return}
    a.mode='arrive'
    a.path=[...route(s,a,openDoor(r)),...exits(r).reverse(),station(r)]
  }
  const seats=b=>[0,1].map(i=>{
    const x=b.x+(b.rev?0:i),y=b.y+(b.rev?i:0)
    return {key:b.id+'-'+i,id:b.id,x,y,rev:b.rev,spot:{x:x+(b.rev?1:0),y:y+(b.rev?0:1)}}
  })
  function freeSeat(s,door,taken){
    const used=new Set(s.patients.filter(p=>p.seat).map(p=>p.seat.key))
    const choices=[]
    for(const b of s.items){
      if(b.type!=='bench')continue
      for(const seat of seats(b)){
        if(!used.has(seat.key)&&pass(s,seat.spot)&&!taken.has(key(seat.spot))&&distance(seat.spot,door)<=7)choices.push(seat)
      }
    }
    return choices.sort((a,b)=>distance(a.spot,door)-distance(b.spot,door))[0]
  }
  function shop(s,p,k){
    if(!k||p[k]||p.event||p.patience<20)return false
    const options=[]
    for(const m of s.items){
      if(m.type!==k||s.patients.some(a=>a.shop===m.id))continue
      for(const [dx,dy] of directions){
        const spot={x:m.x+dx,y:m.y+dy}
        if(pass(s,spot))options.push({spot,m,score:distance(spot,p)+(dx+dy<0?2:0)})
      }
    }
    const pick=options.sort((a,b)=>a.score-b.score)[0]
    if(!pick)return false
    Object.assign(p,{mode:'shop',shop:pick.m.id,path:route(s,p,pick.spot),time:1.3})
    return true
  }
  function shopStep(s,p,dt){
    if(!move(p,dt))return
    const m=s.items.find(i=>i.id===p.shop)
    if(m){
      p.back=m.x+m.y<p.x+p.y;p.flip=m.x-p.x<m.y-p.y
      p.time-=dt
      if(p.time>0)return
      charge(s,m.type,p);m.served=(m.served||0)+1;p[m.type]=true
      const gain=s.discoveries.taste?25:13
      p.mood=Math.min(100,p.mood+gain);p.patience=Math.min(100,p.patience+gain)
    }
    p.shop=null;p.mode='seek'
  }
  function requeue(p){
    Object.assign(p,{mode:'seek',path:[],room:0,seat:null})
  }
  function assign(s){
    for(const r of s.rooms){
      const role=rooms[r.type][2]
      if(!role||worker(s,r))continue
      let a=s.staff.find(a=>a.role===role&&a.mode==='free')
      if(a)send(s,a,r)
    }
    for(const p of s.patients){
      if((p.mode==='walk'||p.mode==='wait')&&!worker(s,byId(s,p.room)))requeue(p)
      if(p.mode!=='seek')continue
      if((p.target==='ct'||p.target==='mri')&&!staffed(s,p.target)){
        const other=p.target==='ct'?'mri':'ct'
        p.target=staffed(s,other)?other:diseases[p.d][1]
      }
      const r=chooseRoom(s,p)
      if(!r)continue
      const start=openDoor(r),taken=new Set(s.patients.filter(o=>o.mode==='wait'||o.mode==='walk').map(o=>key(o.spot)))
      const busy=s.patients.some(o=>o.room===r.id&&['wait','enter','treat','walk'].includes(o.mode))
      const seat=busy?freeSeat(s,start,taken):null
      let spot=seat?seat.spot:start
      if(taken.has(key(spot))){
        const possible=reach(s,start,s.blocks)
        for(let k of possible.keys())if(!taken.has(k)){
          spot={x:k%64,y:Math.floor(k/64)};break
        }
      }
      const path=pathTo(s,p,spot)
      if(path)Object.assign(p,{mode:'walk',room:r.id,path,spot,seat})
    }
  }
  function move(a,dt){
    let step=dt*2.35
    while(a.path.length&&step>0){
      const target=a.path[0],dx=target.x-a.x,dy=target.y-a.y,d=Math.hypot(dx,dy)
      if(d>.001){a.flip=dx<dy;a.back=dx+dy<0}
      if(d<=step){a.x=target.x;a.y=target.y;a.path.shift();step-=d}
      else {a.x+=dx*step/d;a.y+=dy*step/d;break}
    }
    return !a.path.length
  }
  function finish(s,p,r){
    if(p.approved){
      Object.assign(p,{target:'out',path:exits(r),mode:'exit'})
      return
    }
    r.served++
    charge(s,r.type,p)
    if(s.study&&(r.type==='gp'||r.type==='desk'))p[r.type+'Ref']=worker(s,r)?.id
    if(r.type==='desk')p.target='gp'
    else if(r.type==='gp'){
      const scans=(p.d%2?['mri','ct']:['ct','mri']).filter(k=>staffed(s,k))
      p.target=scans[0]||diseases[p.d][1]
    }else if(r.type==='ct'||r.type==='mri'){
      p.scanned=r.type;p.target=diseases[p.d][1]
    }else{
      p.target='out'
      s.cured++;s.rep=clamp(s.rep+(p.mood<35?-.3:p.mood>=85 ? .8 : .56),0,100)
      if(s.event&&p.event===s.event.id)s.event.done++
      log(s,p.name+'治好了'+diseases[p.d][0]+'，'+['高兴得多走了两圈。','给医生送了一条咸鱼。','决定今天早点下班。','出门就给了五星好评。'][p.d%4])
    }
    Object.assign(p,{path:exits(r),mode:'exit'})
  }
  // In the classroom a consultant signs the entire bill. No fees post before that.
  function decide(s,p,ok){
    if(!s.study||p?.mode!=='consult'||!s.patients.includes(p))return
    const r=byId(s,p.room)
    if(!ok){
      p.invoice=[];p.failed=true
      Object.assign(p,{target:'out',path:exits(r),mode:'exit'})
      s.rep=clamp(s.rep-3,0,100)
      s.lost++
      if(critical(s,p)){
        p.died=true;p.mode='ghost';p.time=4.5;p.path=[];p.room=0
        s.study.deaths++
        pay(s,-indemnity,'医疗赔偿')
        log(s,p.name+' · 抢救失败，赔偿 '+price(indemnity))
      }else log(s,p.name+' · 会诊未通过，整单免收')
      if(!s.rep)s.over=true
      return 0
    }
    p.approved=true
    for(const k of [...(p.invoice||[]),r.type])charge(s,k,p)
    p.invoice=[];p.earn=p.paid
    r.served++;s.cured++
    s.rep=clamp(s.rep+(p.mood>=85?2:1),0,100)
    if(s.event&&p.event===s.event.id)s.event.done++
    log(s,p.name+' · 会诊治愈 +'+price(p.paid))
    p.mode='treat'
    return p.paid
  }
  function admit(s,r){
    if(!rooms[r.type][3]||worker(s,r)?.mode!=='work')return
    if(s.patients.some(p=>p.room===r.id&&['treat','consult','enter','exit'].includes(p.mode)))return
    const p=waiting(s,r).find(a=>a.mode==='wait')
    if(!p)return
    const path=pathTo(s,p,openDoor(r))
    if(!path)return requeue(p)
    p.seat=null;p.mode='enter';p.path=[...path,...exits(r).reverse(),centre(r)]
  }
  function eventStep(s){
    if(!s.event&&!s.offer&&s.t>=s.nextEvent){
      const list=[[3,'充电宝集体罢工，5 人电量告急'],[5,'理发店误用爆米花机，5 人炸毛'],[6,'团建改到梦里，5 人梦游'],[7,'表扬大会结束，5 人脑袋膨胀'],[1,'全公司同时打卡，冻住 3 人'],[2,'群主发了 99 条语音，4 人耳鸣'],[0,'奶茶店买一送五，5 人求救']]
      const available=list.filter(([d])=>staffed(s,diseases[d][1])&&(!s.study||availableCards(s,d).length>=2))
      if(!available.length){s.nextEvent=s.t+10;return}
      const [d,title]=available[rng(s,available.length)]
      s.offer={d,title,n:d===1?3:d===2?4:5}
      if(s.study){
        s.offer.n=Math.min(s.offer.n,availableCards(s,d).length)
        s.offer.title=rooms[diseases[d][1]][0]+' · 集体急诊'
      }
      s.nextEvent=s.t+85;log(s,'急诊来电！'+title)
    }
    if(s.study&&s.offer){
      s.offer.n=Math.min(s.offer.n,availableCards(s,s.offer.d).length)
      if(!s.offer.n)s.offer=null
    }
    const e=s.event
    if(!e)return
    if(e.done===e.n||s.t>=e.end){
      const won=e.done===e.n
      if(won){pay(s,3200,'急诊奖金');s.rescues++}
      s.rep=clamp(s.rep+(won?4:-3),0,100)
      s.notice=won?'急诊全部治愈！奖金 ¥3,200，声望 +4':'急诊超时，声望 -3。患者仍可继续治疗。'
      log(s,s.notice);s.event=null;s.nextEvent=s.t+50
    }
  }
  function respond(s,yes){
    if(yes){
      if(!s.offer)return
      if(s.study){
        s.offer.n=Math.min(s.offer.n,availableCards(s,s.offer.d).length)
        if(!s.offer.n){s.offer=null;return}
      }
      s.event={...s.offer,done:0,id:++s.id,end:s.t+100}
      for(let i=0;i<s.offer.n;i++){
        const p=patient(s,s.offer.d);p.event=s.event.id;p.y=20+i*1.1
      }
    }
    s.offer=null;s.nextEvent=s.t+75
  }
  function routeInspector(s){
    const a=s.inspector
    const dest=byId(s,a.stops[a.index])
    if(!dest)a.index=a.stops.length
    if(!dest&&a.y>17&&a.x===exit.x)return
    a.path=dest?route(s,a,openDoor(dest)):[...route(s,a,exit),{x:exit.x,y:20}]
  }
  function auditScore(s,a){
    const jobs=s.rooms.filter(r=>rooms[r.type][2])
    const staffed=jobs.filter(r=>worker(s,r)).length
    const morale=Math.round(a.samples?a.sum/a.samples:75)
    const treated=s.cured-s.auditBaseline.cured,missed=s.lost-s.auditBaseline.lost
    const comfort=['bench','vendor','snack','plant'].filter(k=>s.items.some(m=>m.type===k)).length
    const score=Math.round(30*staffed/jobs.length+morale*.3+5*comfort+20*treated/Math.max(1,treated+missed))
    return {score,staffed,total:jobs.length,morale,comfort,treated,missed}
  }
  function auditStep(s,dt){
    if(!s.inspector&&s.t>=s.nextAudit){
      const stops=['desk','gp'].map(k=>s.rooms.find(r=>r.type===k))
      stops.push(s.rooms.find(r=>specialty(r.type)),s.rooms.find(r=>r.type==='lab'))
      s.inspector={role:'audit',name:'周科长',look:9,stops:stops.filter(Boolean).map(r=>r.id),index:0,x:8,y:20,sum:0,samples:0,wait:0}
      routeInspector(s)
      log(s,'卫生局周科长到院巡查，正在检查排班和候诊环境。')
    }
    const a=s.inspector
    if(!a)return
    for(const p of s.patients)if(p.mode!=='leave'){a.sum+=p.mood;a.samples++}
    if(!walk(s,a,dt))return
    if(a.index<a.stops.length){
      a.back=false;a.wait+=dt
      if(a.wait>=3){a.wait=0;a.index++;routeInspector(s)}
      return
    }
    const report=auditScore(s,a)
    const [rank,award,rep]=report.score>=85?['优秀',3500,5]:report.score>=67?['合格',1200,2]:['限期整改',0,-4]
    const bonus=s.study?0:award
    s.lastAudit={...report,rank,bonus,rep,t:s.t}
    s.rep=clamp(s.rep+rep,0,100)
    if(bonus)pay(s,bonus,'巡查奖金 · '+rank)
    s.notice='巡查'+rank+' · '+report.score+' 分，声望 '+(rep>0?'+':'')+rep+'，奖金 '+price(bonus)
    log(s,s.notice)
    s.inspector=null;s.nextAudit=s.t+105+rng(s,40)
    s.auditBaseline={cured:s.cured,lost:s.lost}
  }
  function gateStep(s,dt){
    const near=[...s.patients,s.inspector].some(p=>p&&p.x>=7.5&&p.x<=9.5&&p.y>=16.3&&p.y<=19.6)
    if(near)s.holdGate=s.t+.45
    const opening=s.t<s.holdGate
    s.gate=clamp(s.gate+dt*(opening?3.8:-2.2),0,1)
  }
  function walk(s,p,dt){
    const next=p.path[0]
    if(next&&s.gate<1&&Math.abs(p.y-threshold)<.45&&
       (p.y-threshold)*(next.y-threshold)<=0)return false
    return move(p,dt)
  }
  // Reserve a unique chart on arrival, before the patient walks through the door.
  function availableCards(s,d){
    const st=s.study,ids=st.orders[diseases[d][1]]||[]
    const free=ids.filter(id=>!s.patients.some(p=>p.card===id))
    if(Object.values(st.orders).every(a=>a.every(id=>st.done.includes(id)))){
      if(!free.length)return []
      const offset=st.attempts%free.length
      return [...free.slice(offset),...free.slice(0,offset)]
    }
    const rank=id=>id===st.next?-1:st.missed.includes(id)?1:0
    return free.filter(id=>!st.done.includes(id)).sort((a,b)=>rank(a)-rank(b))
  }
  // Multiple staffed rooms of the same type must each get a turn, even far from intake.
  const lastPost=(a,b)=>(a.lastReferral||0)-(b.lastReferral||0)
  function nextPost(s,type){
    return s.rooms.filter(r=>r.type===type&&worker(s,r)).sort(lastPost)[0]
  }
  function refer(s,p,r){
    p.clinic=r.id
    r.lastReferral=++s.study.turn
    delete r.invite
  }
  function chooseRoom(s,p){
    const scan=s.study&&['ct','mri'].includes(p.target)
    const candidates=s.rooms.filter(r=>(scan?['ct','mri'].includes(r.type):r.type===p.target)&&worker(s,r))
    if(s.study){
      // Keep a booked specialist unless another staffed door saves a queue or a detour.
      const options=[]
      for(const r of candidates){
        const path=pathTo(s,p,openDoor(r))
        if(!path)continue
        const load=s.patients.filter(o=>o.room===r.id&&['walk','wait','enter','consult','treat'].includes(o.mode)).length
        const score=path.length+load*22+(worker(s,r).mode==='depart'?45:0)
        options.push({r,score})
      }
      options.sort((a,b)=>a.score-b.score||lastPost(a.r,b.r))
      if(!options.length)return
      const booked=options.find(o=>o.r.id===p.clinic)
      const best=options[0]
      if(booked&&booked.score<=best.score+18)return booked.r
      if(specialty(p.target)){
        refer(s,p,best.r)
        return best.r
      }
      // Prefer the less recently used counter among comparable routes.
      const {r}=options.filter(o=>o.score<=best.score+10).sort((a,b)=>lastPost(a.r,b.r))[0]
      r.lastReferral=++s.study.turn
      if(scan)p.target=r.type
      return r
    }
    const score=r=>waiting(s,r).length*12+distance(p,openDoor(r))+(s.patients.some(o=>o.mode==='treat'&&o.room===r.id)?6:0)
    return candidates.sort((a,b)=>score(a)-score(b))[0]
  }
  function teachingArrival(s){
    const slots=[]
    for(const d of s.study.rotation){
      const cards=availableCards(s,d)
      if(!cards.length)continue
      for(const r of s.rooms){
        if(r.type!==diseases[d][1]||!worker(s,r))continue
        // Include patients still at reception, the GP or a scanner in this room's load.
        if(s.patients.filter(p=>p.clinic===r.id&&p.target!=='out'&&p.mode!=='leave').length>=3)continue
        const priority=cards.includes(s.study.next)?2:r.invite?1:0
        slots.push({d,r,priority})
      }
    }
    const slot=slots.sort((a,b)=>b.priority-a.priority||lastPost(a.r,b.r))[0]
    return slot&&patient(s,slot.d,slot.r)
  }
  const critical=(s,p)=>!!s.study&&(s.study.critical.includes(p.card)||p.mood<30)
  const indemnity=800
  function tick(hq,dt){
    if(hq.over)return
    if(hq.study){
      const active=sites(hq).find(s=>s.site===hq.activeSite)
      if(!active.patients.some(p=>p.mode==='consult'))step(active,dt)
      return
    }
    step(hq,dt)
    for(const branch of hq.branches)step(branch,dt)
    if(hq.open&&!hq.over)landStep(hq)
  }
  function step(s,dt){
    if(s.over)return
    if(!s.open){
      if(setup(s))return
      s.open=true
      s.notice='正式开业！首位患者正在赶来。'
      log(s,s.notice)
    }
    gateStep(s,dt)
    const oldDay=Math.floor(s.t/day)
    s.t+=dt
    if(Math.floor(s.t/day)!==oldDay){
      pay(s,-payroll(s),'全院日薪')
      if(s.cash< -5000||s.rep<=0){s.over=true;return}
    }
    if(s.t>=s.next&&s.patients.length<36){
      const ds=[0,1,2,3,4,5,5,6,6,7,7,7].filter(i=>staffed(s,diseases[i][1]))
      const local=locations[s.site].disease
      if(ds.includes(local))ds.push(local,local,local)
      if(ds.length&&staffed(s,'gp')&&staffed(s,'desk')){
        const arrival=s.study?teachingArrival(s):patient(s,ds[rng(s,ds.length)])
        if(arrival)arrival.y=20
      }
      const extraGP=s.study&&s.rooms.filter(r=>r.type==='gp'&&worker(s,r)).length>1
      const delay=s.study?Math.max(8,arrivalDelay(s))/(extraGP?2:1):arrivalDelay(s)
      s.next=s.t+delay+rng(s,12)*.1
    }
    eventStep(s)
    if(!s.fish&&s.t>=s.nextFish){
      s.fish={...openDoor(s.rooms.find(r=>r.type==='desk')),path:[],born:s.t}
      log(s,'前台的锦鲤又溜出来了。点中它，让全院一起摸鱼！')
    }
    if(s.fish){
      const f=s.fish
      if(!f.path.length&&s.t>(f.idle||0)){
        const goal=s.rooms[rng(s,s.rooms.length)]
        f.path=route(s,f,openDoor(goal));f.idle=s.t+4
      }
      move(f,dt*.62)
    }
    for(const a of s.staff){
      if(a.mode==='arrive'&&move(a,dt)){a.mode='work';a.back=false;a.flip=false}
      if(a.mode==='depart'&&move(a,dt)){
        const lounge=s.rooms.find(r=>r.type==='lounge')
        a.mode='rest';a.job=0
        a.path=lounge?route(s,a,openDoor(lounge)):[]
      }
      if(a.mode==='work'){
        a.energy=Math.max(0,a.energy-dt*.53)
        if(a.energy<=0&&!s.patients.some(p=>p.room===a.job&&['treat','enter'].includes(p.mode))){
          const r=byId(s,a.job)
          a.mode='depart';a.path=r.type==='desk'?[openDoor(r)]:exits(r)
        }
      }else if(a.mode==='rest'&&move(a,dt)){
        a.energy+=dt*(hasLounge(s)?8:2.6)
        if(a.energy>=100){a.energy=100;a.mode='free'}
      }
    }
    const count=type=>s.items.filter(i=>i.type===type).length
    const comfort=1+Math.min(8,count('plant'))*.04+Math.min(3,count('cooler'))*.1
    for(const room of s.rooms)if(room.type==='lab')s.points+=researchRate(s,room)*dt
    auditStep(s,dt)
    for(const p of s.patients){
      if(p.mode==='ghost'){
        p.time-=dt
        if(p.time<=0)p.mode='gone'
        continue
      }
      const r=byId(s,p.room)
      if(['seek','walk','wait'].includes(p.mode)){
        const seated=p.mode==='wait'&&p.seat
        p.patience-=dt*(seated?(s.discoveries.care ? .3 : .6):1.1)/comfort
        const change=seated?(s.discoveries.care?2:1):p.mode==='walk'?-.25:-1.35
        p.mood=clamp(p.mood+dt*change,0,100)
        if(p.patience<0){
          p.seat=null;p.mode='leave';p.path=[...route(s,p,exit),{x:exit.x,y:20}]
          s.rep=Math.max(0,s.rep-2);s.lost++;log(s,p.name+'等得不耐烦，离开了医院。')
        }
      }
      if(p.mode==='shop')shopStep(s,p,dt)
      if(p.mode==='walk'&&walk(s,p,dt))p.mode='wait'
      if(p.mode==='enter'&&move(p,dt)){
        p.mode=s.study&&specialty(r.type)?'consult':'treat'
        if(p.mode==='consult')p.assigned=worker(s,r).id
        p.back=false;p.flip=true;p.total=p.time=dur(s,r)
      }
      if(p.mode==='treat'){
        p.time-=dt*(s.t<s.boost?2:1)
        if(p.time<=0)finish(s,p,r)
      }
      if(p.mode==='exit'&&move(p,dt)){
        p.room=0;p.mode='seek'
        if(p.target==='out'){p.mode='leave';p.path=[...route(s,p,exit),{x:exit.x,y:20}]}
        else shop(s,p,r.type==='desk'?'vendor':r.type==='gp'?'snack':null)
      }
      if(p.mode==='leave'&&walk(s,p,dt))p.mode='gone'
    }
    s.patients=s.patients.filter(p=>p.mode!=='gone')
    assign(s)
    for(const r of s.rooms)admit(s,r)
  }
  function catchFish(s){
    if(!s.fish)return
    s.fish=null;s.boost=s.t+15;s.nextFish=s.t+70
    for(const a of s.staff)a.energy=Math.min(100,a.energy+30)
    log(s,'锦鲤被抓回了前台。摸鱼时间开始，治疗速度翻倍！')
  }
  function progress(s){
    return (goals[s.level]||[]).map(([title,k,goal])=>{
      const value=k==='specials'?new Set(sites(s).flatMap(site=>site.rooms.map(r=>r.type)).filter(specialty)).size:
        k==='cash'||k==='rep'?s[k]:total(s,k)
      return [title,Math.floor(value),goal]
    })
  }
  return {turn,arrow,roomPoint,wallSide,mirror,rotateRoom,pathTo,previewRoute,locations,sites,total,closeListing,buySite,trialDays,decide,critical,indemnity,roomNumber,
    seats,auditScore,projects,research,researchRate,fees,rate,fee,baseFee,reputationBonus,arrivalDelay,adjustPrice,payroll,wage,specialty,setup,threshold,footprint,catchFish,create,rebuild,tick,day,rooms,roles,diseases,items,door,entry,openDoor,inside,worker,waiting,progress,byId,build,check,hire,dismiss,demolish,refund,respond,price,pay,log,clamp}
})()
if(typeof module!=='undefined')module.exports=Hospital
