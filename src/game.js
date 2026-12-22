'use strict'
const H=Hospital,$=id=>document.getElementById(id)
const dock={build:'建造',items:'设施',hire:'招聘',staff:'员工',patients:'患者',finance:'财务',lab:'科研',goal:'目标',remove:'拆除'}
const names={...dock,mail:'院长信箱',settings:'游戏菜单',sites:'院区与购地'}
const school=typeof Tutor!=='undefined'
const fresh=()=>school?Academy.create():H.create()
const currentSlot=school?'moyu-python-1':'moyu-clinic-2',legacySlot='moyu-clinic-1'
let slot=currentSlot
let audio, sound=true, speed=1, lastSpeed=1, labels=true, paused=false, hover, tool, drag, lastPoint, toastTimer
let accumulator=0,last=performance.now(),saved=0
function load(key=slot){
  try{
    const s=JSON.parse(localStorage.getItem(key))
    if(s?.version===1)return school?Academy.resume(H.rebuild(s)):H.rebuild(s)
  }catch{}
}
let hq=load()||fresh()
const currentSite=()=>H.sites(hq).find(s=>s.site===hq.activeSite)||hq
let game=currentSite()
const world=World($('map'),$('overlay'),$('mini'),game)
const price=H.price
function save(){
  try{localStorage.setItem(slot,JSON.stringify(hq));return true}catch{return false}
}
function visit(id){
  hq.activeSite=id
  speaker.pause();game=currentSite()
  world.map(game);world.home();cancel()
}
function chime(kind){
  if(!sound||!window.AudioContext)return
  audio??=new AudioContext()
  if(audio.state==='suspended')audio.resume()
  const tune={pop:[250,110],pump:[320,470],ok:[523,659,784],fail:[220,165],build:[294,440,587],click:[480],call:[785,988,785]}[kind]
  tune.forEach((hz,i)=>{
    const o=audio.createOscillator(),v=audio.createGain(),t=audio.currentTime+.075*i
    o.type='triangle';o.frequency.value=hz;o.connect(v);v.connect(audio.destination)
    v.gain.setValueAtTime(.001,t);v.gain.exponentialRampToValueAtTime(.05,t+.009);v.gain.exponentialRampToValueAtTime(.001,t+.13)
    o.start(t);o.stop(t+.15)
  })
}
let interacted=false
function enableRadio(){interacted=true}
document.addEventListener('pointerdown',enableRadio,{once:true})
document.addEventListener('keydown',enableRadio,{once:true})
const speaker=new Audio()
speaker.volume=.65
function broadcast(i){
  if(!sound){notify('请先打开右上角的声音');return}
  const [line,file]=(Locale.en?englishAnnouncements:announcements)[i]
  speaker.pause()
  speaker.src='data:audio/mpeg;base64,'+file
  speaker.play().catch(e=>{if(e.name==='NotAllowedError')notify('点击信箱里的试听按钮，即可播放广播。')})
  notify('院内广播 · '+line)
}
const icon=n=>'<i data-icon="'+n+'"></i>'
const icons=new Map()
function paintIcons(area=document){
  area.querySelectorAll('i[data-icon]').forEach(el=>{
    let n=el.dataset.icon
    if(!icons.has(n))icons.set(n,'url('+Art.icon(n).toDataURL()+')')
    el.style.backgroundImage=icons.get(n)
  })
}
$('dock').innerHTML=Object.entries(dock).map(([k,v])=>'<button data-do="'+k+'">'+icon(k)+v+(['goal','lab'].includes(k)?'<em hidden></em>':'')+'</button>').join('')
paintIcons()
const fixedLabels=Locale.nodes(document.body)
function languageUI(){
  Locale.render(fixedLabels)
  if(school)Tutor.captions()
  $('lang').textContent=Locale.en?'中':'EN'
  document.title=school?Locale.text('摸鱼医院 · Python 会诊版'):Locale.text('摸鱼医院 · 鱼丸镇')
}
languageUI()
const date=t=>{
  const d=Math.floor(t/H.day)
  return (1+Math.floor(d/360))+'年 '+(1+Math.floor(d/30)%12)+'月 '+(d%30+1)+'日'
}
const roomName=r=>r.type==='desk'?'接待台':(H.rooms[r.type]||H.items[r.type])[0]
const findRoom=id=>H.byId(game,id)
const staff=id=>game.staff.find(a=>a.id===id)
const patient=id=>game.patients.find(p=>p.id===id)
const getThing=id=>findRoom(id)||game.items.find(r=>r.id===id)
const roleName=role=>role?H.roles[role][0]:'无需员工'
const done=()=>hq.level<3&&H.progress(hq).every(([,a,b])=>a>=b)
function notify(msg){
  $('toast').textContent=Locale.text(msg);$('toast').hidden=false
  clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').hidden=true,2900)
}
function setText(id,text){
  const display=String(Locale.text(text))
  if($(id).textContent!==display)$(id).textContent=display
}
function hud(){
  const s=game
  setText('cash',price(s.cash));setText('rep',Math.floor(s.rep));setText('inside',s.patients.length);setText('cured',H.total(hq,'cured'))
  setText('date',date(s.t))
  const name=H.locations[s.site].name
  if(!school)setText('level',(s.level===3?'自由经营':'第 '+(s.level+1)+' 关')+' · '+name)
  setText('siteName',name)
  const land=hq.listing
  if(!school)$('listing').hidden=!land||!!tool
  if(land)setText('listing',H.locations[land.id].name+' 挂牌 · 剩 '+Math.ceil(land.end-hq.t)+' 秒 ›')
  document.querySelector('#sites em').hidden=!land
  document.querySelector('#options [data-do="mail"] em').hidden=!s.offer
  document.querySelector('[data-do="goal"] em').hidden=!done()
  document.querySelector('[data-do="lab"] em').hidden=!Object.keys(H.projects).some(k=>!s.discoveries[k]&&H.projects[k][1]<=s.points)
  const e=s.event,step=H.setup(s)
  $('event').hidden=step?!!tool:!e&&!s.offer&&!s.inspector&&!(s.boost>s.t)
  $('event').dataset.do=step?step[1]:'mail'
  if(step)setText('event','筹备中 · '+step[0]+' ›')
  else if(e)setText('event','急诊 '+e.done+'/'+e.n+'　剩 '+Math.ceil(e.end-s.t)+' 秒')
  else if(s.inspector)setText('event','卫生局巡查中 ›')
  else if(s.offer)setText('event','☎ 集体急诊来电')
  else if(s.boost>s.t)setText('event','摸鱼时间 · 接诊翻倍 '+Math.ceil(s.boost-s.t)+' 秒')
  if(s.notice){notify(s.notice);s.notice=''}
  if(school)Tutor.hud()
  if(s.over&&!paused)show('over')
}
function setSpeed(n){
  if(n)lastSpeed=n
  speed=n
  document.querySelectorAll('.speed button').forEach(b=>b.classList.toggle('active',b.dataset.do==='speed:'+n))
}
function close(){
  if(school)Tutor.stopRun()
  paused=false;$('shade').hidden=true
  $('sheet').innerHTML=''
  document.querySelectorAll('#dock button').forEach(b=>b.classList.toggle('active',b.dataset.do===tool?.menu))
}
const action=(id,text,theme='')=>'<button class="action '+theme+'" data-do="'+id+'">'+text+'</button>'
const actions=(...btns)=>'<div class="actions">'+btns.join('')+'</div>'
const row=(name,value,more='',link='',image='')=>{
  let tag=link?'button':'div'
  return '<'+tag+' class="row" '+(link?'data-do="'+link+'"':'')+'>'+image+'<div><b>'+name+'</b>'+(more?'<small>'+more+'</small>':'')+'</div><strong>'+value+'</strong></'+tag+'>'
}
const info=t=>'<p>'+t+'</p>'
function portrait(a){
  return '<img width="40" height="48" alt="" src="'+Art.person(a).toDataURL()+'">'
}
function face(p){
  return '<img width="24" height="26" alt="心情" src="'+Art.mood(p.mood<35?0:p.mood<66?1:2).toDataURL()+'">'
}
function modal(title,kind,content){
  if(school)Tutor.stopRun()
  paused=true;drag=null;hover=null
  $('toast').hidden=true
  $('shade').hidden=false
  $('sheet').classList.toggle('catalog',kind==='build')
  $('sheet').innerHTML='<header>'+icon(kind)+'<h2 id="heading">'+title+'</h2><button data-do="close" aria-label="关闭">×</button></header>'+content
  if(!$('sheet').querySelector('.lesson'))Locale.render(Locale.nodes($('sheet')))
  paintIcons($('sheet'));$('sheet').scrollTop=0
}
function cards(room){
  const sprites={desk:'reception',gp:'desk',drug:'drugs',ward:'bed',lounge:'couch'}
  return '<div class="cards">'+Object.entries(room?H.rooms:H.items).filter(([k])=>!school||!H.specialty(k)||Academy.course(game,k)).map(([k,v])=>{
    const w=school&&Academy.course(game,k)
    const src=Art.furniture(sprites[k]||k).toDataURL()
    return '<button data-do="choose:'+k+'"><img alt="" src="'+src+'"><div><b>'+v[0]+'</b><small>'+(room?(w?'W'+w.number+' · ':'')+roleName(v[2]):k==='bench'?'占地 2 格':'占地 1 格')+'</small><strong>'+price(v[1])+'</strong></div></button>'
  }).join('')+'</div>'
}
function roomPanel(r){
  const def=H.rooms[r.type],desk=r.type==='desk'
  const a=H.worker(game,r),queue=H.waiting(game,r)
  if(!def&&!desk){
    const item=H.items[r.type]
    const details=r.type==='bench'?row('座位使用',game.patients.filter(p=>p.seat?.id===r.id).length+' / 2'):
      H.fees[r.type]?row('本机售出 '+(r.served||0)+' 份',price(H.fee(game,r.type))+' / 份','','prices'):''
    return info(item[2])+details+actions(action('sell:'+r.id,'回收 '+price(H.refund(r)),'warn'))
  }
  let html=info(desk?'登记后，患者会去最近且队伍较短的全科诊室。':def[5])
  if(school)html+=Tutor.courseRow(r)
  if(!desk)html+=actions(action('turnRoom:'+r.id,H.arrow(r.dir)+(Locale.en?' Rotate room':' 旋转科室')))
  if(r.type!=='lounge'){
    const p=game.patients.find(p=>p.room===r.id&&p.mode==='treat')
    const role=desk?'desk':def[2]
    if(r.type==='lab')html+=row('研究室 · 等级 '+r.level,H.researchRate(game,r).toFixed(1)+' 点/秒','查看项目与研究进度 ›','lab')
    else html+=row('等级 '+r.level+' · 已接待 '+r.served+' 人',queue.length+' 人排队')
    if(H.fees[r.type])html+=row('当前收费',price(H.fee(game,r.type))+' ›','包含声望加成，点击调整','prices')
    html+=a?row(a.name,roleName(a.role),'精力 '+Math.round(a.energy)+'%','employee:'+a.id,portrait(a)):
      row('暂无'+roleName(role),'立即招聘 ›'+(school?' · '+price(H.roles[role][1]):''),'也可以等休息中的员工返岗',school?'recruit:'+r.id:'hire')
    if(p)html+=row(p.name,Math.ceil(p.time)+' 秒','正在'+(desk?'登记':r.type==='gp'?'问诊':['ct','mri'].includes(r.type)?'检查':'接受治疗'),'person:'+p.id,portrait(p))
    for(const p of queue)html+=row(p.name,'耐心 '+Math.ceil(p.patience)+'%',p.mode==='walk'?'赶来途中':'候诊中','person:'+p.id)
  }
  html+=actions(!desk||!game.open||game.rooms.filter(o=>o.type==='desk').length>1?action('sell:'+r.id,'拆除 · 退还 '+price(H.refund(r)),'warn'):'',
    r.level<3&&r.type!=='lounge'?action('upgrade:'+r.id,'提速升级 '+price(r.level*1200),'ok'):'',action('focus:'+r.id,'定位'))
  return html
}
function siteCard(id,details,buttons){
  const place=H.locations[id]
  return '<div class="siteCard"><img alt="" src="'+Art.postcard(id).toDataURL()+'"><div><b>'+place.name+'</b><small>'+details+'</small></div>'+buttons+'</div>'
}
function show(type,id){
  if(school&&Tutor.show(type,id))return
  let s=game,title=names[type],html='',kind=type
  switch(type){
    case 'sites':{
      const listing=hq.listing
      html=row('已落地 '+(1+hq.branches.length)+' / '+H.locations.length+' 个院区',price(hq.cash),'共用资金、声望与关卡。各院独立招聘、定价、科研和结算日薪，离开后继续营业。')
      if(listing){
        const place=H.locations[listing.id]
        html+='<section class="forSale"><b>限时挂牌 · 剩 '+Math.ceil(listing.end-hq.t)+' 秒</b>'+
          siteCard(listing.id,place.width+' × 18 格 · '+price(place.cost)+'<br>'+place.desc,'')+
          actions(action('passSite','这次不买'),action('offerSite:'+listing.id,'查看购地 ›','ok'))+'</section>'
      }else if(hq.branches.length<H.locations.length-1){
        html+=info(H.total(hq,'cured')<50?'累计治愈 50 人后，不定期推出分院地块，每次挂牌 90 秒。':'等待下一次挂牌。错过或放弃不扣声望，未售地块还会再来。')
      }
      for(const site of H.sites(hq)){
        const status=!site.open?'筹备中':H.trialDays(site)?'试营业剩 '+Math.ceil(H.trialDays(site))+' 天':'营业中'
        html+=siteCard(site.site,(site.site?'分院':'总院')+' · '+status+' · '+site.width+' × 18 格'+(site.event?' · 急诊中':site.offer?' · 急诊来电':'')+
          '<br>在院 '+site.patients.length+' 人 · 治愈 '+site.cured+' 人<br>员工 '+site.staff.length+' 人 · 日薪 '+price(H.payroll(site)),
          s===site?'<b class="green">当前</b>':action('visit:'+site.site,'进入','ok'))
      }
      break
    }
    case 'offerSite':{
      const place=H.locations[id],balance=hq.cash-place.cost
      title='购买'+place.name+'地块？';kind='sites'
      html=siteCard(id,place.width+' × 18 格 · '+place.desc,'')+
        row('购地款',price(place.cost))+row('购买后剩余',price(balance))+
        info('购地后进入空院。房间和招聘费另计，按接待台、全科和药房起步还需 ¥8,410。分院开业前 30 天为试营业期，客流逐步增加。')+
        (balance<0?info('资金还差 '+price(-balance)+'，可继续经营后再来。'):'')+
        actions(action('sites','返回'),balance>=0?action('buySite:'+id,'确认购买并落地','ok'):'')
      break
    }
    case 'build':case 'items':{
      const room=type==='build'
      if(room&&school)html=Tutor.buildHeader()
      html+=info(room?'接待台占 3 × 1 格，其他房间占 5 × 5 格。先配齐接待台、全科和治疗专科。CT、核磁和研究室为选建项目。':'长椅靠近排队的科室放置，正面留出一格。患者挂号后买饮料，全科问诊后买小食品。')
      html+=cards(room)
      if(room&&!school)html+=actions(action('sites','院区选址'),s.width<30?action('expand','购买东侧地皮 · ¥12,000','ok'):'')
      break
    }
    case 'reserve':case 'hire':
      kind='hire';title=names.hire
      html=info('入职后自动前往空缺的工位。没有工位时在入口待命，日薪照付。')
      for(const role of ['desk','doctor','nurse','tech','scientist']){
        const def=H.roles[role],vac=s.rooms.filter(r=>H.rooms[r.type]?.[2]===role&&!H.worker(s,r)).length
        html+=row(def[0]+' · 空缺 '+vac,action('employ:'+role,'招聘 '+price(def[1]),'ok'),'日薪 '+price(def[2])+' · '+Object.values(H.rooms).filter(r=>r[2]===role).map(r=>r[0]).join('、'),'',portrait({role,look:role==='doctor'?6:2}))
      }
      html+=info('前台、医生、护士、技师和研究员均单独付薪。可在员工名册培训或解聘。')+actions(action('staff','员工名册'))
      break
    case 'staff':
      title+=' · '+s.staff.length+' 人'
      for(const a of s.staff){
        const r=findRoom(a.job)
        html+=row(a.name+' · '+roleName(a.role),'精力 '+Math.ceil(a.energy)+'%','等级 '+a.level+' · '+(r?roomName(r):a.mode==='rest'?'休息中':'待命中'),'employee:'+a.id,portrait(a))
      }
      html+=actions(action('hire','招聘员工','ok'));break
    case 'employee':{
      const a=staff(id),r=findRoom(a.job)
      title=a.name+' · '+roleName(a.role);kind='staff'
      html=row('等级 '+a.level,'日薪 '+price(H.wage(a)),r?roomName(r):a.mode==='rest'?'休息中':'入口待命','',portrait(a))+
        row('精力',Math.ceil(a.energy)+'%','精力用尽后自动轮休，休息室能让精力恢复得更快。')+
        info('培训提高接诊或研究速度，日薪增加 ¥20。')+
        actions(action('staff','返回'),action('focus:'+id,'定位'),a.level<3?action('train:'+id,'培训 '+price(700*a.level),'ok'):'',action('dismiss:'+id,'解聘','warn'))
      if(school&&r)html+=Tutor.courseRow(r)
      break
    }
    case 'patients':
      title+=' · '+s.patients.length+' 人'
      html=info('头顶绿脸表示开心，黄脸表示一般，红脸表示烦躁。坐下、购物和听笑话都能改善心情。')
      for(const p of s.patients){
        const target=p.target==='out'?'出院':p.target==='desk'?'挂号':H.rooms[p.target][0]
        html+=row(p.name+' · '+H.diseases[p.d][0],Math.ceil(Math.max(p.patience,0))+'%',target+' · '+status(p)+' · 心情 '+Math.round(p.mood),'person:'+p.id,face(p)+portrait(p))
      }
      break
    case 'person':{
      const p=patient(id),d=H.diseases[p.d]
      title=p.name+'的病历';kind='patients'
      html=row(d[0],status(p),d[2],'',portrait(p))+row('指定科室',H.rooms[d[1]][0])+row('耐心',Math.ceil(Math.max(p.patience,0))+'%')
      html+=row('心情 '+Math.round(p.mood)+' / 100','累计消费 '+price(p.paid||0),[p.vendor?'已买饮料':'',p.snack?'已买零食':'',p.scanned?'已做'+H.rooms[p.scanned][0]+'检查':''].filter(Boolean).join(' · '),'',face(p))
      const joke=['医生说要少喝奶茶，我就把吸管换细了。','周一和周五只差四天，建议闭眼跳过。','有一条消息说它很孤独，因为一直没有人回。','充了两小时，精神了五分钟。','回车键说，它也想回家。','爆米花头最怕什么？电影院的黄油。','睡觉也算工时吗？算，按梦里的汇率。','你最近膨胀了？放心，我们按人头收费，不按直径。'][p.d]
      if(p.joked)html+=info('“'+joke+'”')
      if(p.mode==='seek')html+=info('找不到可以接诊的科室，请检查房间和排班。')
      html+=actions(action('patients','名单'),action('focus:'+p.id,'定位'),!p.joked&&p.mode!=='leave'?action('joke:'+p.id,'讲个冷笑话 · 耐心 +30','ok'):'')
      break
    }
    case 'prices':{
      title='收费项目';kind='finance'
      html=info('可按基准价的 70% 至 150% 定价。高价会降低心情，折扣可改善心情。声望加成只适用于医疗项目。')
      for(const k of Object.keys(H.fees)){
        const rate=H.rate(s,k),sale=s.sales[k]
        html+=row((H.rooms[k]||H.items[k])[0]+' · '+price(H.fee(s,k)),
          '<span class="rate">'+action('lower:'+k,'−')+' '+rate+'% '+action('raise:'+k,'+')+'</span>',
          '基准 '+price(H.fees[k])+' · '+(sale?.count||0)+' 笔 · 共 '+price(sale?.total||0))
      }
      html+=actions(action('finance','返回财务'));break
    }
    case 'lab':{
      title='科研中心'
      const labs=s.rooms.filter(r=>r.type==='lab')
      const rate=labs.reduce((n,r)=>n+H.researchRate(s,r),0)
      html=row('科研点 '+Math.floor(s.points),rate.toFixed(1)+' 点/秒','每名在岗研究员持续积累科研点，项目永久生效。','',icon('lab'))
      if(!labs.length)html+=actions(action('choose:lab','建造研究室 '+price(H.rooms.lab[1]),'ok'))
      else for(const r of labs)html+=row('研究室 · 等级 '+r.level,H.worker(s,r)?.name||'缺研究员','查看房间并升级 ›','thing:'+r.id)
      if(labs.some(r=>!H.worker(s,r)))html+=actions(action('hire','招聘研究员','ok'))
      for(const [k,[name,cost,desc]] of Object.entries(H.projects)){
        html+=row(name,s.discoveries[k]?'<b class="green">已应用</b>':action('research:'+k,'研发 · '+cost+' 点',s.points>=cost?'ok':''),desc)
      }
      break
    }
    case 'finance':{
      const today=s.ledger.filter(l=>Math.floor(l.t/H.day)===Math.floor(s.t/H.day))
      const sum=arr=>arr.reduce((n,l)=>n+l.n,0)
      const extra=Object.values(s.sales).reduce((n,l)=>n+l.bonus,0)
      const retail=(s.sales.vendor?.total||0)+(s.sales.snack?.total||0)
      html=(hq.branches.length?info('收支明细仅列'+H.locations[s.site].name+'。全院区共用资金，合计营业日薪 '+price(H.sites(hq).reduce((n,o)=>n+(o.open?H.payroll(o):0),0))+'。'):'')+
        actions(action('prices','调整收费项目','ok'),action('mail','巡查与奖金'))+
        row('声望 '+Math.floor(s.rep)+' · 收费 +'+H.reputationBonus(s).toFixed(1)+'%',price(extra),'右侧为累计声望增收。当前平均每 '+(H.arrivalDelay(s)+.55).toFixed(1)+' 秒来一名普通患者。')+
        row('饮料和零食累计收入',price(retail),school?'购物与诊疗费用在会诊通过后一起结算。':'每笔购买均在售货机前结算。')+
        row('可用资金',price(s.cash))+row('今日收入',price(sum(today.filter(l=>l.n>0))))+row('今日支出',price(-sum(today.filter(l=>l.n<0))))+
        row('员工日薪',price(H.payroll(s)))+
        info('每日结算工资。结算时负债超过 ¥5,000 或声望归零，医院将停业。近期收支如下。')
      for(const l of s.ledger.slice(0,18))html+=row(l.what,'<b class="'+(l.n<0?'red':'green')+'">'+(l.n>0?'+':'')+price(l.n)+'</b>',date(l.t))
      break
    }
    case 'goal':{
      title=['第一关 · 初来乍到','第二关 · 急诊高手','第三关 · 奇病克星','荣誉院长'][s.level]
      html=info(s.level===3?'你已经完成全部考核。鱼丸镇的怪病还在继续，自由经营没有时间限制。':'达成所有条件即可领取 ¥5,000 奖金，继续经营当前医院。')
      for(const [name,v,max] of H.progress(hq))html+=row(name,v+' / '+max,'<meter min="0" max="'+max+'" value="'+v+'"></meter>')
      if(s.level===0)html+=info('先放接待台，再建全科诊室和药房，招聘接待员、医生和护士。筹备期不计时，配齐后自动开业。')
      if(s.level===2)html+=info('七类治疗专科任选六种。影像和研究室不计入此目标。')
      html+=actions(done()?action('claim','领取奖金','ok'):action('build','去建造','ok'))
      break
    }
    case 'mail':{
      const e=s.event||s.offer
      if(e){
        html=row(e.title,s.event?e.done+'/'+e.n:'待答复',H.rooms[H.diseases[e.d][1]][0]+' · '+(s.event?'剩余 '+Math.ceil(e.end-s.t):'限时 100')+' 秒')
        html+=info('全员治愈可获 ¥3,200，声望 +4。超时声望 -3，拒绝无惩罚。')
        if(s.offer)html+=actions(action('decline','婉拒'),action('accept','接收患者','ok'))
      }
      if(s.inspector){
        const a=H.auditScore(s,s.inspector)
        html+=row('卫生局正在巡查',a.score+' 分','当前心情均值 '+a.morale+' · 在岗 '+a.staffed+'/'+a.total+' · 查看位置 ›','locateAudit')
      }
      if(s.lastAudit){
        const a=s.lastAudit
        html+=row('上次巡查 · '+a.rank+' '+a.score+' 分',price(a.bonus),'声望 '+(a.rep>0?'+':'')+a.rep+' · 平均心情 '+a.morale+' · 设施 '+a.comfort+'/4 · 治愈 '+a.treated+' · 提前离院 '+a.missed)
      }
      html+=info(school?'教学巡查仅影响声望。85 分起加 5，67 分起加 2，否则扣 4。':'巡查评估在岗率、心情、治疗结果和四类设施（长椅、饮料机、零食机、盆栽）。85 分奖励 ¥3,500，67 分奖励 ¥1,200，低于 67 分声望扣 4。')
      html+=actions(action('radio','试听院内广播','ok'))+info('院内消息')
      for(const l of s.log.slice(0,12))html+=row(l.msg,'',date(l.t))
      break
    }
    case 'settings':
      title=names.settings
      html=info('拖动地图或使用方向键移动，滚轮缩放。点击房间、物品和人物查看详情。空格暂停，数字 1、2、3 调速，R 旋转建造方向，Esc 取消。')+
        info('患者会依次挂号、问诊，再去专科治疗。排队过久会损失声望。点中溜出前台的锦鲤可使接诊速度翻倍 15 秒。打开管理窗口时自动暂停，关闭后恢复。')+
        info('在财务中调整收费，点信箱查看卫生局巡查报告或试听广播。在科研中心分配研究室积累的点数。')+
        info('每 10 秒自动保存在本浏览器。开始新游戏会替换当前进度。')+
        actions(action('labels',labels?'隐藏科室牌':'显示科室牌'),action('save','保存进度','ok'),action('reset','新游戏','warn'),action('close','继续'))
      html+=actions(action('lang',Locale.en?'切换到中文':'Switch to English'))
      if(!school&&(slot===legacySlot||load(legacySlot)))html+=actions(action('switchSlot',slot===legacySlot?'返回新版存档':'继续旧版存档'))
      break
    case 'reset':case 'over':
      kind='settings';title=type==='reset'?'重新开业？':'医院停业了'
      html=info('本次共治愈 '+H.total(hq,'cured')+' 人，'+H.total(hq,'lost')+' 人提前离院。新游戏会替换当前存档中的所有院区。')+actions(type==='reset'?action('close','取消'):'',action('restart','重新开始','warn'));break
    case 'thing':{
      const r=getThing(id)
      title=Locale.text(roomName(r))+H.roomNumber(s,r);kind=r.type;html=roomPanel(r);break
    }
    case 'sell':{
      let r=getThing(id)
      title='拆除'+roomName(r)+'？';kind='remove'
      html=info('将收回 '+price(H.refund(r))+'，相关员工转为待命。')+actions(action('close','取消'),action('confirmSell:'+id,'确认拆除','warn'));break
    }
    case 'dismiss':
      title='解聘'+staff(id).name+'？';kind='staff'
      html=info('岗位空缺时患者无法就诊，请及时补充人手。')+actions(action('close','取消'),action('fire:'+id,'确认解聘','warn'));break
  }
  modal(title,kind,html)
}
function status(p){if(p.died)return '已离世';if(p.mode==='consult')return '等待院长会诊';if(p.seat&&p.mode==='wait')return '坐着候诊';return {shop:'购物中',seek:'等待科室',walk:'前往科室',wait:'候诊中',enter:'叫号入内',treat:'接诊中',exit:'离开科室',leave:'正在离院'}[p.mode]}
function cancel(){
  tool=null;hover=null
  $('tool').hidden=true;document.body.classList.remove('placing')
  close()
}
function startTool(type){
  const room=!!H.rooms[type],remove=type==='remove'
  tool={menu:remove?'remove':room?'build':'items',type,dir:2,rev:false}
  close()
  $('tool').innerHTML=remove?'点击要拆除的房间或设施':(H.rooms[type]||H.items[type])[0]+' · '+price((H.rooms[type]||H.items[type])[1])+(type==='desk'?'':action('rotate',room?'转动门口 R':'旋转 R'))
  if(room&&type!=='desk'){
    $('tool').classList.add('roomTool')
    $('tool').innerHTML=roomName(tool)+' · '+price(H.rooms[type][1])+action('rotate','')+
      action('autoDoor',Locale.en?'Auto door':'自动朝向')+
      action('placeHere',Locale.en?'Place':'确认放置','ok')
  }else $('tool').classList.remove('roomTool')
  if(school&&Academy.expandable(game,type))$('tool').innerHTML+=action('plan:'+type,Locale.en?'Auto site':'自动选址','ok')
  $('tool').innerHTML+=action('cancel','取消')
  Locale.render(Locale.nodes($('tool')))
  $('tool').hidden=false;document.body.classList.add('placing')
  if(!remove)notify((H.rooms[type]||H.items[type]).at(-1))
  if(lastPoint)point(lastPoint)
  refreshTool()
}
function refreshTool(){
  if(!tool||!H.rooms[tool.type]||tool.type==='desk')return
  const button=$('tool').querySelector('[data-do=rotate]')
  const title=H.arrow(tool.b?.dir??tool.dir)+(Locale.en?' Rotate R':' 旋转 R')
  if(button.textContent!==title)button.textContent=title
  $('tool').querySelector('[data-do=autoDoor]').hidden=!tool.manual
  $('tool').querySelector('[data-do=placeHere]').hidden=!tool.pinned
}

function spend(n,why){
  if(game.cash<n){notify('资金不足');return false}
  H.pay(game,-n,why);return true
}
function act(value){
  if(school&&Tutor.act(value)){hud();return}
  let [key,arg]=value.split(':'),id=Number(arg),s=game
  if(key!=='sound')chime('click')
  switch(key){
    case 'lang':{
      speaker.pause();$('toast').hidden=true
      const menu=!$('shade').hidden
      Locale.set(!Locale.en)
      languageUI()
      const url=new URL(location.href)
      url.searchParams.set('lang',Locale.en?'en':'zh')
      try{history.replaceState(null,'',url)}catch{}
      if(school&&menu&&$('sheet').querySelector('.lesson'))Tutor.start()
      else if(menu)show('settings')
      else cancel()
      break
    }
    case 'visit':visit(id);save();break
    case 'passSite':H.closeListing(hq);show('sites');save();break
    case 'buySite':{
      const why=H.buySite(hq,id)
      if(why){notify(why);break}
      visit(id);save();chime('ok');notify(H.locations[id].name+'分院已落地！请放置接待台。')
      break
    }
    case 'close':close();break
    case 'speed':setSpeed(id);break
    case 'radio':broadcast(s.radioIndex%announcements.length);if(sound)s.radioIndex++;break
    case 'locateAudit':world.focus(s.inspector.x,s.inspector.y);cancel();break
    case 'lower':case 'raise':{
      const y=$('sheet').scrollTop
      H.adjustPrice(s,arg,key==='raise'?10:-10);show('prices');$('sheet').scrollTop=y;break
    }
    case 'research':
      if(H.research(s,arg)){show('lab');chime('ok');notify('研发完成 · '+H.projects[arg][0])}
      else notify('科研点不足，请让研究员继续工作')
      break
    case 'sound':sound=!sound;if(!sound)speaker.pause();$('sound').dataset.icon=sound?'sound':'mute';paintIcons($('options'));chime('ok');break
    case 'home':world.home();break
    case 'minus':case 'plus':world.magnify(key==='minus'?1/1.18:1.18);break
    case 'focus':{
      let a=getThing(id)||staff(id)||patient(id),d=H.rooms[a.type]&&a.type!=='desk'?2:0
      world.focus(a.x+d,a.y+d);cancel();break
    }
    case 'choose':startTool(arg);break
    case 'remove':tool?.menu==='remove'?cancel():startTool('remove');break
    case 'cancel':cancel();break
    case 'turnRoom':{
      const r=findRoom(id),why=H.rotateRoom(s,r)
      if(why)notify(why)
      else{
        world.map(s);world.focus(r.x+2,r.y+2);save();cancel();chime('build')
        notify(Locale.text(roomName(r))+' · '+H.arrow(r.dir))
      }
      break
    }
    case 'placeHere':
      if(tool?.pinned)placeBuilding()
      break
    case 'autoDoor':case 'rotate':
      if(tool&&tool.type!=='desk'){
        if(H.rooms[tool.type]){
          tool.manual=key==='rotate'
          if(tool.manual)tool.dir=H.turn(tool.b?.dir??tool.dir)
        }else tool.rev=!tool.rev
        if(lastPoint)point(lastPoint)
        refreshTool()
      }
      break
    case 'confirmSell':{
      const result=H.demolish(s,getThing(id))
      cancel()
      if(result)notify(result)
      else{world.map(s);save();notify('拆除完成，回收款已到账')}
      break
    }
    case 'expand':
      if(s.width<30&&spend(12000,'购买地皮')){
        s.width+=6;H.rebuild(s);world.map(s);world.focus(s.width-3,8);save()
        cancel();notify('东侧新增 108 格用地')
      }
      break
    case 'employ':{
      const result=H.hire(s,arg)
      if(!result){cancel();notify('已招聘'+roleName(arg)+' '+s.staff.at(-1).name);chime('ok')}
      else notify(result)
      break
    }
    case 'fire':{
      const why=H.dismiss(s,staff(id))
      if(why)notify(why)
      else show('staff')
      break
    }
    case 'upgrade':case 'train':{
      const room=key==='upgrade',a=room?findRoom(id):staff(id)
      if(a.level<3&&spend((room?1200:700)*a.level,room?'升级'+roomName(a):'培训'+a.name)){
        a.level++;save();show(room?'thing':'employee',id);chime('ok')
      }
      break
    }
    case 'joke':{
      const a=patient(id)
      if(!a.joked){a.patience=Math.min(100,a.patience+30);a.mood=Math.min(100,a.mood+25);a.joked=true}
      show('person',id);break
    }
    case 'accept':case 'decline':
      H.respond(s,key==='accept');close()
      notify(s.event?'救护车抵达，限时 100 秒':'患者已转给隔壁医院');break
    case 'claim':
      if(done()){s.level++;H.pay(s,5000,'过关奖励');chime('ok');show('goal');notify('奖金到账 +¥5,000')}
      break
    case 'save':notify(save()?'进度已保存在本机':'浏览器限制了本地存储，无法保存');break
    case 'switchSlot':
      save();slot=slot===legacySlot?currentSlot:legacySlot
      hq=load()||H.create();visit(hq.activeSite);setSpeed(1);break
    case 'restart':
      hq=fresh();visit(0);setSpeed(1);save();if(school){Tutor.start();break}notify('欢迎回到鱼丸镇！');break
    case 'labels':labels=!labels;close();break
    default:cancel();show(key,id)
  }
  hud()
}
document.addEventListener('click',e=>{
  const btn=e.target.closest('button[data-do]')
  if(btn)act(btn.dataset.do)
  else if(e.target===$('shade')&&!game.over)close()
})
function point({x,y}){
  lastPoint={x,y}
  if(!tool||tool.menu==='remove'){
    hover=world.hit(game,x,y)
    $('map').style.cursor=hover?'pointer':'grab'
    return
  }
  $('map').style.cursor='crosshair'
  const pos=tool.pinned||world.tile(x,y),room=tool.type!=='desk'&&H.rooms[tool.type]
  let b={...pos,type:tool.type,rev:tool.rev,dir:tool.dir}
  if(room){
    b.x=H.clamp(pos.x-2,0,game.width-5);b.y=H.clamp(pos.y-2,0,13)
  }
  tool.b=b;tool.why=H.check(game,b)
  if(room&&!tool.manual&&tool.why==='门口或通道受阻'){
    for(const dir of [2,3,0,1]){
      if(!H.check(game,{...b,dir})){b.dir=dir;tool.why='';break}
    }
  }
  refreshTool()
  if(pos.x<0||pos.x>=game.width||pos.y<0||pos.y>=18)tool.why='请选择院内空地'
}
function placeBuilding(){
  if(!tool?.b)return
  const why=tool.why||H.build(game,tool.b)
  if(why){notify(why);chime('fail');return}
  const room=H.rooms[tool.type],r=(room?game.rooms:game.items).at(-1)
  world.map(game,r.id)
  cancel();save();chime('build')
  if(school&&room&&Academy.expandable(game,r.type)&&!H.worker(game,r)){show('thing',r.id);return}
  if(room&&room[2]&&!H.worker(game,r))notify(room[0]+'已建好，请招聘一名'+roleName(room[2]))
  else notify('已建好'+roomName(r))
}
function selectAt(x,y,touch=false){
  if(tool&&H.rooms[tool.type]&&tool.type!=='desk')tool.pinned=touch?world.tile(x,y):null
  point({x,y})
  if(!tool&&game.fish&&hover===game.fish){
    H.catchFish(game);chime('ok');notify('摸鱼时间！全员精力 +30，15 秒内接诊速度翻倍');return
  }
  if(tool&&tool.menu!=='remove'){
    if(touch&&H.rooms[tool.type]&&tool.type!=='desk'){
      $('toast').hidden=true
      refreshTool()
      return
    }
    placeBuilding()
    return
  }
  let a=hover
  if(tool){
    const p=world.tile(x,y)
    if(!a?.type)a=game.rooms.find(r=>r.type==='desk'?Math.abs(r.x-p.x)<=1&&p.y===r.y:H.inside(p,r))
    if(!a?.type){notify('请选择可拆除的房间或设施');return}
    show('sell',a.id)
  }else if(a===game.inspector&&a)show('mail')
  else if(a){chime('click');show(a.role?'employee':a.type?'thing':'person',a.id)}
}
const mapEl=$('map')
// Map taps are handled on pointerup. Do not click through into a newly opened panel.
mapEl.addEventListener('touchstart',e=>e.preventDefault(),{passive:false})
mapEl.oncontextmenu=e=>{e.preventDefault();cancel()}
mapEl.onpointerdown=e=>{
  if(e.button!==0)return
  drag={x:e.clientX,y:e.clientY,moved:false}
  mapEl.setPointerCapture(e.pointerId)
}
mapEl.onpointermove=e=>{
  const x=e.clientX,y=e.clientY
  if(drag){
    const dx=x-drag.x,dy=y-drag.y
    if(drag.moved||Math.hypot(dx,dy)>4){
      world.pan(dx,dy);drag={x,y,moved:true};mapEl.style.cursor='grabbing'
    }
  }else point({x,y})
}
mapEl.onpointerup=e=>{
  if(drag&&!drag.moved)selectAt(e.clientX,e.clientY,e.pointerType==='touch')
  drag=null
}
mapEl.onpointercancel=()=>drag=null
mapEl.onpointerleave=()=>{hover=null;if(tool&&!H.rooms[tool.type])tool.b=null}
mapEl.onwheel=e=>{e.preventDefault();world.magnify(Math.exp(-H.clamp(e.deltaY,-130,130)*.002),e.clientX,e.clientY);point({x:e.clientX,y:e.clientY})}
window.onkeydown=e=>{
  if(e.key==='Escape'){if(paused&&!game.over)close();else cancel();return}
  if(paused&&e.code==='KeyR'&&!e.metaKey&&!e.ctrlKey&&$('sheet').querySelector('[data-do="turnPlan"]')){act('turnPlan');return}
  if(paused||e.metaKey||e.ctrlKey||e.altKey)return
  if(e.code==='Space'){e.preventDefault();if(!e.repeat)setSpeed(speed?0:lastSpeed)}
  if('123'.includes(e.key))setSpeed([1,2,4][+e.key-1])
  if(e.code==='KeyR')act('rotate')
  if(e.key.startsWith('Arrow')){
    e.preventDefault()
    world.pan(({ArrowLeft:40,ArrowRight:-40})[e.key]||0,({ArrowUp:40,ArrowDown:-40})[e.key]||0)
  }
}
window.onresize=world.resize
window.addEventListener('pagehide',save)
document.onvisibilitychange=()=>{if(document.hidden){speaker.pause();save()}last=performance.now()}
function frame(now){
  const dt=Math.min(.1,Math.max(0,(now-last)/1000));last=now
  if(!paused&&speed&&!document.hidden){
    accumulator+=dt*speed
    const before=game.cured,offer=game.offer,land=hq.listing
    while(accumulator>=.05){H.tick(hq,.05);accumulator-=.05}
    if(!land&&hq.listing){
      const site=H.locations[hq.listing.id]
      notify('分院选址 · '+site.name+'地块挂牌 '+price(site.cost))
      chime('call')
    }
    if(game.open&&game.t>=game.nextRadio&&interacted&&sound&&speaker.paused){
      broadcast(game.radioIndex++%announcements.length)
      game.nextRadio=game.t+55
    }
    for(const p of game.patients)if(p.mode==='treat'&&p.target==='bubble'){
      const frame=Math.floor((1-p.time/p.total)*20)
      if(frame>=6&&!p.popped){p.popped=true;chime('pop')}
      if(frame>=10&&!p.pumped){p.pumped=true;chime('pump')}
    }
    if(game.offer&&!offer&&interacted)chime('call')
    if(game.cured>before&&audio)chime('ok')
    if(now-saved>10000){save();saved=now}
  }
  if(tool?.b&&lastPoint&&!drag)point(lastPoint)
  hud()
  world.draw(game,hover,tool?.menu==='remove'?null:tool,labels)
  requestAnimationFrame(frame)
}
setSpeed(1);hud();requestAnimationFrame(frame)

if(school)Tutor.start()
