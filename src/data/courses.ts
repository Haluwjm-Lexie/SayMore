export interface Lesson {
  seq: number;
  title: string;
  objective: string;
  durationMin: number;
  opening: string;
  phrases: { en: string; cn: string }[];
  steps: string[];
}

export interface Course {
  id: string;
  title: string;
  subtitle: string;
  category: string;
  categoryLabel: string;
  levelFrom: string;
  levelTo: string;
  levelLabel: string;
  emoji: string;
  cover: string;
  isPro: boolean;
  freeLessons: number;
  lessons: Lesson[];
}

export const courseCategories = [
  '全部',
  '英语',
  '出国旅游',
  '亲子口语',
  '日常生活',
  '自我表达',
  '职场沟通',
  '校园生活',
  '考试冲刺',
];

const L = (
  seq: number,
  title: string,
  objective: string,
  opening: string,
  phrases: [string, string][],
  steps: string[],
): Lesson => ({ seq, title, objective, durationMin: 8, opening, phrases: phrases.map(([en, cn]) => ({ en, cn })), steps });

export const courses: Course[] = [
  {
    id: 'ielts-grammar',
    title: '雅思训练营【初级语法练习】',
    subtitle: '用最少的语法规则，说出最不出错的句子。',
    category: '英语',
    categoryLabel: '雅思',
    levelFrom: '入门',
    levelTo: '初级',
    levelLabel: '入门 - 初级',
    emoji: '📘',
    cover: 'linear-gradient(135deg,#25324B,#4F6B8C)',
    isPro: false,
    freeLessons: 1,
    lessons: [
      L(1, '一般现在时的自我介绍', '能用 5 句话介绍自己', 'Hi! Tell me your name and one thing you like doing.', [['I usually get up at seven.', '我通常七点起床'], ['I work as a teacher.', '我是一名老师']], ['开场问候', '介绍姓名与身份', '说出一个日常习惯']),
      L(2, '过去时讲故事', '能用过去式讲一件上周发生的事', 'What did you do last weekend?', [['I went to the gym on Saturday.', '我周六去了健身房'], ['It was really tiring.', '那真的很累']], ['给出时间', '描述动作', '补充感受']),
      L(3, 'be 动词与人称', '避免 I am / he is 混用', "Let's talk about your family. Who do you live with?", [['She is my sister.', '她是我妹妹'], ['They are both students.', '他们都是学生']], ['介绍家人', '描述职业', '补充状态']),
      L(4, '可数与不可数', '正确使用 a / some / much', "What's in your fridge right now?", [['There is some milk.', '有一些牛奶'], ['There are three apples.', '有三个苹果']], ['列举物品', '使用数量词', '确认数量']),
    ],
  },
  {
    id: 'ielts-pattern-people',
    title: '雅思训练营【初级主题句型-人物类】',
    subtitle: '聊人物，是雅思 Part 1 出现频率最高的话题。',
    category: '英语',
    categoryLabel: '雅思',
    levelFrom: '入门',
    levelTo: '初级',
    levelLabel: '入门 - 初级',
    emoji: '🧑',
    cover: 'linear-gradient(135deg,#C9A227,#E6D07A)',
    isPro: false,
    freeLessons: 1,
    lessons: [
      L(1, '描述外貌', '会用 3 个形容词描述一个人', "Describe a person you know well. What does he or she look like?", [['She has long curly hair.', '她留着长长的卷发'], ['He looks friendly.', '他看起来很友好']], ['确定人物', '描述外貌', '补充气质']),
      L(2, '描述性格', '用 because 说明性格依据', 'Who is the funniest person in your life?', [['He is easy-going because he never gets angry.', '他很随和，因为他从不生气']], ['说出人物', '给出性格词', '补充理由']),
      L(3, '描述关系', '能说清两个人怎么认识的', 'How did you meet your best friend?', [['We met at university.', '我们在大学认识的'], ['We have known each other for years.', '我们认识很多年了']], ['时间地点', '认识过程', '关系现状']),
    ],
  },
  {
    id: 'ielts-mind',
    title: '雅思训练营【英语思维】',
    subtitle: '先想清楚，再开口——用英语的方式组织观点。',
    category: '英语',
    categoryLabel: '雅思',
    levelFrom: '初级',
    levelTo: '中级',
    levelLabel: '初级 - 中级',
    emoji: '🧠',
    cover: 'linear-gradient(135deg,#0F5A63,#1F8A94)',
    isPro: false,
    freeLessons: 1,
    lessons: [
      L(1, '观点 + 原因 + 例子', '用三段式给出完整回答', 'Do you think reading is important?', [['I believe reading is essential because it broadens our minds.', '我认为阅读很重要，因为它开阔思维'], ['For example, reading history helps me understand the world.', '例如读历史帮我理解世界']], ['给出观点', '补充原因', '举一个例子']),
      L(2, '比较与让步', '会用 while / although 表达对比', 'Is it better to live in a city or in the countryside?', [['Cities offer more jobs, while the countryside is quieter.', '城市机会更多，而乡村更安静']], ['给出偏好', '进行对比', '做出让步']),
      L(3, '避免中式直译', '把中文思路转成英文表达', "Tell me about your hometown. Try not to translate word by word.", [['My hometown is a small city near the sea.', '我的家乡是海边的一座小城']], ['先给结论', '补充细节', '换一种说法']),
    ],
  },
  {
    id: 'travel-airport',
    title: '出国旅游【机场出发】',
    subtitle: '构建覆盖全旅程的语言能力体系，让你在全球机场都能开口。',
    category: '出国旅游',
    categoryLabel: '旅游',
    levelFrom: '中级',
    levelTo: '中高级',
    levelLabel: '中级 - 中高级',
    emoji: '✈️',
    cover: 'linear-gradient(135deg,#2F4858,#7C9EB2)',
    isPro: false,
    freeLessons: 1,
    lessons: [
      L(1, '办理登机手续', '能完成值机、托运、选座', "Good morning. May I see your passport, please?", [['I would like a window seat, please.', '我想要一个靠窗座位'], ['I have one bag to check in.', '我有一件行李要托运']], ['递交证件', '确认目的地', '提出座位偏好', '托运行李']),
      L(2, '安检与登机口', '听懂登机口变更信息', 'Please take out your laptop and liquids.', [['Which gate is my flight?', '我的航班在哪个登机口？'], ['Has the gate changed?', '登机口改了吗？']], ['通过安检', '询问登机口', '确认登机时间']),
      L(3, '转机与延误', '能处理转机和延误', 'Your flight has been delayed by one hour.', [['I have a connecting flight at six.', '我六点有一个转机航班']], ['说明行程', '询问延误', '提出改签']),
      L(4, '到达与入境', '顺利通过边检', "What's the purpose of your visit?", [['I am here on holiday for two weeks.', '我来度假两周']], ['说明目的', '说明停留时间', '回答住宿']),
    ],
  },
  {
    id: 'travel-hotel',
    title: '出国旅游【入住酒店】',
    subtitle: '帮助你在入住期间从容应对各种沟通需求。',
    category: '出国旅游',
    categoryLabel: '旅游',
    levelFrom: '中级',
    levelTo: '中级',
    levelLabel: '中级',
    emoji: '🏨',
    cover: 'linear-gradient(135deg,#6B4A3A,#B98D6F)',
    isPro: false,
    freeLessons: 1,
    lessons: [
      L(1, 'Check in', '能完成入住登记', "Good evening. Do you have a reservation?", [['I have a reservation under Wang.', '我以王的名字订了房'], ['Could I have a late check-out?', '可以延迟退房吗？']], ['报出预订', '确认房型', '询问早餐']),
      L(2, '房间出现问题', '能描述房间问题并请求解决', 'How can I help you?', [['The air conditioner is not working.', '空调坏了'], ['Could you send someone up?', '能派人上来吗？']], ['说明问题', '提出请求', '确认时间']),
      L(3, '退房与发票', '能顺利退房并索要发票', 'Are you ready to check out?', [['Could I have the invoice, please?', '可以给我发票吗？']], ['确认消费', '支付方式', '索要凭证']),
    ],
  },
  {
    id: 'daily-transport',
    title: '日常生活【交通出行】',
    subtitle: '贴近真实生活的高频表达，帮助学习者在多样出行场景中开口。',
    category: '日常生活',
    categoryLabel: '日常',
    levelFrom: '入门',
    levelTo: '初级',
    levelLabel: '入门 - 初级',
    emoji: '🚇',
    cover: 'linear-gradient(135deg,#4A3628,#A9784C)',
    isPro: false,
    freeLessons: 1,
    lessons: [
      L(1, '问路与指路', '能听懂方向并复述', 'Excuse me, are you lost?', [['Go straight and turn left at the corner.', '直走，在路口左转'], ['It takes about five minutes on foot.', '走路大约五分钟']], ['礼貌开场', '询问路线', '复述确认']),
      L(2, '打车', '能说清目的地与路线偏好', 'Where would you like to go?', [['Could you take the highway? I am in a hurry.', '可以走高速吗？我赶时间']], ['说明目的地', '表达时间要求', '确认价格']),
      L(3, '坐地铁', '能买票、换乘、问站点', 'Which line goes to the museum?', [['You need to change at Green Park.', '你需要在绿园站换乘']], ['买票', '确认线路', '询问换乘']),
    ],
  },
  {
    id: 'daily-doctor',
    title: '日常生活【生病就医】',
    subtitle: '身体是我们最诚实的语言表达者。本课程围绕描述症状展开。',
    category: '日常生活',
    categoryLabel: '日常',
    levelFrom: '入门',
    levelTo: '初级',
    levelLabel: '入门 - 初级',
    emoji: '🩺',
    cover: 'linear-gradient(135deg,#8FA3AE,#D7E2E7)',
    isPro: false,
    freeLessons: 1,
    lessons: [
      L(1, '描述症状', '能用 3 句话说明哪里不舒服', 'You look a bit pale. Are you feeling okay?', [['I have a sore throat.', '我喉咙痛'], ['It hurts when I swallow.', '吞咽的时候疼']], ['开场关心', '描述症状', '给出建议']),
      L(2, '在诊所', '能回答医生的基础问诊', 'How long have you had this cough?', [['I have had it for three days.', '已经咳了三天了']], ['说明时长', '回答过敏史', '确认用药']),
      L(3, '买药', '能在药店说明需求', 'Do you have a prescription?', [['Do you have anything for a headache?', '有治头痛的药吗？']], ['说明症状', '询问剂量', '确认禁忌']),
    ],
  },
  {
    id: 'daily-shopping',
    title: '日常生活【购物消费】',
    subtitle: '买东西不只是生活日常，也是英语交流中最实用的场景。',
    category: '日常生活',
    categoryLabel: '日常',
    levelFrom: '入门',
    levelTo: '初级',
    levelLabel: '入门 - 初级',
    emoji: '🛍️',
    cover: 'linear-gradient(135deg,#C68A5B,#F0C79E)',
    isPro: false,
    freeLessons: 1,
    lessons: [
      L(1, '试穿与尺码', '能询问尺码并试穿', 'Can I help you find anything?', [['Do you have this in a medium?', '这件有中码吗？'], ['Could I try it on?', '我可以试穿吗？']], ['说明需求', '询问尺码', '表达合适与否']),
      L(2, '砍价与折扣', '能询问优惠与退换', 'It is 20 percent off today.', [['Is there any discount on this?', '这个有折扣吗？']], ['询问价格', '询问折扣', '确认退换']),
      L(3, '结账与包装', '能完成付款与包装', 'Will that be all?', [['Could you gift-wrap it, please?', '可以帮我包装成礼物吗？']], ['确认商品', '选择支付', '要求包装']),
    ],
  },
  {
    id: 'kids-nature',
    title: '亲子口语【神奇自然】',
    subtitle: '自然是孩子最好的老师。本课程围绕天气、四季与动植物展开。',
    category: '亲子口语',
    categoryLabel: '亲子',
    levelFrom: '入门',
    levelTo: '入门',
    levelLabel: '入门',
    emoji: '🌿',
    cover: 'linear-gradient(135deg,#7FA86A,#CFE1B4)',
    isPro: false,
    freeLessons: 1,
    lessons: [
      L(1, '天气怎么样', '孩子能说出 3 种天气', "Look outside! What's the weather like today?", [['It is sunny and warm.', '今天晴朗又温暖'], ['I can see a rainbow!', '我能看到彩虹！']], ['观察天气', '说出感受', '提出小问题']),
      L(2, '四季', '能说出每个季节喜欢做什么', 'Which season do you like best?', [['I like autumn because of the leaves.', '我喜欢秋天，因为有落叶']], ['说出季节', '说明原因', '补充活动']),
      L(3, '小动物', '能描述动物的样子和动作', 'What animal is that in the tree?', [['It is a squirrel with a big tail.', '那是一只大尾巴松鼠']], ['认出动物', '描述外形', '模仿动作']),
    ],
  },
  {
    id: 'kids-school',
    title: '亲子口语【学校生活】',
    subtitle: '从早晨出发到放学回家，幼儿园的一天充满了可说的话题。',
    category: '亲子口语',
    categoryLabel: '亲子',
    levelFrom: '入门',
    levelTo: '入门',
    levelLabel: '入门',
    emoji: '🏫',
    cover: 'linear-gradient(135deg,#8E9C7C,#D9DCC9)',
    isPro: false,
    freeLessons: 1,
    lessons: [
      L(1, '早晨准备', '能说出早晨的 4 个动作', "Good morning! Time to get up. What do you do first?", [['I brush my teeth and wash my face.', '我刷牙洗脸']], ['起床', '洗漱', '吃早餐']),
      L(2, '放学回家', '能讲述学校里的一件事', 'How was school today?', [['We played football at break time.', '课间我们踢了足球']], ['打招呼', '讲一件事', '表达心情']),
    ],
  },
  {
    id: 'work-email',
    title: '职场沟通【邮件与会议】',
    subtitle: '把「不敢说」变成「说得专业」。',
    category: '职场沟通',
    categoryLabel: '职场',
    levelFrom: '中级',
    levelTo: '中高级',
    levelLabel: '中级 - 中高级',
    emoji: '💼',
    cover: 'linear-gradient(135deg,#3B4453,#8C99AA)',
    isPro: true,
    freeLessons: 1,
    lessons: [
      L(1, '会议开场', '能主持一个小型会议', "Let's get started. Could you give us a quick update?", [['I would like to walk you through the numbers.', '我想带大家过一遍数据']], ['开场寒暄', '说明议程', '邀请发言']),
      L(2, '表达不同意见', '礼貌地提出反对', 'I think we should launch next week.', [['I see your point, but I have a concern about timing.', '我理解你的意思，但对时间安排有些顾虑']], ['先认可', '提出顾虑', '给出替代方案']),
      L(3, '汇报进度', '用三段式汇报', 'Where are we with the project?', [['We are on track to deliver by Friday.', '我们有望周五前交付']], ['说明状态', '给出风险', '请求支持']),
    ],
  },
  {
    id: 'self-speech',
    title: '自我表达【一分钟演讲】',
    subtitle: '给你一个话题，也能立刻讲满一分钟。',
    category: '自我表达',
    categoryLabel: '表达',
    levelFrom: '初级',
    levelTo: '中级',
    levelLabel: '初级 - 中级',
    emoji: '🎙️',
    cover: 'linear-gradient(135deg,#7A5C8E,#C7ADD8)',
    isPro: false,
    freeLessons: 1,
    lessons: [
      L(1, '我喜欢的一件事', '用 5 句话讲清一个爱好', 'What is something you can talk about for hours?', [['I am really into photography.', '我特别喜欢摄影'], ['It helps me slow down and notice details.', '它让我慢下来，注意细节']], ['点题', '讲原因', '举例子', '收尾']),
      L(2, '讲一个故事', '用过去时讲完整故事', 'Tell me about a trip you will never forget.', [['We got lost, but it turned out to be the best part.', '我们迷路了，但那反而成了最棒的部分']], ['铺垫', '冲突', '转折', '感受']),
    ],
  },
];

export const courseById = (id: string) => courses.find((c) => c.id === id);

export const homeCourses = ['ielts-grammar', 'travel-airport', 'daily-doctor']
  .map((id) => courses.find((c) => c.id === id)!)
  .filter(Boolean);
