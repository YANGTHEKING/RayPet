export const statDefs = [
  { key: 'vocal', label: '歌力', icon: 'note', tone: '#69d6ff' },
  { key: 'inspiration', label: '灵感', icon: 'spark', tone: '#9b8cff' },
  { key: 'mood', label: '舞台氛围', icon: 'star', tone: '#ffd36a' },
  { key: 'heat', label: '粉丝热度', icon: 'heart', tone: '#ff8ca8' }
];

export const spots = [
  {
    id: 'practice',
    label: '练歌房',
    short: '练声',
    asset: 'spot-practice-room',
    stat: 'vocal',
    style: 'healing',
    x: '9%',
    y: '41%',
    feedback: [
      '小光Ray把尾音收得很稳，窗边的星灯跟着亮了一下。',
      '练歌房里传来一小段清唱，海风都安静下来。',
      '她在高音区试了第二遍，麦克风旁的水晶轻轻发光。'
    ],
    repeatFeedback: '小光Ray揉了揉嗓子，决定把一点时间留给海风。'
  },
  {
    id: 'seaside',
    label: '海边',
    short: '采风',
    asset: 'spot-seaside',
    stat: 'inspiration',
    style: 'starsea',
    x: '31%',
    y: '47%',
    feedback: [
      '海面闪过一串像旋律一样的光点，新的开场想法出现了。',
      '浪花把一小段节奏推上岸，像是星海寄来的提示。',
      '远处的船灯排成了副歌的形状，灵感被轻轻接住。'
    ],
    repeatFeedback: '海风已经给了很多答案，剩下的要等夜色帮忙。'
  },
  {
    id: 'prop',
    label: '道具店',
    short: '布景',
    asset: 'spot-prop-shop',
    stat: 'mood',
    style: 'burning',
    x: '50%',
    y: '40%',
    feedback: [
      '店主拿出一盏星星灯，舞台的边缘立刻有了温度。',
      '新的应援物被放进箱子里，今晚的打 call 会更亮。',
      '蓝白缎带和小黄星被扎在一起，像一束会唱歌的光。'
    ],
    repeatFeedback: '道具箱已经很满了，再多一点就会挡住舞台动线。'
  },
  {
    id: 'wall',
    label: '留言墙',
    short: '读信',
    asset: 'spot-message-wall',
    stat: 'heat',
    style: 'narrative',
    x: '66%',
    y: '45%',
    feedback: [
      '有人写下“今晚也会听到最后”，纸条被贴在最显眼的位置。',
      '留言墙多了一张手绘星星，旁边写着“你唱的时候海也在发光”。',
      '后援小助手整理了今天的来信，粉丝热度悄悄升高。'
    ],
    repeatFeedback: '留言已经读到眼眶发热，先把这份心情带去舞台吧。'
  },
  {
    id: 'record',
    label: '唱片小屋',
    short: '选曲',
    asset: 'spot-record-cabin',
    stat: 'inspiration',
    style: 'denpa',
    x: '84%',
    y: '43%',
    feedback: [
      '旧唱片转了一圈，电波感的间奏突然变得很可爱。',
      '唱片小屋的木门吱呀一声，像给今晚的歌单打了拍子。',
      '一张封套里的星尘掉出来，新的曲风组合被记下。'
    ],
    repeatFeedback: '今天的唱片已经翻得够多了，下一首该让舞台回答。'
  }
];

export const styles = [
  { id: 'healing', label: '治愈', asset: 'style-healing', stat: 'mood' },
  { id: 'burning', label: '燃系', asset: 'style-burning', stat: 'heat' },
  { id: 'denpa', label: '电波', asset: 'style-denpa', stat: 'inspiration' },
  { id: 'narrative', label: '叙事', asset: 'style-narrative', stat: 'vocal' },
  { id: 'starsea', label: '星海', asset: 'style-starsea', stat: 'inspiration' }
];

export const supportItems = [
  {
    id: 'starDust',
    label: '应援星尘',
    asset: 'item-star-light',
    stat: 'mood',
    bonus: 1,
    cost: 120,
    initialCount: 3,
    effectLine: '应援星尘在开场前铺好星光，舞台氛围更稳了。'
  },
  {
    id: 'starBouquet',
    label: '星光花束',
    asset: 'item-message-flower',
    stat: 'heat',
    bonus: 1,
    cost: 180,
    initialCount: 2,
    effectLine: '星光花束被放在舞台边，弹幕回应更热烈了。'
  },
  {
    id: 'energyDrink',
    label: '活力饮料',
    asset: 'item-energy-drink',
    stat: 'vocal',
    bonus: 2,
    cost: 160,
    initialCount: 1,
    effectLine: '活力饮料让开场前的状态恢复，歌力获得额外加成。'
  },
  {
    id: 'glowStick',
    label: '应援光棒',
    asset: 'item-glow-stick',
    stat: 'heat',
    bonus: 2,
    cost: 140,
    initialCount: 4,
    effectLine: '应援光棒在副歌前亮起，粉丝热度被推高。'
  }
];

export const lightingThemes = [
  { id: 'aurora', label: '极光蓝', stat: 'inspiration' },
  { id: 'sunrise', label: '晨星金', stat: 'heat' },
  { id: 'crystal', label: '冰晶白', stat: 'vocal' },
  { id: 'starlit', label: '星海夜', stat: 'mood' }
];

export const wallMessages = [
  '今天也会在弹幕里等开场。',
  '小光Ray唱到副歌的时候，光之海湾真的会变亮。',
  '请把这束留言花放在舞台左边，那里最容易被镜头扫到。',
  '如果今晚唱星海风格，我会把应援棒调成蓝色。',
  '练歌辛苦了，记得喝水，也记得相信自己的尾音。',
  '第一次听她唱歌的时候，我以为是海风路过耳机。',
  '今天的目标：让全场一起安可。',
  '后援小助手辛苦啦，舞台交给你们一定没问题。',
  '别怕冷场，我们会把弹幕铺满。',
  '唱片小屋那张蓝色封套，感觉很适合今晚。'
];

export const bulletComments = [
  '开场这个灯光好会',
  '今晚的海风声像伴奏',
  '应援棒已经亮起来了',
  '小光Ray这一句好稳',
  '星海味出现了',
  '刚刚那个停顿好漂亮',
  '今天的舞台像一颗水晶',
  '治愈感拉满',
  '燃起来了燃起来了',
  '电波段落也太可爱',
  '这首接得很顺',
  '留言被读到了！',
  '我宣布这里是光之海湾主会场',
  '尾音记入回忆卡',
  '今晚适合循环播放',
  '这个蓝金配色好亮',
  '星星灯太懂气氛',
  '全员准备安可',
  '像在海边听一场小小奇迹',
  '这段叙事感好强',
  '麦克风闪了一下',
  '弹幕都变温柔了',
  '副歌进来的瞬间起鸡皮疙瘩',
  '后援小助手今天超会排',
  '别停，继续唱下去',
  '这就是星光歌回',
  '光之海湾今晚满员',
  '好像看到水晶在跟着拍子亮',
  '小小起航也很珍贵',
  '安可！安可！',
  '这一晚会被记住',
  '我把蓝色应援棒举高一点',
  '海面也在打 call',
  '今天的灵感没有浪费',
  '这句像星星落下来',
  '唱片小屋选曲成功',
  '全场氛围升起来了',
  '好温柔，不想切走',
  '这不是直播间，是小舞台',
  '下一首会是什么？',
  '她笑了！',
  '灯光跟上了',
  '这段安排有心了',
  '星海七日开始发光',
  '今天也陪到了最后'
];

export const directorScenes = [
  {
    id: 'opener',
    title: '开场段落',
    prompt: '第一首开始前，舞台还留着白天海风的温度。',
    options: [
      { id: 'softOpen', label: '用治愈系轻声开场', stat: 'mood', feedback: '弹幕安静了一秒，然后被温柔地铺满。' },
      { id: 'brightOpen', label: '让灯光跟着副歌亮起', stat: 'heat', feedback: '星星灯一排排亮起，打 call 的节奏立刻接上。' },
      { id: 'storyOpen', label: '先读一条留言再进歌', stat: 'inspiration', feedback: '留言像一颗小小路标，把今晚带进了故事里。' }
    ]
  },
  {
    id: 'middle',
    title: '中段互动',
    prompt: '第二首之间，弹幕开始猜下一段曲风。',
    options: [
      { id: 'chat', label: '回应弹幕里的星海梗', stat: 'heat', feedback: '弹幕刷过一阵蓝色浪花，舞台氛围被推高。' },
      { id: 'humming', label: '安排一小段清唱过门', stat: 'vocal', feedback: '麦克风旁的水晶亮了一下，清唱把全场牵住。' },
      { id: 'surprise', label: '切入电波感小间奏', stat: 'inspiration', feedback: '观众席像被小火花点到，笑声和音符一起跳起来。' }
    ]
  },
  {
    id: 'finale',
    title: '收束段落',
    prompt: '最后一首快到副歌，今天的准备都在这里汇合。',
    options: [
      { id: 'encore', label: '把应援物留到副歌爆发', stat: 'heat', feedback: '应援棒同时亮起，像给最后一句铺了一条光路。' },
      { id: 'memory', label: '让回忆卡特效飘过舞台', stat: 'mood', feedback: '几张小小回忆从灯光里飞过，今晚突然有了纪念感。' },
      { id: 'starsea', label: '把灯光调成星海夜', stat: 'inspiration', feedback: '舞台后方出现深蓝星潮，像整座海湾一起合唱。' }
    ]
  }
];

export const memoryCards = [
  { id: 'first-light', title: '第一盏星灯', art: 'memory-ice-song', hint: '完成第 1 天歌回', body: '舞台还不算很大，但第一盏星灯亮起来的时候，大家都知道今晚会被记住。' },
  { id: 'sea-breeze', title: '海风采样', art: 'memory-sunset-pier', hint: '灵感达到 6', body: '海边传来一段很轻的节奏，小光Ray把它收进了今晚的前奏里。' },
  { id: 'steady-note', title: '稳住的尾音', art: 'memory-ice-song', hint: '歌力达到 7', body: '那句尾音没有急着落下，像一颗星在半空停了一会儿。' },
  { id: 'blue-calls', title: '蓝色打 call', art: 'memory-starry-stage', hint: '粉丝热度达到 7', body: '应援棒在副歌同时亮起，光之海湾像被点成了一片蓝色星图。' },
  { id: 'warm-stage', title: '小星灯舞台', art: 'memory-starry-stage', hint: '舞台氛围达到 7', body: '灯光没有很夸张，却把每一句歌词都照得刚刚好。' },
  { id: 'message-read', title: '被读到的留言', art: 'memory-sunset-pier', hint: '拜访留言墙 2 次', body: '那张纸条被读出来时，弹幕里出现了短暂而整齐的感叹号。' },
  { id: 'record-dust', title: '唱片里的星尘', art: 'memory-ice-song', hint: '拜访唱片小屋 2 次', body: '旧唱片转起来，封套边缘掉出一点点星尘，像给曲风开了新的门。' },
  { id: 'cheer-props', title: '应援物箱子', art: 'memory-starry-stage', hint: '获得 3 个应援物', body: '箱子里装着星星灯、蓝光棒和留言花束，每一样都不是礼物，是陪伴。' },
  { id: 'healing-night', title: '温柔潮汐', art: 'memory-sunset-pier', hint: '选择治愈 + 叙事', body: '那晚的弹幕没有很吵，只是一行一行跟着潮声往前走。' },
  { id: 'spark-night', title: '闪耀爆发', art: 'memory-starry-stage', hint: '选择燃系 + 电波', body: '副歌还没到，大家就已经把安可打在了屏幕上。' },
  { id: 'starsea-night', title: '星海安可', art: 'memory-starry-stage', hint: '选择星海曲风', body: '灯光变成深蓝色的时候，像有人把夜空轻轻放进了舞台后面。' },
  { id: 'week-keepsake', title: '七日纪念票', art: 'memory-ice-song', hint: '完成星海七日', body: '这不是考试通过的票根，而是一起把七天走完的证明。' }
];

export const endings = {
  starseaEncore: {
    id: 'starseaEncore',
    title: '星海安可',
    line: '整座光之海湾在最后一首后亮起，像把安可藏进了海面。',
    condition: '均衡准备，并让星海成为最终歌回的颜色。'
  },
  brightBurst: {
    id: 'brightBurst',
    title: '闪耀爆发',
    line: '粉丝热度把副歌推得很高，蓝金色灯光一直追到最后一个音。',
    condition: '粉丝热度和燃系表现突出。'
  },
  gentleTide: {
    id: 'gentleTide',
    title: '温柔潮汐',
    line: '这场歌回像一阵慢慢涨起的潮，温柔但很难忘。',
    condition: '舞台氛围、治愈或叙事表现突出。'
  },
  meteorSpark: {
    id: 'meteorSpark',
    title: '灵感流星',
    line: '灵感在每个段落里闪了一下，像流星刚好落进歌单。',
    condition: '灵感和特殊编排选择突出。'
  },
  firstVoyage: {
    id: 'firstVoyage',
    title: '小小起航',
    line: '准备还不算完美，但第一段旅程已经被稳稳唱完。',
    condition: '默认温暖结局。'
  }
};
