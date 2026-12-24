export type DessertId =
  | 'gingerbread'
  | 'mulled-pudding'
  | 'berry-buche'
  | 'cream-puff'
  | 'sea-salt-cookie'
  | 'snow-madeleine';

export type PsychAxis = 'E' | 'G' | 'W' | 'O';

export interface PsychVector {
  /** 能量外放度：对应荣格心理类型外倾–内倾维度 (E/I) */
  E: number;
  /** 边界防卫度：对应情绪边界感与幽默/理性防御机制 */
  G: number;
  /** 共情暖度：对应大五人格宜人性维度 (Agreeableness) */
  W: number;
  /** 松弛开放度：对应大五人格开放性与尽责性平衡 (O/C) */
  O: number;
}

export interface AxisMeta {
  key: PsychAxis;
  label: string;
  lowPole: string;
  highPole: string;
  theory: string;
}

export const PSYCH_AXES: AxisMeta[] = [
  {
    key: 'E',
    label: '能量流向',
    lowPole: '独处蓄电',
    highPole: '社交回血',
    theory: '荣格内外倾理论',
  },
  {
    key: 'G',
    label: '边界防卫',
    lowPole: '柔软敞开',
    highPole: '理智护盾',
    theory: 'Lazarus 应对模型',
  },
  {
    key: 'W',
    label: '共情温度',
    lowPole: '清醒自洽',
    highPole: '暖场托底',
    theory: '大五人格 · 宜人性',
  },
  {
    key: 'O',
    label: '秩序松弛',
    lowPole: '稳健掌控',
    highPole: '随性开放',
    theory: '大五人格 · 开放性',
  },
];

export interface DessertProfile {
  id: DessertId;
  name: string;
  subtitle: string;
  editionTag: string;
  image: string;
  accentColor: string;
  secondaryColor: string;
  traitLine: string;
  /** 搞笑抽象段子 */
  abstractQuote: string;
  /** 温柔治愈金句 */
  healingNote: string;
  /** 基于真实心理学维度的解析 */
  psychInsight: string;
  /** 圣诞宜忌 */
  yi: string;
  ji: string;
  /** 幸运冬日配色 */
  luckyColor: string;
  luckyHex: string;
  /** 最佳搭子甜品 */
  partnerId: DessertId;
  partnerReason: string;
  /** 四维心理学基准坐标 (0-100) */
  centroid: PsychVector;
  /** 甜品关键词 */
  keywords: string[];
}

export const DESSERTS: DessertProfile[] = [
  {
    id: 'gingerbread',
    name: '防弹姜饼人',
    subtitle: '外脆内软 · 反内耗护体',
    editionTag: '冬季限免班味款',
    image: './src/assets/images/dessert_gingerbread_man_1798092032279.jpg',
    accentColor: '#8E2E2B',
    secondaryColor: '#18352B',
    traitLine: '稳重防御型 · 嘴硬心软',
    abstractQuote:
      '表面笑嘻嘻祝你圣诞快乐，兜里早揣满“防甩锅护身符”；看似配合度满分，实则精神边界焊得比烤盘还结实。',
    healingNote:
      '你习惯把酥脆硬挺的糖霜留给风雨，却把最暖的热可可香气，悄悄留给了真正值得的人。',
    psychInsight:
      '你在「边界防卫」与「秩序感」上得分突出，面对突发压力倾向启动认知隔离与幽默自嘲（成熟型防御机制），既能守住自身节奏，也能避免无效情绪消耗。',
    yi: '准点关电脑 · 吃顿热的',
    ji: '半夜秒回工作群',
    luckyColor: '烤肉桂棕',
    luckyHex: '#9C623E',
    partnerId: 'mulled-pudding',
    partnerReason: '你守理智防线，它补冬日暖意，绝佳情绪互补搭子。',
    centroid: { E: 62, G: 84, W: 44, O: 34 },
    keywords: ['反内耗', '班味绝缘体', '外硬内酥'],
  },
  {
    id: 'mulled-pudding',
    name: '微醺热红酒布丁',
    subtitle: '冬日壁炉 · 情绪价值满格',
    editionTag: '群聊气氛托底款',
    image: './src/assets/images/dessert_mulled_wine_pudding_1798092034744.jpg',
    accentColor: '#8E2E2B',
    secondaryColor: '#B89352',
    traitLine: '温暖共情型 · 社交小太阳',
    abstractQuote:
      '嘴上喊着“今年绝不再操心别人”，转身又端着热红酒给全群人做心理按摩，自带三分钟破冰背景音。',
    healingNote:
      '谢谢你总在降温的日子里成为别人的小壁炉。但这个圣诞夜，记得先留一勺暖意把自己烘热。',
    psychInsight:
      '你在「共情温度」与「社交回血」维度处于高位（典型高宜人性与外倾倾向），擅长察觉他人的细微情绪并给予正向反馈，需偶尔警惕共情疲劳。',
    yi: '窝沙发看老电影 · 接受被照顾',
    ji: '强行扛下全世界的烂摊子',
    luckyColor: '热红酒莓红',
    luckyHex: '#8E2E2B',
    partnerId: 'snow-madeleine',
    partnerReason: '一个温柔接话，一个安心倾听，待在一起毫不费力。',
    centroid: { E: 80, G: 28, W: 92, O: 56 },
    keywords: ['高宜人性', '暖场搭子', '双向奔赴'],
  },
  {
    id: 'berry-buche',
    name: '打烊树莓树桩卷',
    subtitle: '外冷内甜 · 夜行灵感家',
    editionTag: '凌晨一点觉醒款',
    image: './src/assets/images/dessert_berry_buche_1798092035720.jpg',
    accentColor: '#18352B',
    secondaryColor: '#8E2E2B',
    traitLine: '深度内省型 · 精神状态美丽',
    abstractQuote:
      '白天的体面全靠冰美式和点头微笑硬撑，一到凌晨一点躺进被窝，大脑立刻开张上演年度创意大赏。',
    healingNote:
      '不必逼自己和所有人都在清晨开花，属于你的光，本来就常常在安静的夜色里慢慢亮起来。',
    psychInsight:
      '你呈现鲜明的「高开放性 + 内倾蓄电」组合，思考层次丰富且审美敏锐；白天倾向节约社交能量，进入独立空间后创造力与恢复力会迅速回升。',
    yi: '听歌写随笔 · 慢吞吞收尾这一年',
    ji: '凌晨复盘三年前的尴尬瞬间',
    luckyColor: '松针墨绿',
    luckyHex: '#18352B',
    partnerId: 'cream-puff',
    partnerReason: '它负责把灵感炸成烟花，你负责替烟花留住质感。',
    centroid: { E: 26, G: 66, W: 50, O: 86 },
    keywords: ['夜猫灵感', '高开放性', '外冷内甜'],
  },
  {
    id: 'cream-puff',
    name: '满糖爆浆泡芙',
    subtitle: '喜剧体质 · 多巴胺溢出',
    editionTag: '朋友圈显眼包款',
    image: './src/assets/images/dessert_cream_puff_1798092034441.jpg',
    accentColor: '#B89352',
    secondaryColor: '#8E2E2B',
    traitLine: '松弛乐天型 · 能量发动机',
    abstractQuote:
      '脑洞比奶油馅还满，走平路都能在脑海里拍完八集轻喜剧，一开口就把严肃饭局搅成跨年联欢晚会。',
    healingNote:
      '你总在不经意间把快乐轻轻溢出来，让身边原本平平无奇的冬天，平白多出了一层甜雪糖霜。',
    psychInsight:
      '你在「社交回血」与「随性开放」两项得分领先，属于高积极情绪与低不确定性焦虑特质，习惯通过行动和连接消化烦恼，自带群体感染力。',
    yi: '临时起意去吃夜宵 · 拍抽象合影',
    ji: '把所有话憋在心里不吐槽',
    luckyColor: '香草暖金',
    luckyHex: '#C49A4B',
    partnerId: 'sea-salt-cookie',
    partnerReason: '一个负责兴风作浪，一个稳稳接住所有冷幽默。',
    centroid: { E: 90, G: 38, W: 70, O: 90 },
    keywords: ['显眼包', '高多巴胺', '情绪出口'],
  },
  {
    id: 'sea-salt-cookie',
    name: '极简海盐曲奇',
    subtitle: '顶级淡人 · 盐甜刚好',
    editionTag: '随缘省电模式款',
    image: './src/assets/images/dessert_sea_salt_cookie_1798092034781.jpg',
    accentColor: '#8F6B2E',
    secondaryColor: '#18352B',
    traitLine: '清醒淡定型 · 留白大师',
    abstractQuote:
      '问就是“都行、可以、随缘”，表面上云淡风轻看地球自转，其实门儿清、只是懒得拆穿和加戏。',
    healingNote:
      '不吵不闹、咸甜得宜。你本身就是喧闹节日里，最让人感到踏实与安心的那块留白。',
    psychInsight:
      '你具有典型的「高情绪边界 + 务实低波动」特征，在大五人格中趋近情绪稳定型，擅长剥离外界噪音、把注意力锚定在真正可控的小事上。',
    yi: '睡到自然醒 · 享受安静独处',
    ji: '勉强自己参加没营养的寒暄局',
    luckyColor: '海盐米白',
    luckyHex: '#D8CEB8',
    partnerId: 'gingerbread',
    partnerReason: '两个聪明省电的人坐一起，连沉默都很舒服。',
    centroid: { E: 32, G: 86, W: 36, O: 34 },
    keywords: ['顶级淡人', '情绪稳定', '省电哲学'],
  },
  {
    id: 'snow-madeleine',
    name: '迷路雪顶玛德琳',
    subtitle: '慢热宝藏 · 偷感温柔',
    editionTag: '熟人局话痨款',
    image: './src/assets/images/dessert_snow_madeleine_1798092035548.jpg',
    accentColor: '#18352B',
    secondaryColor: '#B89352',
    traitLine: '细腻治愈型 · 安全感依恋',
    abstractQuote:
      '出门聚会前在心里预演三百遍寒暄开场白，到场后精准锁定角落甜品台：只要不点名，我就能幸福一整晚。',
    healingNote:
      '慢热从不是缺点，你只是把最温柔的部分藏在了贝壳纹路里，懂你的人自然会趁热慢慢品尝。',
    psychInsight:
      '你具备「内倾蓄电 + 高共情温度」的组合特征，对安全感与关系质量要求较高；在陌生场域略带谨慎观察，但进入信任圈层后真诚且极具陪伴力。',
    yi: '和一两位老友深聊 · 喝热拿铁',
    ji: '为没必要的事反复自责',
    luckyColor: '初雪杉青',
    luckyHex: '#4F6D61',
    partnerId: 'mulled-pudding',
    partnerReason: '它会自然为你挡住冷场，让你放心做自己。',
    centroid: { E: 24, G: 38, W: 80, O: 58 },
    keywords: ['慢热宝藏', '偷感社恐', '细腻真诚'],
  },
];

export const DESSERT_MAP: Record<DessertId, DessertProfile> = DESSERTS.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<DessertId, DessertProfile>,
);

export interface QuizOption {
  id: string;
  label: string;
  /** 对四个真实心理学维度的权重赋值 (0-100 标度) */
  scores: Partial<PsychVector>;
}

export interface QuizQuestion {
  id: string;
  indexLabel: string;
  dimensionTag: string;
  theoryRef: string;
  prompt: string;
  options: QuizOption[];
}

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 'q1-energy',
    indexLabel: '01',
    dimensionTag: '能量流向',
    theoryRef: '荣格内外倾理论 · E/I',
    prompt: '平安夜你刚钻进被窝，手机弹出好友群喊“速来连麦跨年局”，你最诚实的反应是？',
    options: [
      {
        id: 'q1-a',
        label: '秒回“来了老铁”，顺手把冷场拉成联欢晚会',
        scores: { E: 95, W: 75, O: 80, G: 30 },
      },
      {
        id: 'q1-b',
        label: '发个可爱表情包，挂在麦里听大家笑顺便陪聊',
        scores: { E: 68, W: 90, O: 50, G: 35 },
      },
      {
        id: 'q1-c',
        label: '先静音放着，明天睡醒回一句“昨晚信号差”',
        scores: { E: 22, W: 35, O: 32, G: 88 },
      },
      {
        id: 'q1-d',
        label: '犹豫三秒说“要不改文字接龙，我不想开麦”',
        scores: { E: 20, W: 76, O: 66, G: 42 },
      },
    ],
  },
  {
    id: 'q2-coping',
    indexLabel: '02',
    dimensionTag: '压力应对',
    theoryRef: 'Lazarus 认知应对模型',
    prompt: '平安夜刚合上电脑准备过节，工作群突然弹出一句“在吗，有个小改动”，你的第一反应是？',
    options: [
      {
        id: 'q2-a',
        label: '心里疯狂敲木鱼，表面礼貌回“收到这就看看”',
        scores: { G: 88, E: 52, W: 48, O: 28 },
      },
      {
        id: 'q2-b',
        label: '火速截图给搭子吐槽十句，发泄完顺手改掉',
        scores: { G: 42, E: 86, W: 72, O: 84 },
      },
      {
        id: 'q2-c',
        label: '放下手机深呼吸五分钟，弄清楚是不是真急事',
        scores: { G: 78, E: 28, W: 40, O: 44 },
      },
      {
        id: 'q2-d',
        label: '不争不抢回一句“明早十点前发您”，继续过节',
        scores: { G: 86, E: 35, W: 30, O: 26 },
      },
    ],
  },
  {
    id: 'q3-boundary',
    indexLabel: '03',
    dimensionTag: '人际边界',
    theoryRef: '大五人格 · 宜人性与依恋',
    prompt: '参加朋友们的圣诞交换礼物局时，你通常最舒服的“站位”是哪一种？',
    options: [
      {
        id: 'q3-a',
        label: '自然照顾每个人，顺手递水递纸巾、帮人接话',
        scores: { W: 96, E: 78, G: 24, O: 52 },
      },
      {
        id: 'q3-b',
        label: '站在全场最有梗的角落，拆个礼物都能自带解说',
        scores: { W: 66, E: 94, G: 36, O: 90 },
      },
      {
        id: 'q3-c',
        label: '默默蹲守甜品台边，只和两三个熟人低声唠嗑',
        scores: { W: 82, E: 16, G: 32, O: 62 },
      },
      {
        id: 'q3-d',
        label: '安静观察全场微表情，偶尔冒出一句精准吐槽',
        scores: { W: 34, E: 30, G: 82, O: 72 },
      },
    ],
  },
  {
    id: 'q4-openness',
    indexLabel: '04',
    dimensionTag: '秩序松弛',
    theoryRef: '大五人格 · 开放性与尽责性',
    prompt: '眼看 2026 年马上翻篇，如果 2027 年只能立刻兑现一个愿望，你最想选哪个？',
    options: [
      {
        id: 'q4-a',
        label: '节奏别被打乱：钱包稳涨、体检全绿、睡到自然醒',
        scores: { O: 22, G: 82, E: 42, W: 38 },
      },
      {
        id: 'q4-b',
        label: '生活多掉点抽象好笑的彩蛋，说走就走的局不断',
        scores: { O: 96, E: 88, G: 38, W: 64 },
      },
      {
        id: 'q4-c',
        label: '身边依然是那几个不用多解释也能懂我的老友',
        scores: { O: 56, W: 92, E: 50, G: 28 },
      },
      {
        id: 'q4-d',
        label: '允许自己深夜发呆不内耗，把电量留给热爱的事',
        scores: { O: 84, E: 22, G: 66, W: 56 },
      },
    ],
  },
];

export interface QuizEvaluation {
  dessert: DessertProfile;
  scores: PsychVector;
  matchPercent: number;
  rankedIds: DessertId[];
}

/**
 * 基于四维心理学坐标向量（E / G / W / O）的加权欧氏距离最近邻匹配算法
 * 保证结果可解释、可复现，并输出真实对应的四维分值与契合度。
 */
export function evaluateQuiz(selectedOptionIds: Record<string, string>): QuizEvaluation {
  const sums: PsychVector = { E: 0, G: 0, W: 0, O: 0 };
  const counts: PsychVector = { E: 0, G: 0, W: 0, O: 0 };

  QUIZ_QUESTIONS.forEach((question) => {
    const pickedId = selectedOptionIds[question.id];
    const picked = question.options.find((opt) => opt.id === pickedId);
    if (!picked) return;

    (['E', 'G', 'W', 'O'] as PsychAxis[]).forEach((axis) => {
      const value = picked.scores[axis];
      if (typeof value === 'number') {
        sums[axis] += value;
        counts[axis] += 1;
      }
    });
  });

  const userVector: PsychVector = {
    E: Math.round(counts.E > 0 ? sums.E / counts.E : 50),
    G: Math.round(counts.G > 0 ? sums.G / counts.G : 50),
    W: Math.round(counts.W > 0 ? sums.W / counts.W : 50),
    O: Math.round(counts.O > 0 ? sums.O / counts.O : 50),
  };

  // 计算与 6 款圣诞甜品心理基准坐标的加权距离
  const axisWeights: PsychVector = { E: 1.15, G: 1.05, W: 1.1, O: 1.0 };

  const distances = DESSERTS.map((dessert) => {
    const dE = (userVector.E - dessert.centroid.E) * axisWeights.E;
    const dG = (userVector.G - dessert.centroid.G) * axisWeights.G;
    const dW = (userVector.W - dessert.centroid.W) * axisWeights.W;
    const dO = (userVector.O - dessert.centroid.O) * axisWeights.O;
    const dist = Math.sqrt(dE * dE + dG * dG + dW * dW + dO * dO);
    return { dessert, dist };
  }).sort((a, b) => a.dist - b.dist);

  const winner = distances[0];
  // 距离 0-120 区间线性映射为直观契合度 76%-98%
  const rawMatch = Math.round(98 - Math.min(winner.dist, 110) * 0.2);
  const matchPercent = Math.max(76, Math.min(98, rawMatch));

  return {
    dessert: winner.dessert,
    scores: userVector,
    matchPercent,
    rankedIds: distances.map((d) => d.dessert.id),
  };
}
