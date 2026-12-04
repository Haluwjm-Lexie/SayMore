export interface Word {
  id: string;
  bookId: string;
  word: string;
  phonetic: string;
  meaning: string;
  example: string;
  exampleCn: string;
  collocation?: string;
}

export interface WordBook {
  id: string;
  name: string;
  subtitle: string;
  total: number;
  cover: string;
  badge: string;
  emoji?: string;
}

export const wordbooks: WordBook[] = [
  {
    id: 'ielts-core',
    name: '雅思核心',
    subtitle: 'IELTS Core Vocabulary',
    total: 3485,
    cover: 'linear-gradient(150deg,#2B4C8C,#1E3A6E)',
    badge: 'IELTS',
  },
  {
    id: 'ket',
    name: 'KET 核心',
    subtitle: 'KET Vocabulary',
    total: 1500,
    cover: 'linear-gradient(150deg,#4FA98C,#2F7C66)',
    badge: 'KET',
  },
  {
    id: 'pet',
    name: 'PET 核心',
    subtitle: 'PET Vocabulary',
    total: 3000,
    cover: 'linear-gradient(150deg,#C97B4A,#9E5530)',
    badge: 'PET',
  },
];

const W = (
  bookId: string,
  i: number,
  word: string,
  phonetic: string,
  meaning: string,
  example: string,
  exampleCn: string,
  collocation?: string,
): Word => ({ id: `${bookId}-${i}`, bookId, word, phonetic, meaning, example, exampleCn, collocation });

const ielts: [string, string, string, string, string, string?][] = [
  ['analyse', '/ˈænəlaɪz/', 'v. 分析', 'We need to analyse the results carefully.', '我们需要仔细分析结果。', 'analyse data 分析数据'],
  ['benefit', '/ˈbenɪfɪt/', 'n. 好处；v. 受益', 'Regular exercise brings many benefits.', '规律运动带来很多好处。', 'benefit from 从…受益'],
  ['circumstance', '/ˈsɜːkəmstəns/', 'n. 情况，环境', 'Under no circumstances should you give up.', '任何情况下你都不应放弃。', 'in these circumstances 在这种情况下'],
  ['consequence', '/ˈkɒnsɪkwəns/', 'n. 结果，后果', 'Climate change has serious consequences.', '气候变化有严重后果。', 'as a consequence 因此'],
  ['considerable', '/kənˈsɪdərəbl/', 'adj. 相当大的', 'The project required considerable effort.', '这个项目需要相当大的努力。', 'a considerable amount of 大量的'],
  ['crucial', '/ˈkruːʃl/', 'adj. 至关重要的', 'Communication is crucial to teamwork.', '沟通对团队合作至关重要。', 'crucial to / for'],
  ['decline', '/dɪˈklaɪn/', 'v./n. 下降；拒绝', 'Sales declined sharply last year.', '去年销量大幅下降。', 'a sharp decline 急剧下降'],
  ['demonstrate', '/ˈdemənstreɪt/', 'v. 证明；演示', 'The study demonstrates a clear link.', '该研究证明了明显的关联。', 'demonstrate that…'],
  ['economy', '/ɪˈkɒnəmi/', 'n. 经济', 'The local economy depends on tourism.', '当地经济依赖旅游业。', 'the global economy 全球经济'],
  ['environment', '/ɪnˈvaɪrənmənt/', 'n. 环境', 'We should protect the environment.', '我们应该保护环境。', 'environmental protection 环境保护'],
  ['evidence', '/ˈevɪdəns/', 'n. 证据', 'There is little evidence for this claim.', '这个说法几乎没有证据。', 'strong evidence 有力证据'],
  ['factor', '/ˈfæktə/', 'n. 因素', 'Cost is a key factor in the decision.', '成本是决策的关键因素。', 'a key factor 关键因素'],
  ['generate', '/ˈdʒenəreɪt/', 'v. 产生，创造', 'The plan will generate new jobs.', '该计划将创造新的就业。', 'generate income 创造收入'],
  ['impact', '/ˈɪmpækt/', 'n./v. 影响', 'Technology has a huge impact on education.', '技术对教育有巨大影响。', 'have an impact on'],
  ['individual', '/ˌɪndɪˈvɪdʒuəl/', 'n. 个人 adj. 个别的', 'Each individual learns differently.', '每个人学习方式不同。', 'individual needs 个人需求'],
  ['maintain', '/meɪnˈteɪn/', 'v. 保持；维护', 'It is hard to maintain a healthy diet.', '保持健康饮食很难。', 'maintain a balance 保持平衡'],
  ['majority', '/məˈdʒɒrəti/', 'n. 大多数', 'The majority of students agreed.', '大多数学生同意。', 'the vast majority 绝大多数'],
  ['measure', '/ˈmeʒə/', 'n. 措施 v. 测量', 'The government took new measures.', '政府采取了新措施。', 'take measures 采取措施'],
  ['negotiate', '/nɪˈɡəʊʃieɪt/', 'v. 谈判', 'They negotiated a better price.', '他们谈到了更好的价格。', 'negotiate with sb 与某人谈判'],
  ['obtain', '/əbˈteɪn/', 'v. 获得', 'You can obtain the form online.', '你可以在网上获取表格。', 'obtain permission 获得许可'],
  ['participate', '/pɑːˈtɪsɪpeɪt/', 'v. 参与', 'Everyone is encouraged to participate.', '鼓励每个人参与。', 'participate in 参加'],
  ['particular', '/pəˈtɪkjələ/', 'adj. 特定的', 'Pay attention to this particular detail.', '注意这个特定细节。', 'in particular 尤其'],
  ['policy', '/ˈpɒləsi/', 'n. 政策', 'The new policy starts in May.', '新政策五月开始实施。', 'public policy 公共政策'],
  ['potential', '/pəˈtenʃl/', 'n. 潜力 adj. 潜在的', 'She has great potential.', '她潜力很大。', 'reach one’s potential 发挥潜力'],
  ['previous', '/ˈpriːviəs/', 'adj. 以前的', 'My previous job was in marketing.', '我上一份工作是市场营销。', 'the previous year 前一年'],
  ['require', '/rɪˈkwaɪə/', 'v. 需要，要求', 'This job requires patience.', '这份工作需要耐心。', 'require attention 需要关注'],
  ['significant', '/sɪɡˈnɪfɪkənt/', 'adj. 显著的', 'There was a significant improvement.', '有显著提升。', 'a significant difference 显著差异'],
  ['strategy', '/ˈstrætədʒi/', 'n. 策略', 'We need a new marketing strategy.', '我们需要新的营销策略。', 'develop a strategy 制定策略'],
  ['survey', '/ˈsɜːveɪ/', 'n. 调查 v. 调查', 'A survey of 500 adults was conducted.', '对 500 名成年人进行了调查。', 'conduct a survey 开展调查'],
  ['tend', '/tend/', 'v. 倾向于', 'People tend to forget names.', '人们容易忘记名字。', 'tend to do 倾向于做'],
];

const ket: [string, string, string, string, string, string?][] = [
  ['apple', '/ˈæpl/', 'n. 苹果', 'I eat an apple every morning.', '我每天早上吃一个苹果。', 'an apple a day'],
  ['breakfast', '/ˈbrekfəst/', 'n. 早餐', 'We had breakfast at seven.', '我们七点吃了早餐。', 'have breakfast 吃早餐'],
  ['cousin', '/ˈkʌzn/', 'n. 堂/表兄弟姐妹', 'My cousin lives in London.', '我表姐住在伦敦。'],
  ['holiday', '/ˈhɒlədeɪ/', 'n. 假期', 'We go on holiday in July.', '我们七月去度假。', 'on holiday 在度假'],
  ['hospital', '/ˈhɒspɪtl/', 'n. 医院', 'She works in a hospital.', '她在医院工作。', 'go to hospital 去医院'],
  ['library', '/ˈlaɪbrəri/', 'n. 图书馆', 'The library is next to the park.', '图书馆在公园旁边。'],
  ['market', '/ˈmɑːkɪt/', 'n. 市场', 'We buy fruit at the market.', '我们在市场买水果。'],
  ['message', '/ˈmesɪdʒ/', 'n. 消息', 'I sent him a message.', '我给他发了条消息。', 'send a message 发消息'],
  ['neighbour', '/ˈneɪbə/', 'n. 邻居', 'Our neighbour has two dogs.', '我们的邻居有两只狗。'],
  ['picnic', '/ˈpɪknɪk/', 'n. 野餐', 'We had a picnic in the park.', '我们在公园野餐。', 'go on a picnic 去野餐'],
  ['present', '/ˈpreznt/', 'n. 礼物', 'I bought a present for my mum.', '我给妈妈买了礼物。'],
  ['restaurant', '/ˈrestrɒnt/', 'n. 餐馆', 'This restaurant is always busy.', '这家餐馆总是很忙。'],
  ['sandwich', '/ˈsænwɪdʒ/', 'n. 三明治', 'I made a cheese sandwich.', '我做了一个奶酪三明治。'],
  ['station', '/ˈsteɪʃn/', 'n. 车站', 'The train station is over there.', '火车站在那边。', 'railway station 火车站'],
  ['umbrella', '/ʌmˈbrelə/', 'n. 雨伞', 'Take an umbrella — it may rain.', '带把伞，可能会下雨。'],
  ['weather', '/ˈweðə/', 'n. 天气', 'The weather is lovely today.', '今天天气真好。'],
  ['weekend', '/ˌwiːkˈend/', 'n. 周末', 'What are you doing this weekend?', '这个周末你做什么？', 'at the weekend 在周末'],
  ['bicycle', '/ˈbaɪsɪkl/', 'n. 自行车', 'I ride my bicycle to school.', '我骑自行车上学。', 'ride a bicycle 骑车'],
  ['birthday', '/ˈbɜːθdeɪ/', 'n. 生日', 'Happy birthday to you!', '祝你生日快乐！', 'birthday party 生日派对'],
  ['camera', '/ˈkæmrə/', 'n. 相机', 'She takes photos with her camera.', '她用相机拍照。'],
  ['dentist', '/ˈdentɪst/', 'n. 牙医', 'I have to see the dentist.', '我得去看牙医。'],
  ['dinner', '/ˈdɪnə/', 'n. 晚餐', 'We have dinner at half past six.', '我们六点半吃晚饭。', 'have dinner 吃晚饭'],
  ['homework', '/ˈhəʊmwɜːk/', 'n. 作业', 'I finished my homework early.', '我很早就写完作业了。', 'do homework 做作业'],
  ['invitation', '/ˌɪnvɪˈteɪʃn/', 'n. 邀请', 'Thanks for the invitation.', '谢谢邀请。', 'accept an invitation 接受邀请'],
  ['journey', '/ˈdʒɜːni/', 'n. 旅程', 'The journey takes two hours.', '旅程需要两小时。'],
  ['kitchen', '/ˈkɪtʃɪn/', 'n. 厨房', 'Mum is cooking in the kitchen.', '妈妈在厨房做饭。'],
  ['letter', '/ˈletə/', 'n. 信', 'I wrote a letter to my friend.', '我给朋友写了封信。'],
  ['museum', '/mjuˈziːəm/', 'n. 博物馆', 'The museum opens at nine.', '博物馆九点开门。'],
  ['hobby', '/ˈhɒbi/', 'n. 爱好', 'Reading is my favourite hobby.', '阅读是我最喜欢的爱好。'],
  ['ticket', '/ˈtɪkɪt/', 'n. 票', 'Two tickets for the film, please.', '请给我两张电影票。'],
];

const pet: [string, string, string, string, string, string?][] = [
  ['achievement', '/əˈtʃiːvmənt/', 'n. 成就', 'Winning the match was a big achievement.', '赢得比赛是很大的成就。'],
  ['advertise', '/ˈædvətaɪz/', 'v. 做广告', 'They advertise the product online.', '他们在网上推销该产品。'],
  ['appointment', '/əˈpɔɪntmənt/', 'n. 预约', 'I have a dentist appointment at three.', '我三点约了牙医。', 'make an appointment 预约'],
  ['arrangement', '/əˈreɪndʒmənt/', 'n. 安排', 'Let me confirm the arrangements.', '让我确认一下安排。', 'make arrangements 做安排'],
  ['competition', '/ˌkɒmpəˈtɪʃn/', 'n. 比赛', 'She won the singing competition.', '她赢得了歌唱比赛。'],
  ['confident', '/ˈkɒnfɪdənt/', 'adj. 自信的', 'He is confident about the exam.', '他对考试很有信心。', 'be confident of 对…有信心'],
  ['convenient', '/kənˈviːniənt/', 'adj. 方便的', 'Is Friday convenient for you?', '周五你方便吗？'],
  ['decision', '/dɪˈsɪʒn/', 'n. 决定', 'It was a difficult decision.', '这是一个艰难的决定。', 'make a decision 做决定'],
  ['describe', '/dɪˈskraɪb/', 'v. 描述', 'Can you describe the man?', '你能描述一下那个人吗？'],
  ['develop', '/dɪˈveləp/', 'v. 发展', 'The city has developed quickly.', '这座城市发展很快。'],
  ['disappointed', '/ˌdɪsəˈpɔɪntɪd/', 'adj. 失望的', 'I was disappointed with the result.', '我对结果很失望。', 'be disappointed with'],
  ['discuss', '/dɪˈskʌs/', 'v. 讨论', 'We discussed the plan at lunch.', '我们午饭时讨论了计划。', 'discuss sth with sb'],
  ['especially', '/ɪˈspeʃəli/', 'adv. 尤其', 'I love fruit, especially mangoes.', '我喜欢水果，尤其是芒果。'],
  ['experience', '/ɪkˈspɪəriəns/', 'n. 经验；经历', 'She has five years of experience.', '她有五年经验。'],
  ['familiar', '/fəˈmɪliə/', 'adj. 熟悉的', 'This place looks familiar.', '这个地方看起来眼熟。', 'be familiar with 熟悉'],
  ['foreign', '/ˈfɒrən/', 'adj. 外国的', 'He speaks two foreign languages.', '他会说两门外语。'],
  ['imagine', '/ɪˈmædʒɪn/', 'v. 想象', 'Imagine you are on a beach.', '想象你在海滩上。'],
  ['improve', '/ɪmˈpruːv/', 'v. 提高', 'I want to improve my speaking.', '我想提高口语。'],
  ['independent', '/ˌɪndɪˈpendənt/', 'adj. 独立的', 'She became independent at eighteen.', '她十八岁就独立了。'],
  ['passenger', '/ˈpæsɪndʒə/', 'n. 乘客', 'Passengers should keep their seats.', '乘客应留在座位上。'],
  ['opportunity', '/ˌɒpəˈtjuːnəti/', 'n. 机会', 'This is a great opportunity to learn.', '这是学习的好机会。', 'take an opportunity 抓住机会'],
  ['organise', '/ˈɔːɡənaɪz/', 'v. 组织', 'They organised a charity run.', '他们组织了一场慈善跑。'],
  ['prefer', '/prɪˈfɜː/', 'v. 更喜欢', 'I prefer tea to coffee.', '比起咖啡我更喜欢茶。', 'prefer A to B'],
  ['prepare', '/prɪˈpeə/', 'v. 准备', 'We need to prepare for the meeting.', '我们需要为会议做准备。', 'prepare for 为…做准备'],
  ['receive', '/rɪˈsiːv/', 'v. 收到', 'I received your email this morning.', '我今早收到了你的邮件。'],
  ['recommend', '/ˌrekəˈmend/', 'v. 推荐', 'Can you recommend a good hotel?', '你能推荐一家好酒店吗？', 'recommend doing 建议做'],
  ['responsibility', '/rɪˌspɒnsəˈbɪləti/', 'n. 责任', 'Safety is everyone’s responsibility.', '安全是每个人的责任。'],
  ['suggestion', '/səˈdʒestʃən/', 'n. 建议', 'Do you have any suggestions?', '你有什么建议吗？'],
  ['volunteer', '/ˌvɒlənˈtɪə/', 'n. 志愿者 v. 自愿', 'She volunteers at the animal shelter.', '她在动物收容所做志愿者。'],
  ['wedding', '/ˈwedɪŋ/', 'n. 婚礼', 'Their wedding is in June.', '他们的婚礼在六月。'],
];

export const words: Word[] = [
  ...ielts.map((w, i) => W('ielts-core', i, ...w)),
  ...ket.map((w, i) => W('ket', i, ...w)),
  ...pet.map((w, i) => W('pet', i, ...w)),
];

export const wordsByBook = (bookId: string) => words.filter((w) => w.bookId === bookId);
export const bookById = (id: string) => wordbooks.find((b) => b.id === id) ?? wordbooks[0];
