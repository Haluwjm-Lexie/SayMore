export type ToolType = 'dialogue' | 'generate' | 'quiz';
export type ToolCategory = '全部' | '口语' | '写作' | '词汇' | '考试';

export interface Tool {
  code: string;
  title: string;
  subtitle: string;
  practiceCount: number;
  type: ToolType;
  category: Exclude<ToolCategory, '全部'>;
  icon: string;
  gradient: string;
  isPro?: boolean;
  hot?: boolean;
  isNew?: boolean;
}

export const tools: Tool[] = [
  { code: 'animal-quiz', title: '动物猜谜', subtitle: '动物谜语乐园', practiceCount: 166931, type: 'quiz', category: '词汇', icon: '🦁', gradient: 'linear-gradient(135deg,#FFE7B8,#FFC978)', hot: true },
  { code: 'text-adventure', title: '文字冒险游戏', subtitle: '文字探险之旅', practiceCount: 129048, type: 'dialogue', category: '口语', icon: '🗺️', gradient: 'linear-gradient(135deg,#D8E9FF,#9EC5FF)' },
  { code: 'sentence-analyse', title: '英语句子成分分析', subtitle: '语法分析大师', practiceCount: 198157, type: 'generate', category: '写作', icon: '🧩', gradient: 'linear-gradient(135deg,#E3F6DC,#B6E6A6)' },
  { code: 'sentence-simplify', title: '英文句子精简', subtitle: '简洁表达之道', practiceCount: 182389, type: 'generate', category: '写作', icon: '✂️', gradient: 'linear-gradient(135deg,#FFE2E2,#FFB4B4)' },
  { code: 'sentence-expand', title: '英文句子加长', subtitle: '丰富表达拓展', practiceCount: 137202, type: 'generate', category: '写作', icon: '🪄', gradient: 'linear-gradient(135deg,#EDE3FF,#C9B4FF)' },
  { code: 'prose-translate', title: '散文翻译', subtitle: '文韵流转之美', practiceCount: 187326, type: 'generate', category: '写作', icon: '📜', gradient: 'linear-gradient(135deg,#FFF1D9,#F5CE8E)' },
  { code: 'bible-english', title: '圣经学英语', subtitle: '信仰与词汇共融', practiceCount: 143316, type: 'generate', category: '词汇', icon: '📖', gradient: 'linear-gradient(135deg,#E4E2DC,#C7C2B6)' },
  { code: 'reading-analyse', title: '英语阅读解析', subtitle: '深入文本之秘', practiceCount: 125064, type: 'generate', category: '考试', icon: '🔍', gradient: 'linear-gradient(135deg,#DDF3F1,#A6DED9)' },
  { code: 'speech-draft', title: '英语演讲稿', subtitle: '口才与词汇兼顾', practiceCount: 181149, type: 'generate', category: '写作', icon: '🎤', gradient: 'linear-gradient(135deg,#FFE0EF,#FFB4D7)' },
  { code: 'probation-report', title: '转正总结', subtitle: '职场晋升之路', practiceCount: 160491, type: 'generate', category: '写作', icon: '📊', gradient: 'linear-gradient(135deg,#DDEBFF,#A9C8F5)' },
  { code: 'activity-plan', title: '英语活动策划', subtitle: '创意与语言并行', practiceCount: 135787, type: 'generate', category: '写作', icon: '🎪', gradient: 'linear-gradient(135deg,#FFF0CF,#FFD086)' },
  { code: 'military-terms', title: '实用战场术语', subtitle: '军事英语掌握', practiceCount: 152984, type: 'quiz', category: '词汇', icon: '🎖️', gradient: 'linear-gradient(135deg,#E2E8D5,#BFCBA7)' },
  { code: 'why-why', title: '十万个为什么', subtitle: '知识英语解码', practiceCount: 186272, type: 'dialogue', category: '口语', icon: '💡', gradient: 'linear-gradient(135deg,#FFF4C2,#FFE071)' },
  { code: 'classic-reading', title: '英文名著解析', subtitle: '文学英语鉴赏', practiceCount: 182053, type: 'generate', category: '词汇', icon: '🕯️', gradient: 'linear-gradient(135deg,#F0E4D4,#D9C2A4)' },
  { code: 'finance-terms', title: '金融行业术语', subtitle: '金钱的语言艺术', practiceCount: 177615, type: 'quiz', category: '词汇', icon: '💰', gradient: 'linear-gradient(135deg,#FFF0C9,#F2D083)' },
  { code: 'recipe', title: '美食菜谱', subtitle: '味蕾与英语交织', practiceCount: 102746, type: 'generate', category: '词汇', icon: '🍳', gradient: 'linear-gradient(135deg,#FFE5D2,#FFC09A)' },
  { code: 'myth-english', title: '中国神话学英语', subtitle: '神话故事英语化', practiceCount: 183324, type: 'generate', category: '词汇', icon: '🐉', gradient: 'linear-gradient(135deg,#FFE3D6,#F7B69C)' },
  { code: 'confession', title: '表白英语文案', subtitle: '爱在字里行间', practiceCount: 118457, type: 'generate', category: '写作', icon: '💌', gradient: 'linear-gradient(135deg,#FFDDE6,#FFAEC4)' },
  { code: 'interpreter-zora', title: '同声传译官Zora', subtitle: '实时翻译，沟通无障碍', practiceCount: 102430, type: 'dialogue', category: '口语', icon: '🎧', gradient: 'linear-gradient(135deg,#DDE9FF,#A9C3F2)' },
  { code: 'daily-slang', title: '每日俚语', subtitle: '轻松学，口语溜', practiceCount: 110094, type: 'quiz', category: '词汇', icon: '💬', gradient: 'linear-gradient(135deg,#E6F5D2,#C1E48F)' },
  { code: 'daily-word', title: '每日单词', subtitle: '日积月累，词汇丰富', practiceCount: 126904, type: 'quiz', category: '词汇', icon: '🔤', gradient: 'linear-gradient(135deg,#E2F0FF,#B2D0F0)' },
  { code: 'lisa-tool', title: '英语纠错官Lisa', subtitle: '精准纠错，地道英语', practiceCount: 122592, type: 'dialogue', category: '口语', icon: '✍️', gradient: 'linear-gradient(135deg,#FFE9D2,#F3C89D)' },
  { code: 'wordbook', title: '单词本', subtitle: '随时随地，学单词', practiceCount: 184945, type: 'quiz', category: '词汇', icon: '📒', gradient: 'linear-gradient(135deg,#E8F4E1,#BDDDAF)' },
  { code: 'job-interview', title: '求职面试', subtitle: '技巧传授，脱颖而出', practiceCount: 123201, type: 'dialogue', category: '口语', icon: '💼', gradient: 'linear-gradient(135deg,#DCE6F2,#B2C4D9)' },
  { code: 'postgrad-interview', title: '考研复试', subtitle: '备考攻略，一次通过', practiceCount: 141105, type: 'dialogue', category: '考试', icon: '🎓', gradient: 'linear-gradient(135deg,#E7E2FF,#C3B6FF)' },
  { code: 'negotiation', title: '谈判', subtitle: '谈判高手秘籍', practiceCount: 147572, type: 'dialogue', category: '口语', icon: '🤝', gradient: 'linear-gradient(135deg,#E0F0E6,#AED6BF)' },
  { code: 'application', title: '申请', subtitle: '成功申请指南', practiceCount: 100138, type: 'generate', category: '写作', icon: '📮', gradient: 'linear-gradient(135deg,#E3EEFF,#B4CDF2)' },
  { code: 'debate', title: '辩论', subtitle: '辩论艺术探究', practiceCount: 130909, type: 'dialogue', category: '口语', icon: '⚖️', gradient: 'linear-gradient(135deg,#F1E6D8,#D8C0A2)' },
  { code: 'shopping', title: '购物', subtitle: '精明购物助手', practiceCount: 144212, type: 'dialogue', category: '口语', icon: '🛍️', gradient: 'linear-gradient(135deg,#FFE6F3,#FFB9DA)' },
  { code: 'emergency', title: '应急情况', subtitle: '应急处理专家', practiceCount: 138765, type: 'dialogue', category: '口语', icon: '🚨', gradient: 'linear-gradient(135deg,#FFE0DC,#FFAFA6)' },
  { code: 'essay-correct', title: '英语作文批改', subtitle: '逐句润色，升格表达', practiceCount: 196842, type: 'generate', category: '写作', icon: '📝', gradient: 'linear-gradient(135deg,#FFEAC9,#F6C88A)', hot: true },
  { code: 'number-dictation', title: '英语数字听写', subtitle: '根据你听到的语音写出数字', practiceCount: 112456, type: 'quiz', category: '考试', icon: '🔢', gradient: 'linear-gradient(135deg,#DFF3E3,#A9DDB5)' },
  { code: 'synonym', title: '雅思写作高分同义替换', subtitle: '雅思写作高分同义替换', practiceCount: 108932, type: 'generate', category: '考试', icon: '🔁', gradient: 'linear-gradient(135deg,#FFE3E3,#FFB8B8)' },
  { code: 'ielts-essay', title: '雅思大作文练习', subtitle: '雅思大作文练习，模拟真实考场', practiceCount: 121876, type: 'generate', category: '考试', icon: '🏆', gradient: 'linear-gradient(135deg,#FFF1C7,#FFD979)' },
  { code: 'long-sentence', title: '英文长难句训练', subtitle: '学习并解析长难句', practiceCount: 116820, type: 'generate', category: '考试', icon: '🧵', gradient: 'linear-gradient(135deg,#DFF1F0,#AEDAD6)' },
  { code: 'photo-study', title: '拍图学习', subtitle: '拍一张，讲清楚', practiceCount: 154321, type: 'generate', category: '写作', icon: '📷', gradient: 'linear-gradient(135deg,#D8F5F0,#8BE8DC)', isNew: true },
  { code: 'grammar-explain', title: '英语语法讲解', subtitle: '把语法讲成人话', practiceCount: 143802, type: 'generate', category: '考试', icon: '🔤', gradient: 'linear-gradient(135deg,#E0E8FF,#8FB6FF)' },
];

export const toolCategories: ToolCategory[] = ['全部', '口语', '写作', '词汇', '考试'];

export const toolByCode = (code?: string | null) => tools.find((t) => t.code === code);

export const homeTools = ['photo-study', 'essay-correct', 'speech-draft', 'ielts-essay', 'grammar-explain'] as const;

export const toolGrid = [
  { code: 'photo-study', title: '拍图学习', short: '拍图学习', icon: '📷', gradient: 'linear-gradient(150deg,#8BE8DC,#3BBFB1)' },
  { code: 'speech-draft', title: '英语演讲稿', short: '英语演…', icon: '🎤', gradient: 'linear-gradient(150deg,#A6F36B,#54C13B)' },
  { code: 'essay-correct', title: '英语作文批改润色', short: '英语作…', icon: '✍️', gradient: 'linear-gradient(150deg,#FF9E6B,#EF5B34)' },
  { code: 'ielts-essay', title: '雅思大作文练习', short: '雅思大…', icon: '🏆', gradient: 'linear-gradient(150deg,#7FE3C8,#33B79A)' },
  { code: 'grammar-explain', title: '英语语法讲解', short: '英语语…', icon: '🔤', gradient: 'linear-gradient(150deg,#8FB6FF,#5A6BFF)' },
];
