'use strict'
// All data, scripts and fixtures in this file belong to the fictional clinics.
const Curriculum=(()=>{
  const weeks=[],cases=[]
  function chapter(number,title,disease){
    weeks.push({number,title,disease,cases:[]})
  }
  function add(kind,name,topic,task,source,note,extra){
    const w=weeks.at(-1),id=w.number*100+w.cases.length+1
    const card={id,week:w.number,kind,name,topic,task,source,note,...extra}
    w.cases.push(card);cases.push(card)
  }
  function pick(name,topic,task,source,options,note){
    add('choice',name,topic,task,source,note,{options})
  }
  function fill(name,topic,task,source,answers,note){
    add('fill',name,topic,task,source,note,{answers})
  }
  function fix(name,topic,task,source,tests,note){
    add('fix',name,topic,task,source,note,{tests})
  }
  function code(name,topic,task,signature,tests,note){
    add('code',name,topic,task,'def cure('+signature+'):\n    pass',note,{tests,timed:[4,11].includes(weeks.at(-1).number)})
  }

  chapter(2,'变量与表达式~Variables & expressions',0)
  pick('体重秤长出了尾巴~Scales with tails','input · float · str','电子秤读到了字符串 7.5，想加上 0.5 千克。哪行能得到数值 8.0？~Scales read the text 7.5. Which line adds half a kilo and returns the number 8.0?', 'reading = input()',
    ['float(reading) + 0.5','int(reading) + 0.5','reading + str(0.5)','reading * 2'],'input 返回字符串，小数字符串应先转为浮点数。~Input returns text. Convert decimal text with float.')
  fill('打嗝按箱计费~Hiccups by the crate','// · % · **','打嗝机攒了一批气泡。读下面的程序，输入最后显示的整数。~The hiccup machine packs bubbles. Enter the final integer.',
    'gas = 3 ** 3 + 2\ntrays = gas // 6\nloose = gas % 6\nprint(trays * 10 + loose)',['45'],'先乘方再加。每组 6 个，整除数整组，取模数余量。~Powers come before addition. Floor division counts groups, modulo the leftovers.')
  fill('排队号突然变胖~Wide ticket syndrome','f-string · print · sep · end','忽略末尾换行。两对括号内一共有几个填充空格？~How many padding spaces are there inside both pairs of brackets?',
    "n, x = 7, 3.5\nprint(f'[{n:3d}]', f'[{x:7.2f}]', sep='/', end='!')",['5'],'宽度包含小数点和数字。第一个字段补 2 格，第二个补 3 格。~Width includes digits and the decimal point. The two fields pad by 2 and 3.')
  pick('处方会自己说话~The talking prescription','eval · 安全转换~eval · safe conversion','绷带上写着一段陌生人输入的算式。后台只接受整数，该如何处理？~Strangers write formulas on bandages. The system only accepts integers. What should it do?', '',
    ['用 int 转换并捕获 ValueError~Use int and catch ValueError','直接 eval 输入~Call eval on the input','只要出现数字就执行~Execute anything containing digits','用 bool 判断是不是整数~Test for an integer using bool'],'eval 能执行表达式，不能拿来处理不可信输入。~eval can execute expressions. Keep it away from untrusted input.')
  fix('倒着走的输液泵~Backwards pump','变量交换 · 复合赋值~Swap · augmented assignment','双头泵要交换两个非负读数，再各扣 1，最低为 0。请返回调整后的元组。~Swap two nonnegative readings and subtract one from each, floored at zero. Return a tuple.',
    'def cure(a, b):\n    a, b = a, b\n    a += 1\n    b -= 1\n    return max(a, 0), max(b, 0)',[['8, 3','(2, 7)'],['0, 9','(8, 0)'],['4, 2','(1, 3)']],'平行赋值先计算等号右侧，可以保住两份原值。~Parallel assignment evaluates both right-hand values before replacing either.')
  code('云朵体检超重~Cloud weigh-in','BMI · round · 单位换算~BMI · round · units','给浮云做体检。输入千克和厘米，返回体重除以身高米数平方的结果，四舍五入到 1 位小数。任一参数不大于 0 时返回 None。~Check a cloud. Return kilograms divided by height in metres squared, rounded to 1 decimal. Return None for any nonpositive input.',
    'kg, cm',[['50, 160','19.5'],['80, 200','20.0'],['1, 0','None'],['-2, 170','None'],['56, 173','18.7']],'先处理无效值。换算成米后再平方，最后才舍入。~Guard invalid inputs, convert to metres, square, then round.')

  chapter(3,'AI 辅助编程~AI pair programming',2)
  pick('复读机喉炎~Parrot laryngitis','Prompt · 约束与示例~Prompt · constraints','机器人把每一句叮嘱重复了百次。目标是合并连续重复的呼叫，哪条提示最可验证？~A robot repeats every call. Which prompt best specifies a testable fix?', '',
    ['给出连续去重的输入输出、空输入和保序要求~Specify adjacent repeats, input/output examples, empty input and order','帮我优化一下~Make it better','把所有重复的都删了就好~Remove every duplicate','自己决定怎么排队~Choose your own queue rules'],'写清目标、输入、约束、边界和验收示例。~Specify the goal, inputs, constraints, boundaries and acceptance examples.')
  fill('处方幻觉~Phantom prescription','AI 调试日志 · 最小复现~Debug log · reproduction','AI 称这个函数会返回两次叫号。你要在日志的“实际结果”栏填入什么整数？~The assistant predicts two calls. Enter the actual integer for the debug log.',
    'def calls(ids):\n    return len(set(ids))\nprint(calls([8, 2, 8, 1]))',['3'],'分开记录输入、预期、实际结果、假设、修改和复测。不要直接采信模型的预测。~Log input, expected and observed output, hypothesis, change and retest separately.')
  pick('隐私透视眼~X-ray privacy','脱敏 · 交叉验证~Redaction · verification','调试模型需要一条失败的预约记录。应该提供什么？~What should you send to a model to reproduce a booking bug?', '',
    ['同结构的虚构记录、错误栈和预期行为~A fictional record of the same shape, traceback and expected behavior','原始病历和密钥~Raw records and API keys','所有患者的姓名~Every patient name','只提供成功样例~Only working examples'],'用合成数据还原问题，再用边界测试核查建议。~Use synthetic inputs to reproduce the issue and verify suggestions with boundary tests.')
  fix('AI 给耳朵排了序~AI sorted my ears','回归测试 · 顺序~Regression · order','模型错误地整理了呼叫。仅压缩相邻的相同呼号，保留隔开的重复和原顺序。~An assistant sorted the calls. Collapse only adjacent duplicate IDs and keep the original order.',
    'def cure(calls):\n    out = []\n    for k in sorted(calls):\n        if k not in out:\n            out.append(k)\n    return out',[['[9, 9, 4, 9]','[9, 4, 9]'],['[]','[]'],['[1, 2, 2, 2, 1, 1]','[1, 2, 1]']],'扫描原序列，与最近保留的值比较。全局去重会丢失再次出现的呼号。~Scan in order and compare with the last retained ID. Global deduplication loses later calls.')
  code('机器人报喜不报忧~The optimistic bot','AI 日志核验 · 反例~Audit a test log','每条调试日志为 [预期值, 实际值]。返回所有不符记录的行号列表，从 1 起，保持顺序。空日志返回空列表。~Each debug record is [expected, actual]. Return the 1-based line numbers of mismatches in order. Return an empty list for an empty log.',
    'logs',[['[[2, 3], [5, 5], [4, 0]]','[1, 3]'],['[]','[]'],["[['ok','ok'],['x','y']]","[2]"],['[[0,0]]','[]']],'用 enumerate 追踪位置，对比预期与实测。~Use enumerate to track positions and compare each pair.')

  chapter(4,'断点与异常~Breakpoints & exceptions',7)
  pick('断点打喷嚏~Breakpoint sneezes','断点 · 单步进入~Breakpoint · step into','暂停在最后一行、尚未执行。要查看 inside 内部的局部变量，下一步选什么？~Paused before the last line. Which debugger command lets you inspect local variables inside the function?',
    'def inside(v):\n    air = v * 3\n    return air\nvolume = inside(7)',
    ['单步进入~Step Into','单步跳过~Step Over','直接继续到结束~Continue to the end','停止调试~Stop debugging'],'单步进入会沿调用进入函数。跳过会执行完整调用。~Step Into follows the function call. Step Over completes it as a unit.')
  fill('异常长出第二颗头~Double-headed error','try · except · finally','补全异常类型，只拦截小数文本不能直接转整数的错误。~Fill in the specific exception raised by converting decimal text directly to int.',
    "try:\n    int('6.7')\nexcept ____:\n    print('retry')\nfinally:\n    print('done')",['ValueError'],'格式错误触发 ValueError。无论是否异常，finally 都会执行。~Bad numeric text raises ValueError. The finally block runs either way.')
  fill('失踪的第四只脚~Missing fourth foot','IndexError · KeyError','探针访问了存在的键，但越过了列表末尾。写出异常类名。~The key exists but the probe passes the list boundary. Name the exception.',"feet = {'cat': [3, 1, 2]}\nfeet['cat'][3]",['IndexError'],'列表索引越界是 IndexError，缺少映射键才是 KeyError。~Out-of-range list indices raise IndexError. A missing key raises KeyError.')
  fix('除零式失重~Zero gravity','异常捕获 · 验证~Exception handling','修好配重仪。输入两个整数字符串，返回整除商。格式错误、None 或除数为零均返回 None。~Read two integer strings and return the floor quotient. Return None on malformed input, None or a zero divisor.',
    'def cure(a, b):\n    try:\n        return int(a) // int(b)\n    except IndexError:\n        return 0',[["'19', '3'",'6'],["'5','0'",'None'],["'bad','4'",'None'],["None,'7'",'None'],["'-8','3'",'-3']],'区分转换时的值错误、类型错误和运算时的零除错误。~Handle ValueError, TypeError and ZeroDivisionError separately or as a tuple.')
  code('气球脑压力报警~Balloon pressure alarm','20 分钟编码 · 异常与边界~20 min coding · edge cases','每口气是整数字符串。跳过无法转整数的项和负数，0 有效。返回有效项数和最大值组成的元组；无有效项返回 (0, None)。~Each puff is an integer string. Skip invalid entries and negatives. Zero is valid. Return (valid count, maximum), or (0, None) if no reading is valid.',
    'puffs',[["['4','bad','-8','0','13']",'(3, 13)'],["['-9','?']",'(0, None)'],['[]','(0, None)'],["['0','0']",'(2, 0)'],["[' 7 ','7','3.5']",'(2, 7)']],'只把转换放进 try。不要用真假值过滤 0，求最大值前检查是否为空。~Keep conversion inside try. Do not drop zero as falsy. Guard an empty maximum.')


  chapter(5,'分支与循环~Control flow',1)
  pick('星期一永动症~Endless Mondays','if · elif · and · 边界~if · elif · and · boundaries','冰冻指数正好落在两级交界。会显示什么？~An ice reading is right on the boundary. What is printed?',
    "frost, awake = 6, True\nif frost > 6 and awake:\n    print('A')\nelif frost >= 6:\n    print('B')\nelse:\n    print('C')",['B','A','C','AB'],'按顺序只执行首个成立的分支。~Only the first matching branch runs.')
  fill('跳格子膝盖~Hopscotch knee','range · break · continue','护士跳过禁区，遇到铃响就停。最后累积多少？~Skip the restricted tile and stop at the bell. Enter the final total.',
    'n = 0\nfor i in range(2, 15, 3):\n    if i == 5:\n        continue\n    if i > 10:\n        break\n    n += i\nprint(n)',['10'],'range 不含终点。continue 略过本轮，break 退出本层。~range excludes its stop. continue skips the current turn and break exits the loop.')
  fill('分身套娃~Nested clones','嵌套循环 · 循环变量~Nested loops','每个分身又生出一排小分身。计数器最终显示多少？~Each clone sprouts a row of smaller clones. What is the final count?',
    'n = 0\nfor i in range(1, 5):\n    for j in range(i):\n        if j % 2 == 0:\n            n += 1',['6'],'每层分别贡献 1、1、2、2。内层循环每次重新开始。~The rows contribute 1, 1, 2 and 2. The inner loop restarts each time.')
  fix('电梯只上不下~Elevator fever','while · 哨兵 · 终止条件~while · sentinel','按输入顺序累计步数。首次看到负数要立刻结束整段记录，0 是正常停顿。修复错误的循环条件。~Sum steps in order until the first negative entry. Zero is an ordinary pause. Fix the loop condition.',
    'def cure(steps):\n    total = 0\n    i = 1\n    while i < len(steps) and steps[i] > 0:\n        total += steps[i]\n        i += 1\n    return total',[['[1,0,8,-3,4]','9'],['[]','0'],['[-2,3]','0'],['[0,0,4]','4']],'先检查下标，再判定是否为非负数，保证每轮更新下标。~Check bounds first, accept zero and advance on every turn.')
  code('体温计猜谜~Thermometer riddles','猜数字 · 状态跟踪~Number guessing','目标是体温计藏的整数。依次猜测，小了记 L，大了记 H，猜中记 Y 并停止。返回拼接的记录串。~Guess the hidden integer in order. Append L for low, H for high, Y for correct and stop on a hit. Return the trace string.',
    'target, guesses',[['23, [12,40,23,23]',"'LHY'"],['4, [4,2]',"'Y'"],['12, []',"''"],['7,[12,2,9]',"'HLH'"]],'循环内比较目标。猜中后立即结束，不处理剩余猜测。~Compare each guess with the target. Ignore all guesses after a match.')

  chapter(6,'列表、元组与切片~Lists, tuples & slicing',3)
  pick('影子共用一颗心~Shared heartbeat','别名 · 浅拷贝 · insert~Aliasing · slicing · insert','以下哪个对象会受插入操作影响？~Which objects see the inserted element?',
    'pulse = [5, 8]\nshadow = pulse\nsnapshot = pulse[:]\nshadow.insert(1, 6)',
    ['pulse 和 shadow~pulse and shadow','只有 shadow~Only shadow','三个都变~All three','只有 snapshot~Only snapshot'],'赋值会共享同一列表，整段切片会复制外层列表。~Assignment aliases the list. Slicing copies the outer list.')
  fill('尾巴倒放症~Rewind tail','负索引 · 切片步长~Negative index · stride','给病人解读尾巴上的倒播信号。输入打印的字符串，不加引号。~Decode the reversed signal. Enter the printed text without quotes.',
    "signal = 'K9Q2M5L8N'\nprint(signal[-1:0:-3])",['N5Q'],'负步长向左，起点可取、终点不取。走过下标 8、5、2。~A negative stride visits indices 8, 5 and 2. The stop is excluded.')
  fill('脱节脊椎~Loose vertebrae','正步长 · 拼接 · 重复~Slices · repetition','写出最后显示的字符串。~What text appears?',
    "spine = 'fluorite'\nprint(spine[1:7:2] + spine[-2:] * 2)",['loitete'],'先取下标 1、3、5，再把末两字符重复两遍。~Take indices 1, 3 and 5, then repeat the final pair twice.')
  pick('元组石膏手~Tuple cast','元组 · 解包 · 不可变~Tuple unpacking','一只手也要装进元组，哪种写法能被单元素解包？~Which expression builds a tuple that unpacks into one item?', 'finger, = ____',
    ['(6,)','(6)','6','tuple(6)'],'单元素元组必须带逗号。元组不能对元素重新赋值。~A one-item tuple needs a comma. Tuple items cannot be reassigned.')
  fill('有头无尾的名字~Name tag amnesia','zip · enumerate · join','只给有搭档的人贴标签。写出打印结果。~Label paired items only. Enter the printed string.',
    "pairs = zip('RVB', [7, 4])\nout = [str(i)+k for i,(k,v) in enumerate(pairs, 3)]\nprint('/'.join(out))",['3R/4V'],'zip 在较短输入结束时停止。enumerate 的第二个参数给出起始编号。~zip stops with the shortest input. The second enumerate argument sets the first index.')
  fix('平均分失忆~Average amnesia','成绩列表 · sum · len~Grade list · aggregation','平均康复成绩忽高忽低。排除 None，保留零分，空结果返回 None，否则返回算术平均值。~Ignore missing grades but keep zero. Return None if empty, otherwise the mean.',
    'def cure(grades):\n    valid = [n for n in grades if n]\n    return sum(valid) / len(valid)',[['[0, None, 80]','40'],['[]','None'],['[None]','None'],['[2, 3]','2.5']],'明确用 is not None 过滤，避免对空列表求平均。~Filter with is not None and check for an empty list before division.')
  code('分数长了双胞胎~Twin grades','列表版成绩管理 · 并列~Gradebook · ties','康复考核成绩为非空或空的整数列表。返回最高分与所有并列最高的座号列表组成的元组。座号从 1 起。空表返回 (None, [])。~Return (top grade, list of all 1-based seats tied for top) for integer scores. Return (None, []) for an empty list.',
    'scores',[['[61,91,81,91]','(91,[2,4])'],['[]','(None,[])'],['[0]','(0,[1])'],['[7,6,7]','(7,[1,3])']],'先找最大值，再用 enumerate 收集位置。保留并列。~Get the maximum first. Use enumerate to collect every matching position.')

  chapter(7,'字典与集合~Dictionaries & sets',5)
  pick('病历重名症~Duplicate charts','dict · keys · values · items','一名患者重复挂号。哪个表达式返回字典的键值对视图？~One patient checked in twice. Which expression returns the key-value pairs view?',
    "visits = {'x': 1, 'z': 3}\nvisits['x'] += 1",['visits.items()','visits.keys()','visits.values()','list(visits)'],'键唯一。keys 看键，values 看值，items 提供键和值。~Keys are unique. items yields pairs, keys yields keys and values yields values.')
  fill('病号服碰撞~Gown collision','集合 · 差集与交集~Sets · intersection','两批病号服里，有多少种颜色只在其中一批出现？~How many distinct colours occur in just one of the two batches?',
    "a, b = set('redder'), set('green')\nprint(len((a | b) - (a & b)))",['3'],'并集减交集即对称差。重复字符只计一次。~Union minus intersection is the symmetric difference. Repetitions do not count.')
  fill('枕头分诊~Pillow triage','setdefault · 分组~setdefault · grouping','补上方法名。已有房间继续登记，新房间建空列表。~Fill the method name. Reuse existing rooms or create an empty list for a new one.',
    "bins = {}\nfor room, pillow in [('L',8),('R',4),('L',3)]:\n    bins.____(room, []).append(pillow)",['setdefault'],'setdefault 返回已存在的值，只在键缺失时写入默认值。~setdefault inserts the default only if the key is missing and returns the stored value.')
  fix('逗号型口吃~Comma stutter','清洗字符串 · 频数~Normalize · count','修复咳嗽标签计数。忽略首尾空白、大小写和两端的 !?，忽略空标签。返回字典。~Normalize cough tags by stripping outer whitespace, then !? at both ends. Lowercase and ignore empty tags. Return counts.',
    'def cure(tags):\n    counts = {}\n    for t in tags:\n        t = t.upper()\n        if t:\n            counts[t] = 1\n    return counts',[["[' HA!', 'ha?', 'Hm', '!!']","{'ha':2,'hm':1}"],["['X','?x!',' x ']","{'x':3}"],['[]','{}']],'逐项 strip、strip("!?")、lower，再用 get 的默认值累计。~Strip whitespace, strip punctuation, lowercase and increment with get.')
  code('记忆被覆盖~Overwritten memory','字典成绩簿 · 去重~Grade map · distinct IDs','档案是 [代号, 成绩] 组成的列表。每人只保留最高成绩，返回 (最高成绩字典, 达到 75 分的人数)。~Given [ID, mark] records, keep the best mark per ID. Return (best-mark dictionary, number of IDs scoring at least 75).',
    'records',[["[['u',70],['u',82],['v',75]]","({'u':82,'v':75},2)"],['[]','({},0)'],["[['q',64],['q',7]]","({'q':64},0)"],["[['b',86],['b',86]]","({'b':86},1)"]],'逐键比较新旧值，统计最终字典中的达标人数。~Compare per ID and count qualifying entries only after all updates.')


  chapter(8,'标准模块与正则~Standard modules & patterns',4)
  pick('幸运球过敏~Lucky ball allergy','random · sample · randint','双色抽签机要从 1 至 33 取 6 个不重复红球，再独立取一个 1 至 16 的蓝球。哪条表达式合规？~Draw six distinct red balls from 1–33 and independently one blue from 1–16. Which expression works?',
    'import random as r',['r.sample(range(1,34),6), r.randint(1,16)','r.choices(range(1,34),k=6), r.randint(1,16)','r.sample(range(1,33),6), r.randrange(1,16)','r.sample(range(33),6), r.randint(0,16)'],'sample 不放回。range 不含上界，randint 两端都包含。~sample draws without replacement. range excludes its stop. randint includes both ends.')
  fill('手环乱码~Bracelet static','string · ord · chr','手环只接受大写英文字母。写出打印结果。~The bracelet accepts uppercase ASCII letters. Enter the printed result.',
    "import string\nch = chr(ord('H') + 2)\nprint(ch if ch in string.ascii_uppercase else '?')",['J'],'ord 取码点，chr 转回字符。string 还提供 digits 和 punctuation。~ord reads a code point, chr restores a character. string also offers digits and punctuation.')
  fill('标签漏电~Leaky labels','re.findall · 捕获组~Regex · captures','扫描器提取所有 RX 后恰好两位数字的标签。按原序输入打印的文本。~Extract exactly two digits after RX with no trailing digit. Enter the printed text.',
    'import re\nline = "RX07.rx12 RX421 RX42"\nprint(":".join(re.findall(r"RX([0-9]{2})(?![0-9])", line)))',['07:42'],'分组只返回括号内的数字。负向前瞻排除多出的数字。~The capture returns digits only. Negative lookahead rules out longer numbers.')
  pick('圆形担架~Round stretcher','math · sqrt · ceil','长方形病床的对角线需多少个整米的保护套？宽和长都以米计。~How many whole metres of padding cover the diagonal of a rectangular bed? Dimensions are in metres.',
    'import math\nw, h = 2, 3',['math.ceil(math.sqrt(w*w + h*h))','math.floor(w + h)','round(w * h)','math.sqrt(w + h)'],'先计算斜边，再向上取整，不能少买。~Use the hypotenuse and round upward to cover the whole length.')
  fix('正则抽筋~Regex cramps','re · 过滤与提取~re · extraction','从文本的任意位置提取全部连续数字串，保留前导零，返回字符串列表。~Extract every run of ASCII digits anywhere in the text as a list of strings. Keep leading zeros.',
    "import re\ndef cure(text):\n    runs = []\n    while text:\n        m = re.match('[0-9]', text)\n        if m:\n            runs.append(m.group(0))\n            text = text[1:]\n        else:\n            text = text[1:]\n    return runs",[["'A04 x9 q17'","['04','9','17']"],["'88a4'","['88','4']"],["'cat'",'[]']],'匹配连续数字后，要一次跳过整段，group(0) 可以取到完整匹配。~After a match, skip the whole run. Use group(0) for its full text.')
  code('分期付款的胃~Stomach on instalments','贷款计算 · 幂运算~Loan payments','设备贷款本金 P，月利率 r，期限 n 个月。等额月供为 P*r/(1-(1+r)**(-n))。零利率时平摊，n 不为正时返回 None。结果四舍五入到最接近的整数元。~Monthly payment is P*r/(1-(1+r)**(-n)). Split evenly at zero monthly interest. Return None for n ≤ 0, otherwise round to the nearest whole unit.',
    'P, r, n',[['1800,0,6','300'],['1000,0.01,2','508'],['2400,0.02,12','227'],['640,0,0','None']],'先排除无效期限，再区分零利率和复利。~Check the term before the zero-interest and compound branches.')

  chapter(9,'函数与高阶函数~Functions & higher order',6)
  pick('借来的手臂~Borrowed arm','参数传递 · 重新绑定~Mutation vs rebinding','病人的随身列表会变成什么？~What is left in the caller’s list?',
    "def patch(xs, dose=2):\n    xs.append(dose)\n    xs = [0]\nkit = [9]\npatch(kit)\nprint(kit)",['[9, 2]','[0]','[9]','[0, 2]'],'append 改的是原对象，局部变量重新绑定不影响调用者。~append mutates the shared object. Local rebinding does not change the caller’s variable.')
  fill('三倍回声~Triple echo','lambda · map · filter','对奇数呼叫做三倍放大。最后总和是多少？~Amplify odd signals threefold. What total is printed?',
    'xs = [0, 3, 6, 7]\nf = lambda x: x * 3\nprint(sum(map(f, filter(lambda x: x % 2, xs))))',['30'],'filter 保留符合条件的值，map 逐一变换，sum 汇总。~filter selects, map transforms and sum combines.')
  fill('默认剂量漂移~Dose drift','默认参数 · 关键字~Default & keyword arguments','写出返回值。~Enter the return value.',
    'def pulse(x, repeats=3, rest=5):\n    return x * repeats + rest\nprint(pulse(4, rest=2))',['14'],'关键字实参按名称绑定，repeats 使用默认值。~Named arguments bind by name. repeats uses its default.')
  fix('急诊叫号逆行~Queue reversal','sorted · key · 降序与并列~Sort keys · ties','[代号, 严重度] 按严重度降序，同级按代号升序。返回新列表。~Sort [ID, severity] by descending severity, then ascending ID. Return a new list.',
    'def cure(queue):\n    key = lambda p: (p[1], p[0])\n    return sorted(queue, key=key)[:1]',[["[['a',2],['z',4],['b',4]]","[['b',4],['z',4],['a',2]]"],["[['c',1],['a',1]]","[['a',1],['c',1]]"],['[]','[]']],'构造主关键字取负、次关键字保持原样的元组。~Use a tuple with a negated primary key and unchanged secondary key.')
  code('梦游加班费~Sleepwalker payroll','薪资计算 · 函数复用~Payroll · reuse','给每位梦游医生算周薪。每人至多 36 小时按时薪计，多出部分按双倍，负工时按零。按输入顺序返回工资列表。~Compute a pay list in input order. Pay the first 36 hours at base rate and the rest at double rate. Negative hours count as zero.',
    'hours, rate',[['[12,36,40], 5','[60,180,220]'],['[-4,0,37],10','[0,0,380]'],['[],40','[]'],['[50,4],2','[128,8]']],'可以写一个单人计薪函数，再映射到全部工时。~A helper for one shift can be mapped over the list.')

  chapter(10,'模块化与项目设计~Modules & project design',7)
  pick('进口就开刀~Import-time surgery','import · 主入口~Module entry point','救护车启动时会 import siren。希望导入时只获得函数，单独启动 siren.py 才响铃。应把响铃调用放在哪里？~An ambulance imports siren. It should get functions silently, with a bell only on direct execution of siren.py. Where does the bell call belong?',
    'def ring():\n    print("ding")',['模块名匹配脚本入口时执行的分支~A branch checking the module name against the script entry name','模块顶层无条件调用~An unconditional call at module level','其他模块导入它时执行的分支~A branch triggered by imports','函数的默认参数表达式中~A default argument expression'],'直接运行脚本时模块名 __name__ 取值为 __main__，作为库导入时通常是模块的名称。~The script name is __main__ on direct execution. Imported modules usually use their module name.')
  pick('大作业无限膨胀~Project bloat','选题 · 模块边界~Project scope','实习生只有一周。哪份选题有清楚的交付边界，便于拆分与验收？~Interns have one week. Which project has a testable scope?',
    '', ['读取模拟候诊表，校验并汇总等待时间，输出图表及测试~Read mock queues, validate, summarize waits, deliver a plot and tests','做一个万能智慧医院~Build an all-purpose smart hospital','先堆功能，最后决定输入~Add features before defining inputs','所有逻辑写成一个交互循环~Put everything in one interactive loop'],'定义数据来源、最小成果、接口和验收条件，再拆模块。~Agree on input, deliverables, interfaces and tests before splitting modules.')
  fill('调用栈打结~Knotted call stack','跨模块跟踪 · 返回~Call stack · returns','断点暂停在 scale 的 return 行。单步跳出后，调用者收到什么整数？~Pause on the return in scale. Which integer goes back to its caller when you step out?',
    'def scale(v):\n    return v * 4\ndef readout(x):\n    y = scale(x + 1)\n    return y - 3\nreadout(5)',['24'],'先跟踪实参和被调函数的返回值，再继续调用者后续计算。~Track arguments and the callee’s return before the caller resumes.')
  fix('模块失联~Lost return','封装 · 纯函数~Encapsulation · pure functions','校正器要把列表中每项减 2，返回完整的新列表，不能只打印。~Subtract 2 from each item. Return a complete list instead of printing.',
    'def adjust(x):\n    print(x - 2)\n\ndef cure(xs):\n    return [adjust(x) for x in xs[1:]]',[['[9,2]','[7,0]'],['[0]','[-2]'],['[]','[]']],'显示值和返回值用途不同。模块接口应明确返回数据。~Display and return are separate operations. Specify what each helper returns.')
  code('手术室一锅粥~Spaghetti surgery','作业重构 · 函数分解~Refactoring','把管道拆成 clean(xs) 和 cure(xs)。clean 返回保留非负整数的列表，cure 调用它，返回 (有效数, 有效值总和)。输入只含整数。两个函数都会被测试。~Write clean(xs) to retain nonnegative integers, then call it from cure(xs) to return (count, total). Inputs are integers. Both functions are tested.',
    'xs',[['[1,-3,7,0]','(3,8)'],['[-9,-6]','(0,0)'],['[]','(0,0)'],['[5,0,-1]','[5,0]','clean'],['[-3,9,2]','[9,2]','clean']],'把清洗与汇总拆开，让每个接口能独立复测。~Separate cleaning from aggregation so each interface can be tested independently.')


  chapter(11,'文件与交互~Files & interaction',6)
  pick('档案袋吞行~Hungry file bags','CSV · 引号与编码~CSV · quoting and encoding','问卷备注中可以包含逗号。怎样读取才能保留整条备注？~Survey notes may contain commas. Which method keeps quoted notes intact?',
    'with open("ward.csv", encoding="utf-8", newline="") as f:\n    rows = ____',
    ['list(csv.DictReader(f))','f.read().split(",")','list(f.read())','f.readline().split()'],'已导入 csv 时，DictReader 使用首行为列名，并识别引号。with 负责关闭文件。~With csv imported, DictReader reads headers and respects quotes. with closes the file.')
  fill('口袋里的病历~Pocket charts','JSON · loads / load','已有 JSON 文本，不是文件对象。补一个方法名，还原字典。~Given JSON text rather than an open file, fill in the method that returns a dictionary.',
    'import json\nrecord = json.____(\'{"ward": "cloud"}\')',['loads'],'loads 读字符串，load 读文件。dumps 返回文本，dump 写入文件。~loads reads text and load reads a file. dumps returns text and dump writes a file.')
  pick('笔尖漏写症~Leaky pen','JSON · dump · 文件模式~JSON · writing files','要将本轮问卷完整覆盖到已打开的 UTF-8 文本文件中并保留中文。已导入 json，哪条正确？~Overwrite a UTF-8 survey file with one JSON document retaining non-ASCII text. Choose a valid call.',
    "with open('survey.json', 'w', encoding='utf-8') as f:\n    ____",['json.dump(data, f, ensure_ascii=False)','json.load(data, f)','json.dumps(f, data)','f.read(data)'],'w 重写文件。dump 接收对象和可写文件。~Mode w overwrites. dump takes an object and writable file.')
  fill('点点恐惧症~Dot anxiety','文件名 · rsplit · lower~Filename parsing','档案名可以有多个点，写出程序打印的扩展名，不带点。~A chart name may contain several dots. Enter the printed extension without a dot.',
    "path = 'orbit.lab.night.TXT'\nstem, ext = path.rsplit('.', 1)\nprint(ext.lower())",['txt'],'split 从左侧开始拆分，rsplit 可从右侧限制一次，保留主文件名里的点。~split starts on the left. Use one right split with rsplit to preserve other dots.')
  fix('问卷刻度漂移~Survey drift','问卷校验 · 异常~Survey validation','只保留可转整数且在 1 到 5（含）之间的文本评分。跳过无法转换的内容。~Keep text ratings convertible to integers from 1 through 5. Skip malformed text.',
    'def cure(texts):\n    out = []\n    for t in texts:\n        try:\n            n = int(t)\n        except KeyError:\n            continue\n        if 1 < n < 5:\n            out.append(n)\n    return out',[["['1','2','5','0']",'[1,2,5]'],["['x','3','6']",'[3]'],['[]','[]'],["['?','1','9']",'[1]']],'检查转换错误的种类，并逐个核对两端边界。~Check the conversion exception and both inclusive boundaries.')
  code('反馈回音洞~Echo chamber','20 分钟 Debug · JSON 问卷~20 min debugging · JSON survey','问卷统计器漏计了重复回答且遇到坏行会崩溃。每行是独立 JSON 文本。仅统计含 vote 键且值为 yes 或 no 的字典，忽略其他行，返回 (yes 数, no 数)。可重写程序。~The survey crashes on bad lines and loses repeat votes. Each line is JSON. Count only dictionaries whose vote is yes or no. Ignore everything else. Return (yes count, no count). Rewriting is allowed.',
    'lines',[[`['{"vote":"yes"}','oops','{"vote":"yes"}']`,'(2,0)'],[`['[]','{}','{"vote":"no"}','null']`,'(0,1)'],["['not json']",'(0,0)'],[`['{"vote":"no"}','{"vote":"yes"}','{"vote":"?"}']`,'(1,1)']],'逐行解析，先判断是否为字典，再读取选项。异常只应影响当前一行。~Parse each line, check for a dictionary and inspect vote. A single bad line must not end the batch.')
  cases.at(-1).source='import json\ndef cure(lines):\n    yes = no = 0\n    for row in lines:\n        v = json.loads(row)["vote"]\n        if v == "yes":\n            yes = 1\n        else:\n            no += 1\n    return yes, no'

  chapter(12,'数据清洗与可视化~Data & visualization',3)
  pick('依赖缺氧~Missing imports','pip · pandas · matplotlib','哪条命令把表格、Excel 引擎和绘图库装到当前 python 的环境？~Which command installs the data, Excel and plotting packages in the current Python environment?',
    '', ['python -m pip install pandas openpyxl matplotlib','python import pandas','pip read_excel matplotlib','python -m install pd plt'],'在终端使用对应解释器的 pip，随后在代码里导入。~Use pip through the intended interpreter in a terminal, then import in code.')
  fill('化验单透视~Sheet vision','DataFrame · info · head','已用 pd.read_excel 读取表格。要快速查看各列类型及非空数量，补上方法名。~After reading Excel, fill the method that describes column types and non-null counts.',
    "mist = pd.read_excel(io='mist.xlsx')\nprint(mist.head(3))\nmist.____()",['info'],'head 查看样本，info 给出概况；CSV 对应 pd.read_csv。~head previews rows, info summarizes columns. CSV files use pd.read_csv.')
  pick('失踪的零号床~Vanishing bed zero','isnull · dropna · fillna','床号缺失的行应删除，温度缺失时只填入 0。哪种处理能避免误删？~Drop rows missing a bed ID and replace missing temperatures with zero. Which operation avoids over-deletion?',
    "beds = pd.read_csv('beds.csv')",["beds.dropna(axis=0, subset=['bed']).fillna({'temp':0})","beds.dropna().fillna(0)","beds.fillna(0).dropna()","beds.isnull().sum()"],'用 isnull().sum() 查看缺失，再按指定列删行和填值。~Inspect missing counts with isnull().sum(). Restrict row removal to the required column.')
  fill('记忆向前滚~Rolling memory','ffill · bfill · pd.NA','缺测读数先沿用上一个有效值，开头仍空的再用后值补齐。最终下标 2 处是多少？~Carry earlier observations forward, then fill leading gaps from later values. What is at index 2?',
    's = pd.Series([pd.NA, 8, pd.NA, 21])\nprint(s.ffill().bfill().iloc[2])',['8'],'ffill 取前值，bfill 取后值。先后顺序很重要。~ffill carries earlier values, bfill uses later ones. Order matters.')
  pick('克隆腕带~Clone bands','drop_duplicates · subset','同一腕带每天可能出现多次。日志最上方是最新记录，选出能保留每只腕带每天最新状态的参数组合。~Newest logs come first. Keep the most recent status per wristband per day. Choose the right pair of arguments.',
    "logs.drop_duplicates(____)",["subset=['day','band'], keep='first'","subset=['band'], keep='last'","subset=['day'], keep='first'","subset=['day','band'], keep=False"],'联合键决定重复范围，keep 必须与日志的时间方向相配。~Choose a composite key and a keep policy matching time order.')
  fill('日期穿越~Time travel','to_datetime · astype','要把不可识别的日期转成 NaT 而不中断。填 errors 的字符串内容，不加引号。~Turn invalid dates into NaT without stopping. Enter the errors option without quotes.',
    "stamp = pd.to_datetime(raw_stamp, errors='____')\nlabels = beds.room.astype(str)",['coerce'],'coerce 将非法日期转为 NaT。astype 用于显式转换列类型。~coerce produces NaT. astype explicitly converts a column.')
  pick('双重门禁~Double gate','loc · 多条件筛选~loc · boolean masks','同时满足病区是 P 且读数大于 8 的行，只要 tag 列。选正确表达式。~Select only tag for rows in ward P with a reading above 8.',
    '',["df.loc[(df.ward=='P') & (df.v>8), 'tag']","df.loc[(df.ward=='P') and (df.v>8), 'tag']","df.loc[(df.ward=='P') | (df.v>8), 'tag']","df.loc['tag', df.v>8]"],'Series 逐项逻辑使用带括号的条件和 &，loc 先行后列。~Use parenthesized elementwise conditions with &. loc selects rows, then columns.')
  fill('均值冒充总数~Average impostor','groupby · sum · mean · max','按楼层计算每层最高振幅并由高到低排列。填聚合方法名。~Rank floors by peak amplitude, highest first. Fill in the aggregation method.',
    "g = scans.groupby('floor')['amp']\nprint(g.min(), g.mean(), g.sum())\npeaks = g.____()\nprint(peaks.sort_values(ascending=False))",['max'],'sum 汇总、mean 求均值、max 取最大。ascending=False 降序。~sum totals a group, mean averages it, max finds its peak. False sorts descending.')
  fill('图纸多出一列~Phantom column','to_csv · to_excel','导出两种文件，都不要写出默认行索引。两处相同，填布尔值。~Export both formats without the row index. Fill the same Boolean twice.',
    "df.to_csv('echo.csv', index=____)\ndf.to_excel('echo.xlsx', index=____)",['False'],'index=False 省略行索引。写 Excel 需要适配的引擎。~index=False omits the index. Excel output needs an appropriate engine.')
  pick('折线脱轨~Off-track lines','Matplotlib · 趋势与分类~Matplotlib · trend vs category','想展示逐日变化，再比较不同病室总量。哪套图形搭配合理？~Show a daily trend and then compare room totals. Choose the best pairing.',
    "fig, (a, b) = plt.subplots(1, 2)",["a.plot(days, levels, marker='o', linestyle='--')  /  b.bar(rooms, totals, color='teal')","a.bar(rooms, totals)  /  b.plot(days, levels)","plt.show()  /  plt.grid()","plt.xlabel('day')  /  plt.ylabel('level')"],'折线强调时间趋势，可设置线型和点标。柱形图比较类别，可调整颜色。~Lines show trends with markers and line styles. Bars compare categories and support colour.')
  fill('标签转脖子~Twisted tick labels','标题、坐标轴、网格与布局~Titles, axes & layout','横坐标日期太密。填入将刻度标签旋转 35 度的关键字名。~Date labels overlap. Which keyword rotates tick labels by 35 degrees?',
    "ax.set(title='Rounds', xlabel='day', ylabel='visits')\nplt.xticks(____=35)\nax.grid(alpha=.3)\nfig.tight_layout(pad=2)\nplt.show()",['rotation'],'rotation 改变方向。网格透明度由 alpha 控制，tight_layout 减少文字裁切。~rotation changes orientation. alpha controls grid opacity and tight_layout reduces clipping.')
  pick('冷库里的方块怪~Cold storage squares','rcParams · 字体与负号~Fonts & minus signs','同一张冷库温度图换电脑后，标题里的汉字和零下温度的符号都变成方块。先检查什么？~On a different computer, the same freezer chart shows boxes for Chinese titles and subzero signs. What should you check first?',
    '', ['本机可用字体、字体覆盖范围和刻度负号的配置~Installed fonts, glyph coverage and tick minus settings','温度列的平均值和单位~Mean and units of the temperature column','折线颜色和图例位置~Line colour and legend position','纵轴数值的排列顺序~Ordering of axis values'],'在 rcParams 中选用已安装且覆盖所需字符的字体。同时核对坐标轴的 Unicode 负号设置。~In rcParams choose a font covering the required glyphs. Also check Unicode minus support on the axes.')
  fix('数据吞掉了零~The missing zero','缺失值 · 单列清洗~Missing values','传感器读数由整数及 None 组成。只丢弃 None，把负值修正为 0，保持位置顺序。~A sensor sends integers and None. Drop only None, clamp negatives to zero and preserve order.',
    'def cure(xs):\n    out = []\n    for x in xs:\n        if not x:\n            continue\n        out.append(abs(x))\n    return out',[['[0,7,None]','[0,7]'],['[-7,6]','[0,6]'],['[None,-2,0,2]','[0,0,2]']],'缺失值和测得零不同。绝对值会把负数变为正数。~Zero is a reading. Absolute value turns negative values positive.')
  code('重复心跳回收站~Echo recycling','清洗管道 · 分组汇总~Clean and aggregate','用基础 Python 实现表格处理逻辑。每行 [传感器, 分钟, 读数]。忽略 None 读数，再按 (传感器, 分钟) 去重，保留最后一条有效读数。按传感器返回合计字典。~Use core Python for rows of [sensor, minute, value]. Drop None readings, keep the last valid value per (sensor, minute), then return totals per sensor.',
    'rows',[["[['L',2,1],['L',2,7],['R',3,0]]","{'L':7,'R':0}"],["[['Q',1,4],['Q',2,6],['Q',1,None]]","{'Q':10}"],["[['X',3,None]]",'{}'],['[]','{}']],'先按双字段键更新有效记录，再从去重结果中进行第二层分组。~Update valid rows by a two-field key before aggregating by sensor.')

  chapter(13,'HTTP、API 与爬虫~HTTP, APIs & crawling',2)
  pick('请求打了死结~Tangled requests','HTTP · GET · params','只读接口要求页号参数和三秒超时。选出正确用法。~A read-only endpoint needs a page query parameter and a three-second timeout.',
    "url = 'https://example.invalid/rounds'",["requests.get(url, params={'page':2}, timeout=3)","requests.post(url, json={'page':2})","requests.get(url, page=2)","requests.get(url, timeout=0)"],'GET 查询使用 params。POST 常用于提交。timeout 限制等待。这里使用本地模拟数据。~Use params for a GET query. POST commonly submits data. timeout limits waiting. All records here are local fixtures.')
  fill('响应变成一团雾~Foggy response','Requests · HTTPError · JSON','要在解析前检查 HTTP 错误状态。请填方法名。~Check for HTTP failures before decoding. Enter the method name.',
    "r = requests.get(url, timeout=4)\nr.____()\nrows = r.json().get('rows', [])",['raise_for_status'],'先识别错误状态，再处理 JSON 解码错误、超时和连接错误。~Check status before decoding. Handle malformed JSON, timeouts and connection failures.')
  pick('网络爬虫晕车~Carsick crawler','爬虫 · HTML · 请求频率~Crawling · HTML · pacing','要汇总公开公告的标题。哪条路线更可靠、合规？~How should a crawler collect titles from permitted public bulletins?',
    '', ['遵守站点规则和限速，优先官方 API，缺字段时跳过~Respect site rules and limits, prefer an official API, skip missing fields','把 HTML 当成 JSON 直接解码~Decode HTML as JSON','每毫秒反复抓同一页~Request the same page every millisecond','遇到禁止访问继续请求~Keep requesting after access is denied'],'遵守 robots 与服务条款，处理非成功状态、空结果和分页终点。~Respect robots and site terms, handle errors, empty pages and pagination limits.')
  fill('公告栏打喷嚏~Sneezing bulletin','HTML · CSS 选择器~HTML · CSS selectors','离线 HTML 已经交给 BeautifulSoup。填写选择器，只选择 class 为 notice 的 a 标签。~Offline HTML is parsed with BeautifulSoup. Fill the CSS selector for links with the class notice.',
    "for a in soup.select('____'):\n    print(a.get_text(strip=True))",['a.notice'],'点号表示类名。只处理获准访问的页面，不能假定链接一定存在。~A dot denotes a class. Parse only permitted pages and handle missing links.')
  fix('状态码发烧~Status fever','HTTP 状态 · 缺失字段~HTTP status · missing data','模拟 (状态码, 字典) 响应。只在 200 至 299 时读取 count。字段缺失或状态异常返回 0。~For a mock (status, dictionary), read count only for 200–299. Return zero for missing keys or other statuses.',
    'def cure(status, body):\n    if status == 200:\n        return body["count"]\n    return 0',[["201, {'count':8}",'8'],["200, {}",'0'],["404, {'count':9}",'0'],["299, {'count':4}",'4'],["300, {'count':2}",'0']],'检查完整的成功区间，并为缺失字段提供默认值。~Check the entire success interval and give missing keys a default.')
  code('分页迷路~Lost in pagination','离线 API · JSON 解析与去重~Mock API · parsing & deduplication','每页是 JSON 对象文本，rows 是整数 ID 列表。按首次出现的顺序合并去重；rows 缺失或为空即停止。返回 ID 列表。可 import json。~Each page is a JSON object string with a rows array of integer IDs. Merge unique IDs in first-seen order. Stop at an absent or empty rows field. Return a list. You may import json.',
    'pages',[[`['{"rows":[3,8]}','{"rows":[8,5]}']`,'[3,8,5]'],[`['{"rows":[1,1]}','{}','{"rows":[9]}']`,'[1]'],['[]','[]'],[`['{"rows":[]}','{"rows":[7]}']`,'[]']],'用 json.loads 解析一页。用集合记录已见值，用列表保持原序。~Decode each page with json.loads. Use a set for membership and a list for order.')

  const more=typeof AdditionalCases==='undefined'?require('./more'):AdditionalCases
  for(const c of more){
    weeks[c.week-2].cases.push(c)
    cases.push(c)
  }
  const index=new Map(cases.map(c=>[c.id,c]))
  const find=id=>index.get(id)
  const campus=site=>weeks.slice(site*3,site*3+3)
  const text=(s,en=false)=>s.split('~')[en?1:0]||s.split('~')[0]
  return {weeks,cases,find,campus,text}
})()
if(typeof module!=='undefined')module.exports=Curriculum
