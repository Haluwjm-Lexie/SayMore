export interface Scene {
  id: string;
  title: string;
  subtitle: string;
  emoji: string;
  cover: string;
  difficulty: '入门' | '初级' | '中级';
  roleId: string;
  opening: string;
  goals: string[];
  phrases: { en: string; cn: string }[];
  custom?: boolean;
}

export const scenes: Scene[] = [
  {
    id: 'custom',
    title: '自定义情景',
    subtitle: '想练什么，就练什么',
    emoji: '🎨',
    cover: 'linear-gradient(150deg,#6B4A34,#2C1F17)',
    difficulty: '入门',
    roleId: 'lisa',
    opening: '',
    goals: [],
    phrases: [],
    custom: true,
  },
  {
    id: 'checkin',
    title: '办理登机手续',
    subtitle: '快速登记，省时省心',
    emoji: '🛄',
    cover: 'linear-gradient(150deg,#37566B,#A9C4D3)',
    difficulty: '初级',
    roleId: 'alicia',
    opening: "Good morning! Welcome to Sky Air. May I see your passport, please?",
    goals: ['递交护照并说明目的地', '托运一件行李', '提出座位偏好'],
    phrases: [
      { en: 'Here is my passport.', cn: '这是我的护照' },
      { en: 'I have one bag to check in.', cn: '我有一件行李要托运' },
      { en: 'I would like a window seat, please.', cn: '我想要靠窗的座位' },
      { en: 'What time does boarding start?', cn: '什么时候开始登机？' },
    ],
  },
  {
    id: 'postgrad',
    title: '考研复试口语',
    subtitle: '锦鲤附体！复试口语实战',
    emoji: '🎓',
    cover: 'linear-gradient(150deg,#E3D6BE,#B79A6C)',
    difficulty: '中级',
    roleId: 'dylan',
    opening: "Good afternoon. Please introduce yourself briefly, and tell me why you chose this major.",
    goals: ['30 秒自我介绍', '说明报考动机', '回答一个专业问题'],
    phrases: [
      { en: 'I majored in computer science.', cn: '我本科是计算机专业' },
      { en: 'I am particularly interested in AI.', cn: '我对人工智能特别感兴趣' },
      { en: 'I hope to further my research here.', cn: '我希望在这里继续我的研究' },
    ],
  },
  {
    id: 'hotel',
    title: '入住酒店',
    subtitle: '从办理入住到房间服务',
    emoji: '🏨',
    cover: 'linear-gradient(150deg,#8A6A4F,#D8B894)',
    difficulty: '初级',
    roleId: 'alicia',
    opening: "Good evening, welcome to the Riverside Hotel. Do you have a reservation?",
    goals: ['报出预订姓名', '确认房型与早餐', '询问 Wi-Fi 密码'],
    phrases: [
      { en: 'I have a reservation under Wang.', cn: '我以王的名字订了房' },
      { en: 'Is breakfast included?', cn: '含早餐吗？' },
      { en: 'What is the Wi-Fi password?', cn: 'Wi-Fi 密码是什么？' },
    ],
  },
  {
    id: 'interview',
    title: '求职面试',
    subtitle: '英文面试，稳住就能赢',
    emoji: '💼',
    cover: 'linear-gradient(150deg,#3F4A5C,#9AA7B8)',
    difficulty: '中级',
    roleId: 'mira',
    opening: "Thanks for coming in. Tell me a little about yourself and your current role.",
    goals: ['简短自我介绍', '说明一段相关经历', '回答「为什么选我们」'],
    phrases: [
      { en: 'I have three years of experience in marketing.', cn: '我有三年市场经验' },
      { en: 'I led a team of five people.', cn: '我带过一个五人团队' },
      { en: 'I am drawn to your product culture.', cn: '我被你们的产品文化吸引' },
    ],
  },
  {
    id: 'doctor',
    title: '看医生',
    subtitle: '把不舒服说清楚',
    emoji: '🩺',
    cover: 'linear-gradient(150deg,#7E97A3,#D2E0E6)',
    difficulty: '入门',
    roleId: 'lisa',
    opening: "You look a bit pale today. What seems to be the problem?",
    goals: ['描述两个症状', '说明持续时长', '确认用药方式'],
    phrases: [
      { en: 'I have a sore throat.', cn: '我喉咙痛' },
      { en: 'It hurts when I swallow.', cn: '吞咽的时候疼' },
      { en: 'How often should I take it?', cn: '多久吃一次药？' },
    ],
  },
  {
    id: 'coffee',
    title: '点一杯咖啡',
    subtitle: '咖啡店里的高频对话',
    emoji: '☕',
    cover: 'linear-gradient(150deg,#7C5A3F,#D9B48B)',
    difficulty: '入门',
    roleId: 'bella',
    opening: "Hi there! What can I get for you today?",
    goals: ['点一杯饮品并说明杯型', '要求少糖 / 加奶', '选择堂食或外带'],
    phrases: [
      { en: 'A large latte, please.', cn: '请来一杯大杯拿铁' },
      { en: 'Less sugar, please.', cn: '少糖，谢谢' },
      { en: 'For here or to go? — To go, please.', cn: '堂食还是外带？——外带' },
    ],
  },
];

export const customTemplates = ['点咖啡', '问路', '面试自我介绍', '酒店退房', '看医生'];
