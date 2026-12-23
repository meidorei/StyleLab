// The original snapshot is immutable. Reapply these assessments only to untouched opinions.
const rechecks=new Map(`
minimal|耳机占据主画面，换色和放大都直接作用在耳罩上。试过先加入石墨黑再看雾蓝，购物袋仍保留石墨黑，直到主动更换。
alipay|付款条码与收款方码一眼能区分。模拟收款后，回执写明前后余额，返回再切付款也没有重复记账。
clay|每一天都是一块带天气表情的软键。选一天看分时雨量，加入日历后还能从计划返回，适合比较几天的出行条件。
ink|横拖画卷时山脊和题字交替出现。落印后翻到另一卷，再点藏印，能回到当时的位置，印章也在原处。
terminal|命令、输出和下一行输入都沿同一条左边线排列。连续运行后可回看上一条输出，适合练习简短命令。
pop|大画格先发声，两个小格接续。单独改了两格的拟声词，连读后返回，三格的字和构图仍能继续编辑。
aurora|圆心同时承担开始、暂停和呼吸提示。练习中节奏选项隐去，暂停能改节奏，重置后轮次和光环一起回到起点。
isometric|加号跟着顶层走，楼板展开后能辨认每层用途。加建后改了二层再合拢，楼层索引和模型仍对应。
holo|把反光带扫过暗纹才解锁核验，让镭射材质参与了操作。主场验过后切到夜场，两张票的记录分开保留。
memphis|印章、网格和帆布袋之间的关系很直观。把星形印到空格，套到袋上再选时段，图案仍是刚才排好的那一版。
luxury|瓶盖揭开后才出现前中后调，金属样片也能选香。抽出两张试香纸再移走一张，另一款仍可对照。
aero|草坡、积云和漂浮气泡组成一整幅桌面。切到下雨、戳破水泡再收起工具，画面保持选择，能继续调光。
paper|纸层之间的阴影把山谷分出了前后。屋窗可以直接点亮，日暮和星夜分开存构图，切回后能接着摆。
artdeco|扇形座席和金箔请柬都沿舞台中轴展开。选两座、出票、盖章再改座，两个座号都还在。窄屏改用较浅的弧线，方便点选。
german|调谐刻度、指针和实物旋钮占据主要空间。把频率调到 98.8 再存台，切走后能用预置键准确调回。
liquid|镜片边缘高光和局部放大一起移动。切换倍率后换到另一张样图，镜片仍停在原来的位置，方便对照。
m3|花瓣盘里只留时间和当前模式，调时键按需展开。把短休改为六分钟再开始和暂停，专注时长仍然独立。
noir-neon|两块招牌各自控制巷子里的光和倒影。把两组灯光分别存进 A、B，再切回 A，招牌和雨量一起恢复。
acid|十字控制花瓣的变形和错色，节拍键改变构图。收录一帧再换拍，点缩略图能回到先前的振幅与配色。
nouveau|月份跟着花枝排成弧线，花心可以翻看花笺。收录秋菊后切到早春，再从标本册点秋菊，会回到对应花期。
cyber-grid|接线直接发生在霓虹节点之间。走过 A 和 D 接通输出后，拆掉末段就能重接，发光路径与下方文字同步。
grey|标号沿引线指向网孔、旋钮和紧固件。固定网罩与旋钮后能并排比较微孔和滚花，机身上的选择仍然清楚。
swiss-edit|超大刊名压住照片边缘，窄边栏留给图注。试了换裁切和选入两张底片，进入入选集后仍可核对各自的版式。
uber|路线占据首屏，上车点和车型都能直接改。模拟接驾时车标沿路靠近，返回改点后，刚选的车型仍然保留。
`.trim().split('\n').map(line=>line.split('|')));
function latestAssessment(row){
  if(!rechecks.has(row.id))return row;
  return {...row,choice:'保留',direction:instances.get(row.id).title,note:rechecks.get(row.id)};
}
function savedAssessment(item){
  const original=codexReport?.items.find(row=>row.id===item.id);
  return original&&['choice','note','direction'].every(key=>item[key]===original[key])?latestAssessment(item):item;
}
