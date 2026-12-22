'use strict'
const Academy=(()=>{
  const H=typeof Hospital==='undefined'?require('../sim'):Hospital
  const C=typeof Curriculum==='undefined'?require('./cases'):Curriculum
  const titles=['基础诊疗院~Foundations','结构诊疗院~Data structures','工程诊疗院~Engineering','数据诊疗院~Data systems']
  const kinds={choice:'选择~Choice',fill:'填充~Fill in',fix:'两行改错~Two-line repair',code:'综合编程~Programming'}
  function create(){
    const sites=titles.map((_,site)=>{
      const s=H.create()
      s.site=site
      s.width=H.locations[site].width
      s.seed+=site*289
      s.study={deaths:0,done:[],missed:[],turn:0,attempts:0,...catalog(site)}
      return s
    })
    const root=sites[0]
    root.branches=sites.slice(1)
    root.cash=120000
    return H.rebuild(root)
  }
  function catalog(site){
    const weeks=C.campus(site)
    return {
      critical:weeks.flatMap(w=>w.cases.filter(c=>c.kind==='code').map(c=>c.id)),
      rotation:weeks.map(w=>w.disease),
      orders:Object.fromEntries(weeks.map(w=>[unit(w),w.cases.map(c=>c.id)]))
    }
  }
  function resume(hq){
    if(!hq.study)return null
    for(const s of H.sites(hq))Object.assign(s.study,catalog(s.site))
    // Retain progress at later sites, but serve newly added cases at earlier sites first.
    if(!unlocked(hq,hq.activeSite))hq.activeSite=H.sites(hq).find(s=>!passed(s)).site
    return hq
  }
  const unit=w=>H.diseases[w.disease][1]
  const course=(s,type)=>C.campus(s.site).find(w=>unit(w)===type)
  const lead=(s,p)=>H.worker(s,H.byId(s,p.room))
  const list=s=>C.campus(s.site).flatMap(w=>w.cases)
  const passed=s=>list(s).every(c=>s.study.done.includes(c.id))
  const unlocked=(hq,n)=>H.sites(hq).slice(0,n).every(passed)
  const pending=s=>s.patients.find(p=>p.mode==='consult')
  const amount=(s,p)=>[...(p.invoice||[]),p.target].reduce((v,k)=>v+H.fee(s,k),0)
  function kit(s){
    const [a,b,c]=s.study.rotation.map(d=>H.diseases[d][1])
    return [['desk',8,11,0],['gp',0,7,1],[a,7,0,0],[b,13,7,2],[c,13,0,0],
      ['bench',7,5,0],['bench',5,10,1],['vendor',6,13,0],['snack',11,11,0],['plant',0,6,0]]
  }
  const cost=(s,team=true)=>kit(s).reduce((sum,[k])=>sum+(H.rooms[k]||H.items[k])[1]+(team?H.roles[H.rooms[k]?.[2]]?.[1]||0:0),0)
  function equip(s,team=true){
    if(s.open||s.rooms.length||s.items.length||s.staff.length||s.cash<cost(s,team))return false
    for(const [type,x,y,dir] of kit(s)){
      const why=H.build(s,{type,x,y,dir,rev:!!dir})
      if(why)throw Error(why)
      const role=H.rooms[type]?.[2]
      if(team&&role)H.hire(s,role)
    }
    return true
  }
  const maxWidth=36,landCost=12000
  const expandable=(s,k)=>['gp','ct','mri'].includes(k)||!!course(s,k)
  function buyLand(s){
    if(s.over||s.width>=maxWidth||s.cash<landCost)return false
    H.pay(s,-landCost,'购买地皮')
    s.width+=6
    H.rebuild(s)
    return true
  }
  // Use the same path and doorway checks as hand placement. Never spend on a preview.
  function plan(s,type){
    if(!expandable(s,type))return null
    const probe={...s,cash:Infinity,blocks:s.blocks}
    const from=s.rooms.find(r=>r.type===(type==='gp'?'desk':'gp'))
    const target=from?H.openDoor(from):H.entry
    const distance=b=>Math.abs(b.x-target.x)+Math.abs(b.y-target.y)
    const plots=[]
    for(let x=0;x<=s.width-5;x++)for(let y=0;y<=13;y++){
      const walls=Number(x===0||x===s.width-5)+Number(y===0||y===13)
      plots.push({x,y,score:distance({x:x+2,y:y+2})-walls*10})
    }
    for(const {x,y} of plots.sort((a,b)=>a.score-b.score)){
      const options=[0,1,2,3].map(dir=>({type,x,y,dir}))
      options.sort((a,b)=>distance(H.openDoor(a))-distance(H.openDoor(b)))
      for(const b of options){
        const why=H.check(probe,b)
        if(!why)return b
        if(why!=='门口或通道受阻')break
      }
    }
    return null
  }
  function extend(s,plot,hire){
    if(s.over||!plot||!expandable(s,plot.type))return '岗位不可用'
    const [,cost,role]=H.rooms[plot.type]
    if(s.cash<cost+(hire?H.roles[role][1]:0))return '资金不足'
    const why=H.build(s,plot)
    if(why)return why
    const r=s.rooms.at(-1)
    if(hire&&!H.worker(s,r))return H.hire(s,role,r.id)
    return ''
  }
  function request(s){
    const p=pending(s)
    if(!p)return null
    const w=course(s,p.target),a=lead(s,p)
    if(!w||!a||a.mode!=='work'||H.byId(s,p.room).type!==p.target)return null
    if(a.id!==p.assigned)return null
    return w.cases.find(c=>c.id===p.card)
  }
  function fastForward(hq){
    const s=H.sites(hq)[hq.activeSite]
    if(!unlocked(hq,s.site)||hq.over||H.setup(s))return false
    // A shift change can include a full rest break, then a walk across the east wing.
    const end=s.t+140
    while(!hq.over&&!pending(s)&&s.t<end)H.tick(hq,.05)
    return !!pending(s)
  }
  function changed(c,value){
    const lines=value.replaceAll('\r','').split('\n'),original=c.source.split('\n')
    if(lines.length!==original.length)return -1
    return original.reduce((n,l,i)=>n+(l.trimEnd()!==lines[i].trimEnd()?1:0),0)
  }
  function settle(s,id,correct){
    const p=pending(s)
    if(!p||s.over||p.card!==id||request(s)?.id!==id||lead(s,p).id!==p.assigned)return null
    const mentor=lead(s,p)
    const st=s.study,rep=s.rep,fee=H.decide(s,p,correct)
    st.attempts++
    if(correct){
      for(const a of s.staff){
        if([mentor.id,p.gpRef,p.deskRef].includes(a.id))a.solved=(a.solved||0)+1
      }
      if(!st.done.includes(id))st.done.push(id)
      st.missed=st.missed.filter(k=>k!==id)
    }else if(!st.done.includes(id)&&!st.missed.includes(id))st.missed.push(id)
    delete p.draft;delete p.deadline
    return {fee,change:s.rep-rep,pass:passed(s)}
  }
  return {titles,kinds,unit,course,lead,create,resume,cost,equip,pending,amount,list,passed,unlocked,request,fastForward,changed,settle,
    maxWidth,landCost,buyLand,expandable,plan,extend}
})()
if(typeof module!=='undefined')module.exports=Academy
