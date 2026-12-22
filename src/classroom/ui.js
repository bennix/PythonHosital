'use strict'
const Tutor=(()=>{
  const A=Academy,C=Curriculum
  const t=s=>C.text(s,Locale.en)
  const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
  const b=(k,s,cls='')=>action(k,t(s),cls)
  const site=n=>H.sites(hq)[n], zone=c=>Math.floor((c.week-2)/3)
  const stamp=s=>s.study.done.length+' / '+A.list(s).length
  const empty=s=>!(s.open||s.staff.length||s.rooms.length||s.items.length)
  const desk=(title,icon,html,cls='')=>{
    modal(title,icon,'<div class="lesson '+cls+'">'+html+'</div>')
    $('sheet').querySelector('header button').ariaLabel=t('关闭~Close')
  }
  const label=s=>t(A.titles[s.site])
  const clinicName=r=>Locale.text(H.rooms[r.type][0])+H.roomNumber(game,r)
  function destination(p){
    const r=H.byId(game,p.clinic)
    return r?clinicName(r):Locale.text(H.rooms[H.diseases[p.d][1]][0])
  }
  const progress=s=>'<div class="progress"><div style="width:'+s.study.done.length*100/A.list(s).length+'%"></div></div>'
  const art=[]
  let current,clock
  const checks=[
    '换一组量级不同的读数，逐步写出值和类型。~Try readings of different magnitudes. Track type and value at each step.',
    '写一条能推翻你当前判断的反例，再核对实际行为。~Try to disprove your hypothesis with a counterexample.',
    '在可能抛错的操作前暂停，分别走一遍正常和异常路径。~Pause before the risky operation. Trace both normal and exceptional paths.',
    '列出每轮进入条件、当轮动作和离开条件。~Trace the entry condition, action and exit for each iteration.',
    '用空表、单元素和重复元素检查你的判断。~Check an empty sequence, a singleton and repeated elements.',
    '用同一个键登记两次，再比较第二次前后的状态。~Register the same key twice. Compare before and after the second entry.',
    '把模块的输入范围、输出类型和边界值写在旁边。~Note module inputs, output types and boundary cases.',
    '模拟一次调用，写下形参绑定、局部变化及调用方收到的结果。~Trace parameter binding, local changes and what reaches the caller.',
    '只跟踪一个模块接口，分别记下它的输入、副作用和返回值。~Isolate one interface. Track inputs, side effects and return values.',
    '把文件内容、解析后的对象和坏行分开检查。~Inspect raw text, parsed objects and malformed rows separately.',
    '先画一个三行小表，预测每一步的行数、列名和数据类型。~Use a three-row table. Predict row counts, columns and types after each operation.',
    '分别试成功、缺字段、失败和空响应，检查每一步的先后顺序。~Try success, missing fields, errors and empty results. Check operation order.'
  ]
  const activeStaff=(s,type)=>s.rooms.some(r=>r.type===type&&(H.worker(s,r)||s.staff.some(a=>a.role===H.rooms[type][2]&&a.mode==='rest')))
  function needsHelp(s){
    if(A.pending(s))return false
    if(!activeStaff(s,'desk')||!activeStaff(s,'gp'))return true
    return !C.campus(s.site).some(w=>activeStaff(s,A.unit(w))&&(A.passed(s)||w.cases.some(c=>!s.study.done.includes(c.id))))
  }
  const addRoom=k=>b('plan:'+k,'扩建~Expand')
  const landButton=k=>game.width<A.maxWidth?
    b('land:'+k,t('购买东侧地皮~Buy east wing')+' · '+price(A.landCost)):'<small>'+t('用地已达上限~Maximum site size')+'</small>'
  function buildHeader(){
    return '<div class="buildHead"><b>'+game.width+' × 18</b>'+landButton('')+b('extensions','扩建诊室~Expand clinics','ok')+'</div>'
  }
  function extensions(){
    const s=game
    let html=info(t('选科室，预览可用地块。新专科配齐员工后，会有携带该周病例的新病人来报到。~Choose a unit to preview a site. Staff the new room to receive patients with cases from its week.'))
    for(const k of ['gp',...C.campus(s.site).map(A.unit),'ct','mri']){
      const w=A.course(s,k),[title,cost]=H.rooms[k]
      const count=s.rooms.filter(r=>r.type===k).length
      const note=w?'W'+w.number+' · '+t(w.title):k==='gp'?t('分流初诊，提供验证思路~Intake and checks'):t('分流影像检查~Imaging referrals')
      html+='<div class="post">'+icon(k)+'<div><b>'+Locale.text(title)+' × '+count+'</b><small>'+note+'</small></div>'+
        b('plan:'+k,t(count?'扩建 ~Expand ':'建造 ~Build ')+price(cost),'ok')+'</div>'
    }
    desk(t('扩建诊室~Expand clinics')+' · '+price(s.cash),'build',html+actions(b('build','返回建造~Build'),landButton('')),'team')
  }
  function floorPlan(plot){
    const w=game.width
    const rect=(x,y,width,height,color)=>'<rect x="'+x+'" y="'+y+'" width="'+width+'" height="'+height+'" fill="'+color+'"/>'
    let svg='<svg viewBox="0 0 '+w+' 18" role="img" aria-label="'+t('选址预览~Floor plan')+'">'+
      '<defs><pattern id="tile" width="1" height="1" patternUnits="userSpaceOnUse"><path d="M 0 1 V 0 H 1" fill="none" stroke="#c7cba9" stroke-width=".08"/></pattern></defs>'+
      rect(0,0,w,18,'#fef5d9')+rect(0,0,w,18,'url(#tile)')+rect(8,17.5,2,.5,'#203347')
    for(const r of [...game.items,...game.rooms,plot]){
      const {x,y,w,h}=H.footprint(r),focus=r===plot
      svg+=rect(x+.05,y+.05,w-.1,h-.1,focus?'#147764':H.items[r.type]?'#bd9361':'#71899b')
      if(focus)svg+=rect(x+1,y+2,3,1,'white')+rect(x+2,y+1,1,3,'white')
      if(H.rooms[r.type]&&r.type!=='desk'){
        const door=H.door(r,2)
        svg+=rect(door.x,door.y,1,1,focus?'#ffcd44':'#adc3ce')
      }
    }
    return svg+'</svg>'
  }
  let proposal
  function plan(k,rotated){
    if(hq.over||!A.expandable(game,k))return
    cancel()
    const plot=rotated||A.plan(game,k),w=A.course(game,k)
    proposal={site:game,plot}
    const [name,cost,role]=H.rooms[k],[profession,hire,wage]=H.roles[role]
    const count=game.rooms.filter(r=>r.type===k).length
    const title=t(count?'扩建诊室~Expand clinic':'新建诊室~New clinic')+' · '+Locale.text(name)+' #'+(count+1)
    if(!plot){
      const reason=game.width<A.maxWidth?'暂时没有连通走廊的 5 × 5 空地。可等行人离开、挪走设施，或购买东侧地皮。~No clear 5 × 5 site with corridor access. Wait for walkers, remove fixtures or buy the east wing.':
        '用地已达上限。请等行人离开或清出 5 × 5 空地，门口留出通道。~Maximum site size. Wait for walkers or clear 5 × 5 tiles and a path to the door.'
      return desk(title,'build',info(t(reason))+actions(b('build','返回~Back'),b('choose:'+k,'手动选址~Place manually'),landButton(k)))
    }
    let note=k==='gp'?'增派全科医生，可同时接待更多新病人，并为他们提供验证思路。~Another GP increases arrivals and offers check strategies.':
      '有影像检查需求的病人会分流到新诊室，再去专科会诊。~Patients visit this scanner before their specialist consultation.'
    if(w){
      const left=w.cases.filter(c=>!game.study.done.includes(c.id)&&!game.patients.some(p=>p.card===c.id)).length
      note=left?'到岗后优先接收本科新病人。同科分室共用课程进度，在院病例不重题。~The new room gets priority for its week. Rooms share progress. Each active case is unique.':
        A.passed(game)?'本院已通关，继续接收复习病例。~This hospital is clear. New patients bring review cases.':
        '本周病例均已通过或已派出。复诊或全院通关后才有空余病例。~All cases this week are passed or assigned. Wait for retries or clear the hospital for review.'
    }
    const invalid=H.check({...game,blocks:game.blocks,cash:Infinity},plot)
    const total=cost+hire
    let html='<div class="blueprint"><figure>'+floorPlan(plot)+'<figcaption>'+t('绿色为新诊室，黄色为门口~Green room · yellow door')+'</figcaption>'+
      b('turnPlan',H.arrow(plot.dir)+t(' 旋转科室 R~ Rotate room R'))+'</figure><div>'+
      '<b>'+(w?'W'+w.number+' · '+t(w.title):Locale.text(name))+'</b>'+info(t(note))+
      row(t('建造~Build')+' · 5 × 5',price(cost))+
      row(t('招聘~Hire')+' · '+Locale.text(profession),price(hire),t('日薪 ~Daily ')+price(wage))+
      row(t('可用资金~Cash'),price(game.cash))+'</div></div>'
    if(invalid)html+=info('<b class="red">'+Locale.text(invalid)+' · '+t('请旋转门口或手动选址~Rotate the door or place manually')+'</b>')
    if(game.cash<total)html+=info(t('建造并招聘还差 ~Build and hire needs another ')+price(total-game.cash))
    html+=actions(b('choose:'+k,'手动选址~Place manually'),!invalid&&game.cash>=cost?b('construct:room',t('仅建房 ~Build only ')+price(cost)):'',
      !invalid&&game.cash>=total?b('construct:team',t('建造并招聘 ~Build & hire ')+price(total),'ok'):'')
    desk(title,'build',html,'plan')
  }
  function construct(hire){
    if(proposal?.site!==game||!proposal.plot)return
    const why=A.extend(game,proposal.plot,hire)
    if(why)return notify(why)
    proposal=null
    const r=game.rooms.at(-1)
    cancel();world.map(game,r.id);world.focus(r.x+2,r.y+2);save();chime('build')
    if(!H.worker(game,r))return show('thing',r.id)
    const pending=A.pending(game)
    notify(clinicName(r)+' · '+t(pending?'请先完成当前会诊，分诊将继续~Finish the current case to resume intake':
      '已配岗，开诊后自动分流~Staff assigned. Referrals start when open.'))
  }
  function land(k){
    if(game.width>=A.maxWidth)return
    const title=t('购买东侧地皮~Buy east wing')
    let html=info(t('增加 6 × 18 格用地。建造和招聘单独计费。~Adds 6 × 18 tiles. Rooms and staff cost extra.'))+
      row(t('扩建后~New size'),(game.width+6)+' × 18')+row(t('购地款~Price'),price(A.landCost))+
      row(t('购地后余额~Balance after purchase'),price(game.cash-A.landCost))
    html+=actions(b(k?'plan:'+k:'build','返回~Back'),game.cash>=A.landCost?b('east:'+k,'确认购地~Buy land','ok'):t('资金不足~Insufficient funds'))
    desk(title,'sites',html)
  }
  function team(){
    const s=game
    let html='<div class="brief"><div><b>'+t('谁接诊，谁提示~Your team gives hints')+'</b><br>'+
      t('前台登记，全科医生提供验证思路，专科员工针对病例提示。建好专科并招聘到岗，才能接到该周病例。~Reception registers patients. GPs suggest checks and specialists give case hints. Build and staff a unit to receive its week’s cases.')+'</div></div>'
    const keys=['desk','gp',...C.campus(s.site).map(A.unit),...new Set(s.rooms.filter(r=>['ct','mri','lab'].includes(r.type)).map(r=>r.type))]
    for(const k of keys){
      const w=A.course(s,k),role=H.rooms[k][2],job=H.roles[role]
      const rooms=s.rooms.filter(r=>r.type===k)
      const topic=w?'W'+w.number+' · '+t(w.title):k==='desk'?t('挂号与分诊~Intake'):k==='gp'?t('全科验证提示~Validation hints'):k==='lab'?t('研发与升级~Research'):t('影像检查~Imaging')
      const passed=w?w.cases.filter(c=>s.study.done.includes(c.id)).length+'/'+w.cases.length:''
      for(const r of rooms.length?rooms:[null]){
        const a=r&&H.worker(s,r)
        const control=!r?b('choose:'+k,t('建造 ~Build ')+price(H.rooms[k][1])):a?b('employee:'+a.id,t('管理~Manage')):b('recruit:'+r.id,t('招聘 ~Hire ')+price(job[1]),'ok')
        const name=a?Locale.text(a.name)+' · ':''
        html+='<div class="post">'+(a?portrait(a):icon(k==='desk'?'hire':r?'staff':'build'))+'<div>'+
          '<b>'+(r?clinicName(r):Locale.text(H.rooms[k][0]))+' · '+name+Locale.text(job[0])+'</b>'+
          '<small>'+topic+' '+passed+'</small><small>'+
          (a?t('已协诊 ~Assists ')+(a.solved||0)+' · ':'')+t('日薪 ~Daily ')+price(a?H.wage(a):job[2])+'</small></div>'+
          '<span class="postActions">'+(r===rooms[0]&&A.expandable(s,k)?addRoom(k):'')+control+'</span></div>'
      }
    }
    html+=actions(b('staff','员工名册~Staff'),b('reserve','招聘替班~Hire backup'),b('goal','病例簿~Cases'),!needsHelp(s)?b('consult','接会诊~Consult','ok'):b('close','回医院~Hospital','ok'))
    desk(t('科室招聘~Department hiring')+' · '+price(s.cash),'hire',html,'team')
  }
  const film='<canvas id="wardFilm" width="128" height="68" aria-hidden="true"></canvas>'
  function condition(p){
    if(p.died)return t('抢救失败~Deceased')
    if(p.approved)return t('已治愈~Cured')
    if(p.failed)return t('未治愈 · 已免单~No cure · bill waived')
    const mood=p.mood<35?'烦躁~Upset':p.mood<66?'一般~Okay':'开心~Happy'
    return t('心情 ~Mood ')+Math.round(p.mood)+' · '+t(mood)
  }
  function risk(s,p){
    if(p.approved||p.failed)return ''
    return H.critical(s,p)?'<strong class="red">'+t('危重 · 失诊将死亡，赔偿 ~Critical · failure means death and costs ')+price(H.indemnity)+'</strong>':t('普通 · 失诊免单~Standard · no fee on failure')
  }
  function patients(){
    let html=info(t('病人进门时自带病例。点击看病历，进入专科后可正式治疗。综合编程或心情低于 30 属于危重病例。~Every arrival carries a case. Open a chart to preview it. Treat in the specialist unit. Programming cases or mood below 30 are critical.'))
    for(const p of game.patients){
      const c=C.find(p.card)
      if(!c)continue
      html+='<button class="post patientRow" data-do="person:'+p.id+'">'+portrait(p)+'<div><b>'+Locale.text(p.name)+' · '+t(c.name)+'</b><small>W'+c.week+' · '+destination(p)+' · '+Locale.text(status(p))+'</small><small>'+condition(p)+'</small></div>'+
        (p.died?'':face(p))+'<b>'+(!p.approved&&!p.failed&&H.critical(game,p)?t('危重~Critical'):'')+' ›</b></button>'
    }
    html+=actions(b('close','回医院~Hospital'),A.pending(game)?b('consult','接会诊~Consult','ok'):'')
    desk(t('在院病历~Patient charts')+' · '+game.patients.length,'patients',html)
  }
  function chart(p){
    if(!p)return
    if(p===A.pending(game))return consult()
    const c=C.find(p.card)
    const clinic=destination(p)
    let html='<div class="caseInfo">'+film+'<div><b>'+Locale.text(p.name)+' · W'+c.week+' · '+clinic+'</b><small>'+condition(p)+' · '+Locale.text(status(p))+'</small><small>'+risk(game,p)+'</small></div></div>'
    html+=info('<b>'+t(A.kinds[c.kind])+'</b> · '+esc(t(c.task)))
    if(c.source)html+='<pre>'+esc(c.source)+'</pre>'
    if(!p.failed&&!p.approved)html+=info(t('等病人抵达专科，值班员工会请你会诊。~Your specialist will call when the patient arrives.'))
    if(p.joked)html+=info(t('“我的程序没死循环。它只是在坚持晨跑。”~“My code is just really committed to its morning run.”'))
    html+=actions(b('patients','病历簿~Patients'),b('focus:'+p.id,'定位~Locate'),!p.joked&&!p.failed&&!p.approved&&p.mode!=='leave'?b('joke:'+p.id,'讲笑话 · 心情 +25~Joke · mood +25','ok'):'',b('close','回医院~Hospital'))
    desk(t(c.name),'patients',html,'chart')
    WardShow.play(p,c,p.died?'ghost':p.failed?'sad':p.approved?'happy':null)
  }

  function caseTeam(c,s,p){
    const atPost=type=>s.staff.find(a=>a.mode==='work'&&H.byId(s,a.job)?.type===type)
    const primary=p?A.lead(s,p):atPost(A.unit(C.weeks[c.week-2]))
    const gp=p?s.staff.find(a=>a.id===p.gpRef):atPost('gp')
    const name=a=>Locale.text(a.name)+' · '+Locale.text(H.roles[a.role][0])
    const coach=(a,k,caption,note)=>'<details class="coach"><summary>'+(a?portrait(a):icon('lab'))+'<span>'+caption+'</span><b>'+k+'</b></summary><div>'+esc(t(note))+'</div></details>'
    const lead=primary?name(primary):t('教学值班室~Practice tutor')
    const strategy=c.id>=1210&&c.id<=1212?'先不看图表的样式，逐一核对数据、图形种类和显示环境。~Separate the data, chart type and rendering environment before adjusting styling.':checks[c.week-2]
    return '<div class="guides">'+coach(primary,t('解题提示~Hint'),lead,StaffHints[c.id])+
      (gp?coach(gp,t('验证思路~Check strategy'),name(gp),strategy):'')+'</div>'
  }
  function courseRow(r){
    const w=A.course(game,r.type)
    if(!A.expandable(game,r.type))return ''
    const expand=actions(b('plan:'+r.type,'扩建诊室~Expand clinic','ok'))
    if(!w)return expand
    const p=A.pending(game),a=H.worker(game,r)
    const count=w.cases.filter(c=>game.study.done.includes(c.id)).length
    const heading='W'+w.number+' · '+t(w.title)
    const arrivals=game.patients.filter(o=>o.clinic===r.id&&o.room!==r.id&&o.target!=='out'&&o.mode!=='leave')
    return row(heading,count+' / '+w.cases.length,a?Locale.text(a.name)+' · '+t('提供解题提示~Case hints'):t('招聘后接诊~Hire to open'),'week:'+w.number)+
      actions(b('plan:'+r.type,'扩建诊室~Expand clinic','ok'),p?.room===r.id?b('consult','接会诊~Consult','ok'):'')+
      arrivals.map(o=>row(Locale.text(o.name),t('已分诊 ›~Referred ›'),t(C.find(o.card).name),'person:'+o.id)).join('')
  }
  function captions(){
    document.querySelector('#dock [data-do="goal"]').childNodes[1].textContent=t('课程~Course')
    $('sites').title=t('院区与课程~Hospitals and course')
  }

  function map(){
    const total=H.sites(hq).reduce((a,s)=>a+s.study.done.length,0)
    let html='<div class="brief"><div><b>'+t('院长，请接诊！~Director, you are on call!')+'</b><br>'+
      t('每院三周，全部病例通过后解锁下一院。失败免单、声望 −3，危重失诊另赔 ¥800。~Clear three weeks per hospital to unlock the next. Failed cases earn nothing and cost 3 reputation. Critical losses also cost ¥800.')+
      '</div><strong>'+total+' / '+C.cases.length+'</strong></div><div class="campuses">'
    for(const s of H.sites(hq)){
      const n=s.site,ws=C.campus(n),ready=A.unlocked(hq,n),done=A.passed(s)
      art[n]??=Art.postcard(n).toDataURL()
      html+='<section class="campus '+(ready?'ready':'locked')+'"><div class="sky"><img alt="" src="'+art[n]+'"><span>0'+(n+1)+'　W'+ws[0].number+'–'+ws[2].number+'</span></div>'+
        '<div class="campusBody"><div class="pair"><b>'+label(s)+'</b><small>'+stamp(s)+'</small></div>'+progress(s)+
        '<div class="syllabus">'+ws.map(w=>t(w.title)).join(' · ')+'</div>'+
        '<div class="controls">'+b('outline:'+n,'病例簿~Cases')+(ready?b('campus:'+n,done?'已通关 ✓~Cleared ✓':empty(s)?'进入空院~Enter site':'继续经营~Resume','ok'):'<small>'+t('待前院通关~Locked')+'</small>')+'</div></div></section>'
    }
    const programming=C.campus(game.site)[0].cases.find(c=>c.kind==='code')
    html+='</div>'+actions(b('lang','English~中文'),b('practice:'+programming.id,'编程练习~Coding practice'),empty(game)?b('shell',t('建院后亲自招聘~Build & hire manually')+' · '+price(A.cost(game,false))):b('hire','科室招聘~Hiring'),empty(game)?b('equip',t('一键开诊~Open clinic')+' · '+price(A.cost(game)),'ok'):b('consult','接会诊~Consult','ok'))
    desk(t('摸鱼医院 · Python 会诊版~Moyu Hospital · Python rounds'),'sites',html,'atlas')
  }
  const batch=c=>c.week*10+Math.floor(C.weeks[c.week-2].cases.indexOf(c)*4/C.weeks[c.week-2].cases.length)
  function outline(n,week,page){
    const s=site(n)
    if(!s)return
    const ws=C.campus(n),w=ws.find(w=>w.number===week)||ws.find(w=>w.cases.some(c=>!s.study.done.includes(c.id)))||ws[0]
    const live=A.unlocked(hq,n)&&!hq.over,miss=s.study.missed
    let html='<div class="weekTabs">'+ws.map(x=>b('week:'+x.number,'W'+x.number+' · '+x.cases.filter(c=>s.study.done.includes(c.id)).length+'/'+x.cases.length,x===w?'ok':'')).join('')+'</div>'
    html+='<div class="pair"><b>'+t(w.title)+'</b><small>'+Locale.text(H.rooms[H.diseases[w.disease][1]][0])+'</small></div>'
    if(live&&s===game){
      const r=s.rooms.find(r=>r.type===A.unit(w)&&H.worker(s,r))
      html+='<div class="weekLead">'+(r?Locale.text(H.worker(s,r).name)+' · '+t('负责本周提示~Week mentor'):t('本周尚未配备在岗导师~No mentor on duty'))+b('hire','科室招聘~Hiring')+'</div>'
    }
    html+=info(t('点病例可自由练习，练习不收钱、不扣声望、不计通关。正式会诊需在院内接单。~Select any case to practise. Practice has no fees, penalties or credit. Take live cases in your hospital.'))
    const size=w.cases.length/4
    const first=w.cases.findIndex(c=>!s.study.done.includes(c.id))
    const selected=page??Math.max(0,Math.floor(first/size))
    html+='<div class="caseGroups">'+[0,1,2,3].map(k=>{
      const group=w.cases.slice(k*size,(k+1)*size)
      const count=group.filter(c=>s.study.done.includes(c.id)).length
      const retry=group.some(c=>miss.includes(c.id))
      return b('batch:'+(w.number*10+k),t('第 ~Set ')+(k+1)+t(' 组~ ')+(retry?' •':'')+' · '+count+'/'+size,k===selected?'ok':'')
    }).join('')+'</div>'
    for(const c of w.cases.slice(selected*size,(selected+1)*size)){
      const done=s.study.done.includes(c.id),retry=miss.includes(c.id)
      html+='<div class="record"><button class="entry" data-do="practice:'+c.id+'"><span>'+t(A.kinds[c.kind])+'</span><div><b>'+t(c.name)+'</b><small>'+(c.kind==='fill'&&!done?t('观察程序并填写缺项或结果~Complete the code or trace the output'):t(c.topic))+'</small></div></button>'+
        (done?'<b class="green">'+t('通过 ✓~Passed ✓')+'</b>':retry?b('retry:'+c.id,'复诊~Retry','warn'):b('practice:'+c.id,'练习~Practice'))+'</div>'
    }
    html+=actions(b('sites','四院地图~Map'),live?b('campus:'+n,'回到院区~To hospital'):'',live&&n===game.site?b('consult','正式会诊~Live case','ok'):'')
    desk(label(s)+' · '+stamp(s),'goal',html,'rounds')
  }
  function hud(){
    const p=A.pending(game),bare=empty(game)
    setText('level','Python · '+stamp(game))
    const a=$('listing')
    a.hidden=!!tool||!!hq.over
    const key=bare?'equip':needsHelp(game)?'hire':'consult'
    if(a.dataset.do!==key)a.dataset.do=key
    setText('listing',p?t('接会诊~Consult')+' · '+destination(p)+' ›':bare?t('一键开诊~Open clinic')+' · '+price(A.cost(game)):key==='hire'?t('科室招聘 ›~Hire staff ›'):t('快进到会诊 ›~Next case ›'))
    a.classList.toggle('calling',!!p)
    document.querySelector('#dock [data-do="goal"] em').hidden=!game.study.missed.length
  }
  function consult(){
    if(hq.over)return show('over')
    if(empty(game))return map()
    if(H.setup(game)||needsHelp(game))return team()
    cancel()
    if(!A.fastForward(hq)){
      if(hq.over)return show('over')
      return notify(t('暂未接到会诊，请检查员工与诊室~No case yet. Check rooms and staffing.'))
    }
    game.notice=''
    const c=A.request(game),p=A.pending(game)
    if(!c)return team()
    openCase(c,p)
  }
  function shuffled(options){
    const a=options.map((_,i)=>i)
    for(let i=a.length-1;i>0;i--){
      const j=Math.floor(Math.random()*(i+1))
      ;[a[i],a[j]]=[a[j],a[i]]
    }
    return a
  }
  const countLines=c=>A.changed(c,[...document.querySelectorAll('.repair input')].map(x=>x.value).join('\n'))
  function openCase(c,p,person=p||{}){
    const live=!!p,s=site(zone(c))
    current={c,p,s,person}
    if(c.timed)person.deadline??=Date.now()+1200000
    const draft=person.draft??(live&&c.tests?s.study.drafts?.[c.id]:undefined)??(c.tests?c.source:'')
    let html='<div class="caseInfo">'+(live?film:icon('lab'))+'<div><b>'+
      (live?destination(p)+' · '+Locale.text(p.name):t('自由练习 · 不计通关~Practice · no credit'))+
      '</b><small>W'+c.week+' / '+t(A.kinds[c.kind])+' · '+t(C.weeks[c.week-2].title)+'</small>'+(live?'<small class="emotion">'+face(p)+condition(p)+'</small><small>'+risk(s,p)+'</small>':'')+'</div>'+
      (c.timed?'<strong id="countdown"></strong>':live?'<strong>+'+price(A.amount(s,p))+'</strong>':'')+'</div>'
    html+='<p class="task">'+esc(t(c.task))+'</p>'
    html+=caseTeam(c,s,p)
    if(!c.tests&&c.source)html+='<pre>'+esc(c.source)+'</pre>'
    if(c.kind==='choice'){
      person.order??=shuffled(c.options)
      html+='<div class="choices">'+person.order.map((j,i)=>'<label><input type="radio" name="rx" value="'+i+'" '+(draft===String(i)?'checked':'')+'><span>'+String.fromCharCode(65+i)+'</span>'+esc(t(c.options[j]))+'</label>').join('')+'</div>'
    }else if(c.kind==='fill'){
      html+='<input id="answer" maxlength="200" autocomplete="off" autocorrect="off" spellcheck="false" aria-label="'+t('填空~Answer')+'" placeholder="'+t('输入答案~Enter your answer')+'">'
    }else if(c.kind==='fix'){
      html+='<div class="repairTitle"><span>'+t('只有两行有错。保留缩进，直接改这两行。~Only two lines are wrong. Edit both in place and keep indentation.')+'</span><b id="changes"></b></div>'+
        '<div class="repair">'+c.source.split('\n').map((_,i)=>'<label><span>'+(i+1)+'</span><input maxlength="600" spellcheck="false" autocomplete="off" autocapitalize="off" aria-label="'+t('第 ~Line ')+(i+1)+t(' 行~ ')+'"></label>').join('')+'</div>'
    }else{
      html+='<textarea aria-label="Python" id="code" maxlength="12000" spellcheck="false" autocapitalize="off" rows="'+Math.min(13,Math.max(8,c.source.split('\n').length+2))+'"></textarea>'
    }
    if(c.tests){
      const [args,want,fn='cure']=c.tests[0]
      html+='<small class="example">MicroPython · '+esc(fn+'('+args+') → '+want)+'</small>'
    }
    if(c.tests){
      html+='<details class="stdin"'+(PythonLab.interactive?'':' open')+'><summary>'+
        t('输入数据 · input()~Input data · input()')+'</summary><label>'+
        t(PythonLab.interactive?'运行时逐条输入，或先在这里粘贴，每行一个值。~Answer prompts as you go or paste one value per line.':'请在运行前填入数据，每行对应一次 input()。~Pre-fill one line for each input() before running.')
        +'</label><textarea id="stdin" maxlength="12000" rows="2" spellcheck="false" aria-label="stdin"></textarea></details>'+
        '<label class="trySample"><input type="checkbox" id="trySample"> '+t('运行时一并调用上面的示例~Also call the example above')+'</label>'
    }
    html+='<output id="feedback" aria-live="polite" hidden></output>'+
      '<form id="terminal" hidden><label for="line" id="prompt"></label><div><input id="line" maxlength="4000" autocomplete="off" autocapitalize="off" spellcheck="false"><button class="action ok" type="submit">'+t('输入 ↵~Send ↵')+'</button><button type="button" class="action" id="eof">EOF</button></div></form>'+actions(
      !live?b('batch:'+batch(c),'病例簿~Cases'):'',
      c.tests?b('restore','还原~Restore')+b('run','▶ 运行代码~▶ Run code')+b('test','测试病例~Test case'):'',
      b('submit',live?'提交治疗~Treat patient':'核对练习~Check','ok'))
    if(live)html+='<small class="terms">'+t('通过才收费 · 未通过声望 −3~Bill on pass · failure costs 3 reputation')+(c.timed?t(' · 关闭后继续计时~ · timer continues when closed'):'')+'</small>'
    desk(t(c.name),'patients',html,'consultation')
    if(live)WardShow.play(p,c)
    if($('answer'))$('answer').value=draft
    if($('code'))$('code').value=draft
    if($('stdin'))$('stdin').value=person.stdin||''
    if(c.kind==='fix'){
      const lines=draft.split('\n')
      document.querySelectorAll('.repair input').forEach((x,i)=>x.value=lines[i])
      updateLines(c)
    }
    const area=$('sheet').querySelector('.lesson')
    area.oninput=e=>{
      if(e?.target===$('line'))return
      if($('stdin'))person.stdin=$('stdin').value
      if(c.kind==='fix')updateLines(c)
      person.draft=value(c)
      $('feedback').hidden=true
      if(live)save()
    }
    area.onkeydown=e=>{
      if(e.target===$('line'))return
      if(e.target===$('code')&&['Tab','Enter'].includes(e.key)&&!e.shiftKey&&!e.ctrlKey&&!e.metaKey){
        const a=e.target,line=a.value.slice(0,a.selectionStart).split('\n').at(-1)
        e.preventDefault()
        a.setRangeText(e.key==='Tab'?'    ':'\n'+line.match(/^ */)[0]+(line.trimEnd().endsWith(':')?'    ':''),a.selectionStart,a.selectionEnd,'end')
        area.oninput()
      }else if(e.key==='Enter'&&(e.ctrlKey||e.metaKey)&&!e.isComposing){e.preventDefault();if(c.tests)runCode();else grade(true)}
    }
    if(live)save()
    timer()
  }
  function value(c){
    if(c.kind==='choice')return document.querySelector('[name=rx]:checked')?.value??''
    if(c.kind==='fill')return $('answer').value
    if(c.kind==='fix')return [...document.querySelectorAll('.repair input')].map(x=>x.value).join('\n')
    return $('code').value
  }
  function updateLines(c){
    const n=countLines(c),lines=c.source.split('\n')
    document.querySelectorAll('.repair input').forEach((x,i)=>{
      const edited=x.value.trimEnd()!==lines[i].trimEnd()
      x.parentElement.classList.toggle('edited',edited)
      x.readOnly=n===2&&!edited
    })
    $('changes').textContent=n+' / 2'
  }
  function stopRun(){
    current?.controller?.abort()
  }
  async function runCode(){
    const state=current,area=document.querySelector('.consultation')
    if(!area||!state?.c.tests)return
    if(state.busy)return stopRun()
    let source=value(state.c)
    if(!source.trim())return feedback(t('请先输入 Python 代码。~Enter Python code.'))
    if($('trySample').checked){
      const [args,,fn='cure']=state.c.tests[0]
      source+='\nprint(repr('+fn+'('+args+')))'
    }
    const controller=state.controller=new AbortController()
    state.busy=true
    const run=area.querySelector('[data-do="run"]')
    const controls=area.querySelectorAll('.actions button:not([data-do="run"]), textarea, .repair input, #trySample')
    controls.forEach(el=>el.disabled=true)
    run.textContent=t('■ 停止~■ Stop')
    run.classList.add('warn')
    feedback(t('正在执行…~Running…'),true)
    const result=await PythonLab.run(source,[],{
      signal:controller.signal,inputs:$('stdin').value,
      read(out,prompt,resume){
        if(state!==current||!area.isConnected)return controller.abort()
        const terminal=$('terminal'),line=$('line')
        feedback(out||t('等待输入…~Waiting for input…'),true)
        $('prompt').textContent=prompt||'input()'
        terminal.hidden=false
        line.value=''
        line.focus()
        terminal.scrollIntoView({block:'nearest'})
        function send(text){
          if(terminal.hidden)return
          terminal.hidden=true
          resume(text)
        }
        terminal.onsubmit=e=>{e.preventDefault();send(line.value)}
        $('eof').onclick=()=>send(null)
      }
    })
    state.busy=false
    delete state.controller
    if(state!==current||!area.isConnected)return
    $('terminal').hidden=true
    controls.forEach(el=>el.disabled=false)
    run.textContent=t('▶ 运行代码~▶ Run code')
    run.classList.remove('warn')
    if(result.stopped)return feedback(t('已停止。~Stopped.'))
    if(result.timeout||result.system)return feedback(report(state.c,result))
    const empty=t('已执行，无输出。可用 print() 打印，或勾选上方示例。~Finished without output. Use print() or select the example above.')
    feedback((result.out||'')+(result.error||'')||empty,result.ok)
  }
  function report(c,r){
    if(r.system)return t('运行器未启动，本次不计分。请用新版 Chrome 打开。~Runner unavailable. No penalty. Try current Chrome.')
    if(r.timeout)return t('运行超过 4 秒，请检查循环终止条件。~Run exceeded 4 seconds. Check loop conditions.')
    if(!c.tests)return ''
    const message=t('测试通过 ~Tests passed ')+r.n+'/'+c.tests.length
    const test=c.tests[r.n]
    return message+(r.ok?'':'\n'+(r.error||((test[2]||'cure')+'('+test[0]+')\n'+t('预期 ~Expected ')+test[1]+t('，实际 ~, received ')+r.got)))+(r.out?'\n'+r.out:'')
  }
  function feedback(msg,ok=false){
    const el=$('feedback')
    el.hidden=false;el.textContent=msg;el.className=ok?'good':'bad'
    el.scrollIntoView({block:'nearest'})
  }
  async function grade(submit){
    const state=current,area=document.querySelector('.consultation')
    if(!state||!area||state.busy)return
    const {c,person}=state,answer=value(c)
    if(!answer.trim())return feedback(t('请先作答。~Enter your answer first.'))
    if(c.kind==='fix'&&A.changed(c,answer)!==2)return feedback(t('请恰好修改两行。未完成不扣声望。~Edit exactly two lines. No penalty for incomplete edits.'))
    if(person.deadline&&person.deadline<=Date.now())return timer()
    let result
    if(c.tests){
      state.busy=true
      area.inert=true
      feedback(t('正在运行测试…~Running tests…'),true)
      result=await PythonLab.run(answer,c.tests,{inputs:person.stdin})
      area.inert=false
      state.busy=false
      if(!area.isConnected||state!==current)return
    }else result={ok:c.kind==='choice'?person.order[Number(answer)]===0:c.answers.includes(answer.trim())}
    if(person.deadline&&person.deadline<=Date.now())return timer()
    const msg=report(c,result)
    if(!submit||result.system)return feedback(msg,result.ok)
    finish(state,result.ok,msg)
  }
  function finish(state,ok,msg){
    const {c,p,s}=state,live=!!p,was=A.passed(s)
    const draft=p?.draft
    const result=live?A.settle(s,c.id,ok):null
    if(live&&!result)return
    if(live){
      if(c.tests){
        s.study.drafts??={}
        if(ok)delete s.study.drafts[c.id]
        else s.study.drafts[c.id]=draft
      }
      save()
    }
    current=null
    chime(ok?'ok':'fail')
    const died=!!p?.died
    const done=live&&result.pass&&!was
    const all=done&&H.sites(hq).every(A.passed)
    let html='<div class="receipt '+(ok?'won':'lost')+'">'+(live?film:icon(ok?'cured':'patients'))+'<div><strong>'+
      (live?(ok?'+'+price(result.fee):died?t('赔偿 −~Compensation −')+price(H.indemnity):t('整单免收 ¥0~Bill waived ¥0')):t('自由练习~Practice'))+'</strong><br>'+
      (live?t('声望 ~Reputation ')+(result.change>0?'+':'')+Number(result.change.toFixed(1))+' · '+stamp(s):t('不影响经营与进度~No change to progress or budget'))+'</div></div>'
    if(live)html+='<div class="quip">'+t(died?'患者已离世，诊费 ¥0。小幽灵回来取走了充电器，顺手给天堂连上了 Wi-Fi。~The patient died. Fee ¥0. Their ghost retrieved a charger and set up Wi-Fi in heaven.':ok?WardShow.jokes[c.week-2]:'患者抱着病历出门了，临走还给门把手量了体温。~The patient left with their chart, after taking the door handle’s temperature.')+'</div>'
    if(done)html+='<div class="seal">'+(all?t('四院毕业 · Python 荣誉院长~All hospitals cleared · Python Director'):label(s)+t('通关 · 下一院已解锁~ cleared · next site unlocked'))+'</div>'
    html+='<p><b>'+t(c.name)+'</b> · '+t(c.topic)+'</p>'+(msg?'<pre>'+esc(msg)+'</pre>':'')+info(esc(t(c.note)))
    if(live)html+=progress(s)
    html+=actions(b('batch:'+batch(c),'病例簿~Casebook'),live?b('close','回医院~Hospital'):'',!live?b('practice:'+c.id,'再练一次~Again','ok'):
      hq.over?b('over','查看停业报告~Closure report','warn'):done?b('sites','四院地图~Map','ok'):
      ok?b('consult','下一位~Next patient','ok'):b('retry:'+c.id,'安排复诊~Retry','ok'))
    desk(ok?t('治疗成功~Treatment successful'):died?t('抢救失败~Patient lost'):t('需要复诊~Follow-up required'),ok?'cured':'patients',html,'results')
    if(live)WardShow.play(p,c,died?'ghost':ok?'happy':'sad')
  }
  function timer(){
    const now=Date.now()
    for(const s of H.sites(hq)){
      const p=A.pending(s)
      if(p?.deadline&&p.deadline<=now){
        const c=C.find(p.card)
        if(s===game)return finish({s,p,c},false,t('20 分钟已到。~20 minutes elapsed.'))
        A.settle(s,c.id,false);save()
      }
    }
    const node=$('countdown')
    if(!node||!current)return
    const left=Math.ceil((current.person.deadline-now)/1000)
    if(left<=0)return finish(current,false,t('20 分钟已到。~20 minutes elapsed.'))
    node.textContent=Math.floor(left/60)+':'+String(left%60).padStart(2,'0')
  }
  function showPanel(type,id){
    if(type==='hire'){team();return true}
    if(type==='sites'){map();return true}
    if(type==='goal'){outline(game.site);return true}
    if(type==='patients'){patients();return true}
    if(type==='person'){chart(patient(id));return true}
    return false
  }
  function act(value){
    const [key,arg]=value.split(':'),n=Number(arg)
    switch(key){
      case 'visit':case 'buySite':case 'passSite':case 'claim':case 'offerSite':case 'switchSlot':return true
      case 'extensions':extensions();break
      case 'plan':plan(arg);break
      case 'turnPlan':{
        const plot=proposal?.plot
        if(plot&&proposal.site===game)plan(plot.type,{...plot,dir:H.turn(plot.dir)})
        break
      }
      case 'construct':construct(arg==='team');break
      case 'expand':case 'land':land(arg);break
      case 'east':
        if(A.buyLand(game)){
          cancel();world.map(game);world.focus(game.width-3,8);save();chime('build')
          if(arg)plan(arg)
          else notify(t('东侧新增 108 格用地~108 new tiles in the east wing'))
        }else notify(t('购地失败，请检查资金和用地上限~Check your cash and site size'))
        break
      case 'campus':
        if(!site(n)||!A.unlocked(hq,n)||hq.over)return true
        visit(n);save();break
      case 'reserve':show('reserve');break
      case 'recruit':{
        const r=H.byId(game,n)
        if(!r||H.worker(game,r)||hq.over)break
        const why=H.hire(game,H.rooms[r.type][2],r.id)
        if(why)notify(why)
        else{chime('build');save();team()}
        break
      }
      case 'shell':case 'equip':
        if(!hq.over&&A.equip(game,key==='equip')){
          cancel();world.map(game);world.home();save();chime('build')
          if(key==='shell')team()
        }else notify(t('需要空院和足够预算~Requires an empty site and sufficient cash'))
        break
      case 'outline':outline(n);break
      case 'batch':{
        const week=Math.floor(n/10)
        outline(Math.floor((week-2)/3),week,n%10)
        break
      }
      case 'week':outline(Math.floor((n-2)/3),n);break
      case 'practice':if(C.find(n))openCase(C.find(n));break
      case 'consult':consult();break
      case 'retry':{
        const c=C.find(n)
        if(!c||!A.unlocked(hq,zone(c))||hq.over)return true
        const s=site(zone(c))
        if(!s.study.missed.includes(n))return true
        visit(s.site)
        s.study.next=n
        const requested=A.unit(C.weeks.find(w=>w.number===c.week))
        consult()
        if(A.pending(s)?.card!==n){
          const notice=document.createElement('small')
          notice.className='referral'
          notice.textContent=Locale.text(H.rooms[requested][0])+' · '+t('已预约本科下一次复诊~Retry queued for this unit')
          document.querySelector('.lesson')?.prepend(notice)
        }
        break
      }
      case 'restore':
        if(current){current.person.draft=current.c.source;openCase(current.c,current.p,current.person)}
        break
      case 'run':runCode();break
      case 'submit':case 'test':
        grade(key==='submit');break
      default:return false
    }
    return true
  }
  function start(){
    captions()
    if(!clock)clock=setInterval(timer,500)
    if(hq.over)return show('over')
    if(A.pending(game))consult()
    else map()
  }
  return {start,act,stopRun,show:showPanel,hud,courseRow,captions,buildHeader}
})()
