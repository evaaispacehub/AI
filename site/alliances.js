// What we can do together, and where. Texts are [Chinese, English]
const FIELDS = [
  { hue: '#c07bff', name: ['企业 AI 转型', 'Enterprise AI transformation'], text: ['需求诊断、培训、方案匹配、试点与效果评估。', 'Needs diagnosis, training, solution matching, pilots and evaluation.'] },
  { hue: '#ff5f8f', name: ['全球市场拓展', 'Global market expansion'], text: ['市场验证、客户与渠道连接、本地化和区域业务对接。', 'Market validation, links to customers and channels, localisation and regional business contacts.'] },
  { hue: '#ff9a4a', name: ['数据中心与算力', 'Data centres and compute'], text: ['基础设施资源、技术伙伴、产业需求和项目合作。', 'Infrastructure, technology partners, industry demand and project partnerships.'] },
  { hue: '#ffd23f', name: ['教育与人才', 'Education and talent'], text: ['联合课程、实践项目、师资与人才培养。', 'Joint courses, practical projects, teaching staff and talent development.'] },
  { hue: '#9be65a', name: ['研究与 AI 向善', 'Research and AI for good'], text: ['行业研究、白皮书、专家访谈与社会影响讨论。', 'Industry research, white papers, expert interviews and discussion of social impact.'] },
  { hue: '#25e0c8', name: ['活动与媒体', 'Events and media'], text: ['联合活动、赛事、访谈、品牌内容和生态交流。', 'Joint events, competitions, interviews, branded content and exchange.'] },
  { hue: '#6ba1ff', name: ['投资与项目连接', 'Investment and projects'], text: ['项目展示、投资逻辑交流与资本资源对接。', 'Project showcases, investment talks and introductions to capital.'] },
];
// stage: done (we are there or have held something), soon (date set), plan
const PLACES = [
  { stage: 'done', name: ['新加坡', 'Singapore'], state: ['总部所在地', 'Headquarters'], text: ['双总部架构合规落地、投资机构对接与数据隔离沙盒', 'Dual headquarters setup and compliance, introductions to investors, and data isolation sandboxes'], event: 41 },
  { stage: 'done', name: ['中国 · 深圳 / 大湾区', 'China · Shenzhen / Greater Bay Area'], state: ['办过合作活动', 'Partner event held'], text: ['实体供应链对接、异构算力集群协同与模型跨境出海', 'Hardware supply chain matching, coordination of mixed compute clusters, and taking models abroad'], event: 12 },
  { stage: 'done', name: ['马来西亚 · 新山 / 吉隆坡', 'Malaysia · Johor Bahru / Kuala Lumpur'], state: ['吉隆坡办过活动', 'Events held in Kuala Lumpur'], text: ['数字文娱产业落地、跨国绿色算力机房与高校 AI 联合实训', 'Digital entertainment projects, cross-border green compute facilities and AI training with universities'], event: 35 },
  { stage: 'done', name: ['泰国 · 曼谷', 'Thailand · Bangkok'], state: ['办过首次聚会', 'First meetup held'], text: ['文旅数智化零售方案、生成式多语言内容与东盟辐射枢纽', 'Digital retail for tourism, multilingual generative content and a base for reaching ASEAN'], event: 51 },
  { stage: 'done', name: ['印度尼西亚 · 雅加达 / 巴淡', 'Indonesia · Jakarta / Batam'], state: ['考察洽谈过', 'Visited, in talks'], text: ['高并发金融科技、东南亚电商场景智能体与自贸岛数据隔离特区', 'High-volume fintech, agents for Southeast Asian e-commerce, and data isolation in free trade zones'], event: 14 },
  { stage: 'soon', name: ['日本 · 东京', 'Japan · Tokyo'], state: ['2027 年 1 月首场活动', 'First event January 2027'], photo: ['2026 年 6 月与当地团队交流', 'With a local team, June 2026'], text: ['具身智能实地沙盒、精密工业机器人算法与跨国商社 CVC 对接', 'Real-world testing for embodied AI, precision industrial robot algorithms, and links to trading house CVCs'], event: 6 },
  { stage: 'done', name: ['线上 · 亚洲 / 欧洲 / 北美 / 澳洲', 'Online · Asia / Europe / North America / Australia'], state: ['2026 年 8 月，宣发支持', 'August 2026, promotion partner'], photo: ['HerSpace 全球女性创业交流大会', 'HerSpace global conference for women founders'], about: ['这场线上大会', 'About this online event'], text: ['四个分会场，连接 50 多个国家的华人女性创业者', 'Four regional sessions for Chinese-speaking women founders from more than 50 countries'], event: 15 },
  { stage: 'plan', name: ['越南 · 胡志明市', 'Vietnam · Ho Chi Minh City'], state: ['规划中', 'Being planned'], text: ['高性价比离岸工程团队、微服务测试与东盟年轻化算法人才储备', 'Cost-effective offshore engineering teams, microservice testing and a pipeline of young ASEAN algorithm talent'] },
  { stage: 'plan', name: ['中东 · 迪拜 / 利雅得', 'Middle East · Dubai / Riyadh'], state: ['规划中', 'Being planned'], text: ['主权多语种大模型训练、巨型智慧城建与海湾母基金资本双向流动', 'Sovereign multilingual model training, large smart city projects, and two-way capital flow with Gulf funds of funds'] },
  { stage: 'plan', name: ['欧洲 · 慕尼黑 / 伦敦', 'Europe · Munich / London'], state: ['规划中', 'Being planned'], text: ['EU AI Act 合规安全沙盒、工业 4.0 协同控制与生物医药智算', 'EU AI Act compliance sandbox, Industry 4.0 control systems and biomedical computing'] },
];
