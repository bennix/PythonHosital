'use strict'
// Keep the simulation and saved history in their original form. Translate at display time.
const Locale=(()=>{
  const catalog=new Map(), patterns=[]
  const records=`
摸鱼医院|Moyu Hospital
医院地图，拖动平移，滚轮缩放|Hospital map. Drag to pan, scroll to zoom.
经营数据|Hospital statistics
资金|Cash
声望|Reputation
当前院区在院人数|Patients at this site
所有院区累计治愈|Cures across all sites
在院|On site
治愈|Cured
院区与购地|Sites & land
院区|Sites
院长信箱|Inbox
切换音效|Toggle audio
游戏菜单|Game menu
暂停|Pause
暂停（空格）|Pause (Space)
正常速度|Normal speed
正常速度（1）|Normal speed (1)
两倍速度|Double speed
两倍速度（2）|Double speed (2)
四倍速度|Quadruple speed
四倍速度（3）|Quadruple speed (3)
管理工具|Management
点击定位|Click to move the camera
放大|Zoom in
缩小|Zoom out
回到全景|Reset view
关闭|Close
建造|Build
设施|Items
招聘|Hire
员工|Staff
患者|Patients
财务|Finance
科研|Research
目标|Goals
课程|Course
已离世|Deceased
医疗赔偿|Compensation
集体急诊|Group emergency
本院抢救失败 @ 人|Deaths here @
抢救失败，赔偿 @|Death, compensation @
等待院长会诊|Consult requested
请院长会诊|Consult
会诊未通过，整单免收|Case failed, bill waived
会诊治愈|Case treated
购物与诊疗费用在会诊通过后一起结算。|Retail and medical charges post only on a successful consultation.
教学巡查仅影响声望。85 分起加 5，67 分起加 2，否则扣 4。|Inspections affect reputation only. 85+ earns 5, 67+ earns 2. Lower scores lose 4.
摸鱼医院 · Python 会诊版|Moyu Hospital · Python rounds
拆除|Remove
自由经营|Free play
第 @ 关|Stage @
@年 @月 @日|Y@ M@ D@
鱼丸镇|Fishball
海盐湾|Salt Bay
枫叶里|Maple
云顶城|Sky City
总院|HQ
分院|Branch
镇上第一家允许医生摸鱼的医院。|The first clinic to put slacking off on the rota.
海边的奶茶比海水便宜。药房开诊后，奶茶依赖症多发。|Tea is cheaper than water here. Open a pharmacy and expect a rush of Boba Fever.
全区只有一个插座。住院部开诊后，低电量患者多发。|One power outlet for the whole district. Open a ward for a wave of Low Battery cases.
办公楼比云还高。消音室开诊后，消息过敏症多发。|Offices above the clouds. Expect more Ping Allergies when you open a Quiet Room.
挂牌|For sale
@ 挂牌|@ for sale
剩 @ 秒 ›|@s left ›
筹备中|Setup
放置接待台 ›|Place reception ›
招聘接待员 ›|Hire receptionist ›
建全科诊室 ›|Build GP office ›
招聘全科医生 ›|Hire a GP ›
建药房或其他专科 ›|Build pharmacy or clinic ›
招聘护士 ›|Hire a nurse ›
招聘医生 ›|Hire a doctor ›
急诊 @　剩 @ 秒|Emergency @ · @s left
卫生局巡查中 ›|Inspection in progress ›
☎ 集体急诊来电|☎ Emergency call
摸鱼时间|Koi break
接诊翻倍 @ 秒|2× speed for @s
请先打开右上角的声音|Turn on audio in the top right first.
点击信箱里的试听按钮，即可播放广播。|Open the inbox and tap Play announcement.
院内广播|Hospital PA
接待台|Reception
全科诊室|GP Office
药房|Pharmacy
CT 室|CT Scan
核磁共振室|MRI
气压诊室|Air Clinic
研究室|Lab
住院部|Ward
解冻室|Defrost
消音室|Quiet Room
休息室|Staff Lounge
理发科|Barber
造梦室|Dream Lab
长椅|Bench
盆栽|Plant
饮料机|Drinks
零食机|Snacks
饮水机|Water Cooler
医生|Doctor
护士|Nurse
接待员|Receptionist
影像技师|Radiographer
研究员|Scientist
无需员工|No hire needed
占地 2 格|2 tiles
占地 1 格|1 tile
座位使用|Seats in use
本机售出 @ 份|Units sold here · @
@ / 份|@ each
回收 @|Sell for @
登记后，患者会去最近且队伍较短的全科诊室。|Patients pick a nearby GP with a short queue after check-in.
占地 3 × 1 格，请单独招聘接待员。黄色格是排队入口。|Takes 3 × 1 tiles. Hire a receptionist separately. The yellow tile marks the queue.
问诊后分流到专科。多开一间能缩短初诊队伍。|The GP sends patients to specialists. Add another office to shorten the queue.
调配特效药，专治奶茶依赖和键盘粘手。|Dispenses medicine for Boba Fever and Sticky Keys.
全科转来的患者在这里做断层扫描。检查后去专科，不重复检查。|Takes CT scans after a GP referral. Next stop, a specialist. One scan per patient.
磁共振扫描。先取下金属物品，包括铁饭碗。检查后去专科。|MRI patients must remove all metal, including nerves of steel. Specialists see them next.
泡泡头综合征专科。戳破大泡泡，再用脚踏气泵校准脑袋。|For Bubble Head. Pop the bubble, then use a foot pump to restore the head to factory size.
研究员在岗时产出科研点。升级房间、培训研究员都能加快研究。|Scientists earn research points on duty. Upgrade the lab or train staff for faster results.
给低电量患者接上充电线，睡醒恢复出厂设置。|Plug in Low Battery patients. They wake up fully charged and back on factory settings.
周一石化症专用。把患者从周一加热到周五。|Thaw Monday Freeze patients until they feel like Friday.
消息过敏症的克星。戴上耳机，全世界都已读。|Cures Ping Allergy. Put on the headphones and mark the whole world as read.
疲劳的员工在这里喝杯咖啡，恢复速度提升三倍。|Tired staff grab coffee here and recover three times as fast.
为爆米花头患者修剪发型。开设后吸引新客源。|A trim for Popcorn Hair. Opening this clinic attracts new patients.
为加班梦游患者植入带薪休假梦。开设后吸引新客源。|Give sleepworkers a dream of paid leave. Opening this clinic attracts new patients.
排队时耐心消耗减少，每张提供两个座位。|Two seats. Patients lose patience more slowly while sitting.
绿化改善环境，让所有患者更有耐心，最多计 8 盆。|Plants calm everyone down. Benefits stack up to 8 plants.
挂号后的患者会绕到机器前买饮料，恢复心情和耐心。|After check-in, patients can buy a drink to restore mood and patience.
问诊后可购买小食品。实际购买才收费，每人限购一份。|Patients can buy one snack after seeing a GP. Charged on purchase.
免费热水让候诊更舒适，最多计 3 台。|Free water makes waiting easier. Benefits stack up to 3 coolers.
等级 @|Level @
已接待 @ 人|Seen @
@ 人排队|Queue · @
当前收费|Current price
包含声望加成，点击调整|Includes reputation bonus. Click to adjust.
精力 @%|Energy @%
暂无@|Needed · @
立即招聘 ›|Hire now ›
也可以等休息中的员工返岗|Or wait for staff to return from a break.
正在登记|Checking in
正在问诊|Consultation
正在检查|Scanning
正在接受治疗|In treatment
耐心 @%|Patience @%
赶来途中|On the way
候诊中|Waiting
退还 @|Refund @
提速升级 @|Upgrade speed @
定位|Locate
已落地 @ / @ 个院区|Sites owned · @ / @
共用资金、声望与关卡。各院独立招聘、定价、科研和结算日薪，离开后继续营业。|Sites share funds, reputation and goals. Each runs its own staff, prices, research and payroll, even while you are away.
限时挂牌|Land offer
剩 @ 秒|@s left
@ × 18 格|@ × 18 tiles
这次不买|Pass
查看购地 ›|View offer ›
累计治愈 50 人后，不定期推出分院地块，每次挂牌 90 秒。|After 50 cures, new sites go on sale from time to time. Each offer lasts 90 game seconds.
等待下一次挂牌。错过或放弃不扣声望，未售地块还会再来。|More offers will come. Passing or missing one has no penalty. Unsold plots come back.
试营业剩 @ 天|Soft opening · @ days left
营业中|Open
急诊中|Emergency
急诊来电|Emergency call
在院 @ 人|On site @
治愈 @ 人|Cured @
员工 @ 人|Staff @
日薪 @|Daily pay @
当前|Here
进入|Visit
购买@地块？|Buy land in @?
购地款|Land price
购买后剩余|Remaining cash
购地后进入空院。房间和招聘费另计，按接待台、全科和药房起步还需 ¥8,410。分院开业前 30 天为试营业期，客流逐步增加。|You start with an empty site. Budget another ¥8,410 for reception, a GP office, a pharmacy and staff. Patient numbers ramp up over the first 30 days.
资金还差 @，可继续经营后再来。|You need @ more. Come back when you have the funds.
返回|Back
确认购买并落地|Buy and open site
接待台占 3 × 1 格，其他房间占 5 × 5 格。先配齐接待台、全科和治疗专科。CT、核磁和研究室为选建项目。|Reception takes 3 × 1 tiles. Other rooms take 5 × 5. Staff reception, a GP office and a treatment clinic to open. CT, MRI and research are optional.
长椅靠近排队的科室放置，正面留出一格。患者挂号后买饮料，全科问诊后买小食品。|Place benches near queues with a free tile in front. Patients buy drinks after check-in and snacks after seeing a GP.
院区选址|Browse sites
购买东侧地皮|Buy east wing
入职后自动前往空缺的工位。没有工位时在入口待命，日薪照付。|New hires fill vacancies automatically. Spare staff wait at the entrance on full pay.
空缺 @|Vacancies @
招聘 @|Hire @
前台、医生、护士、技师和研究员均单独付薪。可在员工名册培训或解聘。|Every employee earns a daily wage. Train or dismiss staff from the roster.
员工名册|Staff roster
@ 人|@
休息中|On break
待命中|Available
招聘员工|Hire staff
入口待命|At entrance
精力|Energy
精力用尽后自动轮休，休息室能让精力恢复得更快。|Exhausted staff take breaks automatically. A staff lounge speeds up recovery.
培训提高接诊或研究速度，日薪增加 ¥20。|Training speeds up care or research and adds ¥20 to daily pay.
培训 @|Train @
解聘|Dismiss
头顶绿脸表示开心，黄脸表示一般，红脸表示烦躁。坐下、购物和听笑话都能改善心情。|Green faces are happy, yellow neutral, red upset. Seats, snacks and terrible jokes all help.
出院|Discharged
挂号|Check-in
心情|Mood
心情 @|Mood @
@的病历|@ · Chart
指定科室|Referral
耐心|Patience
累计消费 @|Paid @
已买饮料|Bought a drink
已买零食|Bought a snack
已做@检查|Scanned · @
找不到可以接诊的科室，请检查房间和排班。|No clinic is available. Check rooms and staffing.
名单|Roster
讲个冷笑话|Tell a joke
耐心 +30|+30 patience
坐着候诊|Seated
购物中|Shopping
等待科室|Needs a clinic
前往科室|Walking to clinic
叫号入内|Called in
接诊中|In treatment
离开科室|Leaving clinic
正在离院|Heading out
奶茶依赖症|Boba Fever
周一石化症|Monday Freeze
消息过敏症|Ping Allergy
低电量综合征|Low Battery
键盘粘手症|Sticky Keys
爆米花头|Popcorn Hair
加班梦游症|Sleepworking
泡泡头综合征|Bubble Head
血管里流的是七分甜。|Their blood type is 70% sugar.
一听见闹钟，就冻成了冰棍。|An alarm clock turns them into a popsicle.
连门铃声都听成了工作群。|Even the doorbell sounds like a work chat.
还剩 1%，坚持走到了医院。|Made it to the hospital on 1%.
已经连续按了三天回车。|Holding Enter for three days straight.
头发遇热就开花。|Their hair pops in the heat.
梦里也在改第八版方案。|Still editing draft eight in their sleep.
被夸了两句，脑袋膨胀到过不了门。|Two compliments and their head no longer fits through doors.
“医生说要少喝奶茶，我就把吸管换细了。”|“My doctor said less tea, so I got a thinner straw.”
“周一和周五只差四天，建议闭眼跳过。”|“Just close your eyes for four days. Hello, Friday!”
“有一条消息说它很孤独，因为一直没有人回。”|“That message felt lonely. Nobody ever replied.”
“充了两小时，精神了五分钟。”|“Two hours on charge. Five minutes of energy.”
“回车键说，它也想回家。”|“The Return key wants to go home too.”
“爆米花头最怕什么？电影院的黄油。”|“Popcorn Hair’s worst nightmare? Cinema butter.”
“睡觉也算工时吗？算，按梦里的汇率。”|“Do naps count as overtime? Only in dream dollars.”
“你最近膨胀了？放心，我们按人头收费，不按直径。”|“Relax. We charge per head, not by diameter.”
收费项目|Prices
可按基准价的 70% 至 150% 定价。高价会降低心情，折扣可改善心情。声望加成只适用于医疗项目。|Set 70–150% of the base fee. Discounts lift spirits. High prices hurt mood. Reputation boosts medical fees only.
基准 @|Base @
@ 笔|@ sales
共 @|Total @
返回财务|Back to finance
科研中心|Research
科研点 @|Points @
@ 点/秒|@ pts/s
每名在岗研究员持续积累科研点，项目永久生效。|Scientists earn points while on duty. Projects last forever.
建造研究室 @|Build lab @
缺研究员|Needs a scientist
查看房间并升级 ›|Inspect or upgrade ›
查看项目与研究进度 ›|Projects and progress ›
招聘研究员|Hire a scientist
已应用|Active
研发|Research
@ 点|@ pts
人体工学长椅|Ergonomic benches
坐下时耐心消耗再减半，心情恢复加快。|Seated patients lose patience half as fast and cheer up faster.
快速分诊|Fast triage
挂号、全科和影像检查用时减少 20%。|Cut time at reception, GP and imaging by 20%.
精准治疗|Precision care
所有治疗室用时减少 20%。|Cut time in all treatment rooms by 20%.
快乐配方|Happy recipe
饮料和零食额外恢复 12 点心情和耐心。|Drinks and snacks restore 12 extra mood and patience points.
收支明细仅列@。全院区共用资金，合计营业日薪 @。|Showing @ only. Sites share cash. Total daily wages for open sites are @.
调整收费项目|Set prices
巡查与奖金|Inspections & bonuses
声望 @|Reputation @
收费 +@%|Fees +@%
右侧为累计声望增收。当前平均每 @ 秒来一名普通患者。|Total extra income from reputation. A patient arrives every @s on average.
饮料和零食累计收入|Total vending revenue
每笔购买均在售货机前结算。|Charged when a patient completes a purchase.
可用资金|Available cash
今日收入|Income today
今日支出|Expenses today
员工日薪|Daily wages
每日结算工资。结算时负债超过 ¥5,000 或声望归零，医院将停业。近期收支如下。|Payroll runs daily. Debt above ¥5,000 or zero reputation at payday closes the hospital. Recent transactions appear below.
第一关|Stage 1
初来乍到|First Shift
第二关|Stage 2
急诊高手|Emergency Expert
第三关|Stage 3
奇病克星|Curious Cures
荣誉院长|Honorary Director
你已经完成全部考核。鱼丸镇的怪病还在继续，自由经营没有时间限制。|All goals complete! Fishball still has some curious illnesses. Stay in free play as long as you like.
达成所有条件即可领取 ¥5,000 奖金，继续经营当前医院。|Meet all goals to claim ¥5,000 and keep running your hospital.
先放接待台，再建全科诊室和药房，招聘接待员、医生和护士。筹备期不计时，配齐后自动开业。|Place reception, a GP office and a pharmacy. Hire a receptionist, doctor and nurse. The clock starts when all three are staffed.
七类治疗专科任选六种。影像和研究室不计入此目标。|Build six different treatment specialties. Imaging and research do not count.
领取奖金|Claim bonus
去建造|Build
治愈患者|Patients cured
医院声望|Reputation
建成诊室|Clinics built
集体急诊成功|Emergencies completed
开设专科|Specialties open
待答复|Pending
剩余 @ 秒|@s left
限时 100 秒|100s limit
全员治愈可获 ¥3,200，声望 +4。超时声望 -3，拒绝无惩罚。|Cure everyone for ¥3,200 and +4 reputation. Timeout costs 3 reputation. Declining is free.
婉拒|Decline
接收患者|Accept patients
卫生局正在巡查|Inspection in progress
@ 分|@ pts
当前心情均值 @|Average mood @
在岗 @|Staffed @
查看位置 ›|Locate ›
上次巡查|Last inspection
优秀|Excellent
合格|Pass
限期整改|Needs work
平均心情 @|Avg. mood @
设施 @|Amenities @
治愈 @|Cured @
提前离院 @|Left early @
巡查评估在岗率、心情、治疗结果和四类设施（长椅、饮料机、零食机、盆栽）。85 分奖励 ¥3,500，67 分奖励 ¥1,200，低于 67 分声望扣 4。|Inspectors check staffing, mood, cures, benches, drinks, snacks and plants. Score 85 for ¥3,500 or 67 for ¥1,200. Below 67 costs 4 reputation.
试听院内广播|Play announcement
院内消息|Hospital news
拖动地图或使用方向键移动，滚轮缩放。点击房间、物品和人物查看详情。空格暂停，数字 1、2、3 调速，R 旋转建造方向，Esc 取消。|Drag or use arrow keys to pan. Scroll to zoom. Select a room, item or person for details. Space pauses, 1–3 change speed, R rotates and Esc cancels.
患者会依次挂号、问诊，再去专科治疗。排队过久会损失声望。点中溜出前台的锦鲤可使接诊速度翻倍 15 秒。打开管理窗口时自动暂停，关闭后恢复。|Patients check in, see a GP and visit a specialist. Long queues hurt reputation. Catch the runaway koi for double speed for 15 seconds. Menus pause the game.
在财务中调整收费，点信箱查看卫生局巡查报告或试听广播。在科研中心分配研究室积累的点数。|Set prices in Finance, find inspections and announcements in the Inbox, and spend lab points in Research.
每 10 秒自动保存在本浏览器。开始新游戏会替换当前进度。|Autosaves in this browser every 10 seconds. A new game replaces your current save.
隐藏科室牌|Hide signs
显示科室牌|Show signs
保存进度|Save
新游戏|New game
继续|Resume
返回新版存档|Current save
继续旧版存档|Legacy save
重新开业？|Start over?
医院停业了|Hospital closed
本次共治愈 @ 人，@ 人提前离院。新游戏会替换当前存档中的所有院区。|Cured @ patients. @ left early. A new game replaces all sites in this save.
取消|Cancel
重新开始|Restart
拆除@？|Remove @?
将收回 @，相关员工转为待命。|Refund @. Assigned staff will become available.
确认拆除|Confirm removal
解聘@？|Dismiss @?
岗位空缺时患者无法就诊，请及时补充人手。|Patients cannot use an unstaffed clinic. Make sure you have a replacement.
确认解聘|Confirm dismissal
点击要拆除的房间或设施|Select a room or item to remove
转动门口 R|Rotate door (R)
旋转 R|Rotate (R)
资金不足|Insufficient funds
@分院已落地！请放置接待台。|Welcome to @! Place reception to get started.
研发完成|Research complete
研究完成|Research complete
科研点不足，请让研究员继续工作|Not enough points. Give your scientists more time.
拆除完成，回收款已到账|Removed. Refund received.
购买地皮|Buy land
东侧新增 108 格用地|108 new tiles on the east side
已招聘@ @|Hired @ · @
救护车抵达，限时 100 秒|Ambulance here! You have 100 seconds.
患者已转给隔壁医院|Patients sent to the hospital next door.
奖金到账 +¥5,000|Bonus received +¥5,000
进度已保存在本机|Saved on this device.
浏览器限制了本地存储，无法保存|Storage blocked. Unable to save.
欢迎回到鱼丸镇！|Welcome back to Fishball!
请选择院内空地|Select a free tile inside the hospital
摸鱼时间！全员精力 +30，15 秒内接诊速度翻倍|Koi break! +30 energy for all staff and double speed for 15s.
@已建好，请招聘一名@|@ ready. Hire staff · @
已建好@|Built @
请选择可拆除的房间或设施|Select a room or item to remove.
分院选址|New site
@地块挂牌 @|@ for sale · @
缺人|Vacant
购买中|Buying
前台轮休|Desk on break
缺@|Needs @
药能加珍珠吗？|Boba with that?
今天周几？|Is it Friday?
收到，收到！|Loud and clear!
还有 1%…|Still at 1%…
我卡住了！|I’m stuck!
谁带了黄油？|Got butter?
梦里也打卡？|Clock in asleep?
门能再宽点吗？|Wider doors?
卫生局巡查|Inspector
点我摸鱼！|Catch me!
点击放置|Click to place
这块地目前没有挂牌|This site is no longer available.
资金不足，还差 @|Short by @
购地|Land purchase
@分院已落地，等待筹备开业。|@ purchased. Ready for setup.
@地块限时挂牌，可在院区面板购买。|@ is for sale. Visit Sites to buy it.
需要空地|Needs empty tiles
门口或通道受阻|Entrance blocked
请保留通道|Keep a path open
长椅前面要留出通道|Leave space in front of the bench
请等行人离开|Wait for people to move
营业中须保留一张接待台|Keep at least one reception desk while open.
诊疗中，请等患者出门|Wait for the patient to leave.
员工正在进出|Staff using the door
员工正在赶路或接诊，稍后再试|Staff member busy. Try again later.
充电宝集体罢工，5 人电量告急|All chargers on strike. 5 patients running on empty!
理发店误用爆米花机，5 人炸毛|Barber used a popcorn machine. 5 heads popped!
团建改到梦里，5 人梦游|Team retreat in a dream. 5 sleepworkers!
表扬大会结束，5 人脑袋膨胀|Awards night leaves 5 heads inflated!
全公司同时打卡，冻住 3 人|Mass clock-in leaves 3 workers frozen!
群主发了 99 条语音，4 人耳鸣|99 voice notes. 4 pairs of ringing ears!
奶茶店买一送五，5 人求救|Buy one, get five free. 5 boba casualties!
急诊来电！@|Emergency! @
急诊奖金|Emergency bonus
急诊全部治愈！奖金 ¥3,200，声望 +4|Emergency cleared! ¥3,200 and +4 reputation.
急诊超时，声望 -3。患者仍可继续治疗。|Time’s up. −3 reputation. Patients can still receive care.
卫生局周科长到院巡查，正在检查排班和候诊环境。|Inspector Zhou is checking staffing and waiting areas.
巡查奖金|Inspection bonus
巡查@|Inspection · @
优秀 @|Excellent @
合格 @|Pass @
限期整改 @|Needs work @
@ 分，声望 @，奖金 @|@ pts · reputation @ · bonus @
@ 秒|@s
正式开业！首位患者正在赶来。|Now open! Your first patient is on the way.
全院日薪|Payroll
前台的锦鲤又溜出来了。点中它，让全院一起摸鱼！|The koi escaped again! Catch it for a hospital-wide speed boost.
@等得不耐烦，离开了医院。|@ ran out of patience and left.
锦鲤被抓回了前台。摸鱼时间开始，治疗速度翻倍！|Koi caught! Double treatment speed.
@治好了@，@|@ recovered from @. @
高兴得多走了两圈。|They took two victory laps.
给医生送了一条咸鱼。|They gave the doctor a salted fish.
决定今天早点下班。|They went home early for once.
出门就给了五星好评。|Five stars at the door!
接待台挂号费|Registration
全科诊室诊费|GP fee
@治疗费|@ treatment
@检查费|@ imaging
@销售|@ sales
过关奖励|Stage bonus
建造@|Build @
回收@|Sell @
招聘@|Hire @
升级@|Upgrade @
培训@|Train @
`
  for(const row of records.trim().split('\n')){
    const [zh,en]=row.split('|')
    if(zh.includes('@'))patterns.push([new RegExp('^'+zh.split('@').map(x=>x.replace(/[.*+?^$(){}|[\]\\]/g,'\\$&')).join('(.+?)')+'$'),en])
    else catalog.set(zh,en)
  }
  const family=[...'陆白林王江徐马李夏陈顾宋叶黄杜何金罗赵许']
  const surname='Lu Bai Lin Wang Jiang Xu Ma Li Xia Chen Gu Song Ye Huang Du He Jin Luo Zhao Xu'.split(' ')
  const given='小满 安安 可乐 大勇 一凡 甜甜 美美 大力 云飞 七七 远 山 河 点点 文文 阿福 好好 星星 皮皮 芝麻'.split(' ')
  const roman='Xiaoman Anan Kele Dayong Yifan Tiantian Meimei Dali Yunfei Qiqi Yuan Shan He Diandian Wenwen Afu Haohao Xingxing Pipi Zhima'.split(' ')
  for(const [i,f] of family.entries())for(const [j,g] of given.entries())catalog.set(f+g,roman[j]+' '+surname[i])
  const cjk=/[\u3400-\u9fff]/
  function translate(s){
    if(typeof s!=='string'||!cjk.test(s))return s
    if(catalog.has(s))return catalog.get(s)
    for(const separator of [' · ','、']){
      if(s.includes(separator))return s.split(separator).map(translate).join(separator==='、'?', ':separator)
    }
    for(const [re,template] of patterns){
      const match=re.exec(s)
      if(match){
        let i=1
        return template.replace(/@/g,()=>translate(match[i++]))
      }
    }
    return s
  }
  const pref='moyu-language'
  let language=new URLSearchParams(location.search).get('lang')
  try{language||=localStorage.getItem(pref)}catch{}
  let en=language==='en'
  function set(english){
    en=english
    document.documentElement.lang=en?'en':'zh-CN'
    try{localStorage.setItem(pref,en?'en':'zh')}catch{}
  }
  function text(value){return en?translate(value):value}
  // Store only permanent interface text. Temporary dialogs are rebuilt on each switch.
  function nodes(root){
    const result=[],walk=document.createTreeWalker(root,NodeFilter.SHOW_TEXT)
    while(walk.nextNode()){
      const n=walk.currentNode
      if(n.parentElement.tagName!=='SCRIPT'&&cjk.test(n.data))result.push([n,n.data])
    }
    for(const el of root.querySelectorAll('[title],[aria-label],[alt]')){
      for(const key of ['title','aria-label','alt']){
        const attr=el.getAttributeNode(key)
        if(attr&&cjk.test(attr.value))result.push([attr,attr.value])
      }
    }
    return result
  }
  function render(entries){for(const [node,source] of entries)node.nodeValue=text(source)}
  set(en)
  return {get en(){return en},text,nodes,render,set}
})()
