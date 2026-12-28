// What we can do together, where, and with whom. Texts are [Chinese, English]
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
const PARTNERS = [
  { logo: ['usmart.webp', 150], name: ['uSMART', 'uSMART'], kind: ['限定范围的独家合作', 'Exclusive, limited scope'], text: ['AI 时代投资逻辑大赛合作；独家身份限定于已约定的合作范围。', 'Partnership on the AI-Era Investment Thesis Challenge. Exclusivity is limited to the agreed scope.'] },
  { logo: ['jababeka.webp', 124], name: ['JABABEKA', 'JABABEKA'], kind: ['基础设施合作', 'Infrastructure'], text: ['印尼数据中心。协同规划东南亚算力基础设施与园区企业智能化升级。', 'Data centres in Indonesia: planning compute infrastructure for Southeast Asia and AI upgrades for companies on the estate.'] },
  { logo: ['nvic.webp', 172], name: ['NVIC 新益国际学院', 'NVIC'], kind: ['战略共建合作', 'Strategic partnership'], text: ['AI 创业孵化器、AI 人才创造营、AI 创业创新研究院。', 'AI startup incubator, AI talent camp and AI innovation research institute.'] },
  { logo: ['ogbc.webp', 56], name: ['Edge Mediatech · OGBC Group', 'Edge Mediatech · OGBC Group'], kind: ['联合主办合作', 'Co-host'], text: ['在新加坡 F1 大奖赛赛季（GPSS）期间联合呈现电竞赛车嘉年华与全球 AIGC 赛车视频创作者挑战赛。', 'An esports racing carnival and a global AIGC racing video challenge during Singapore’s F1 Grand Prix season (GPSS).'] },
  { name: ['马来汉文化中心', 'Malaysian Han Culture Centre'], kind: ['教育培训合作', 'Education and training'], text: ['AI 教育与 AIGC 培训合作，聚焦多语言 AIGC 工具、青年数字技能实训与跨文化产业培训。', 'AI education and AIGC training: multilingual AIGC tools, digital skills for young people and cross-cultural industry training.'] },
  { logo: ['connext.webp', 168], name: ['NUS ConNeXT', 'NUS ConNeXT'], kind: ['学生社团活动合作', 'Student club events'], text: ['AI × Quant Lab 社区活动合作。合作对象是学生组织，不是新加坡国立大学校方的官方合作。', 'AI × Quant Lab community events. This is with a student organisation, not an official partnership with the university.'] },
  { name: ['南洋论坛', 'Nanyang Forum'], kind: ['活动合作，逐场确认', 'Events, confirmed one by one'], text: ['围绕亚太经贸、科技创新与宏观产业议题展开单场活动合作。', 'Individual events on Asia-Pacific trade, technology and the wider economy.'] },
  { logo: ['help-and-grow.webp', 164], name: ['HELP AND GROW LIMITED', 'HELP AND GROW LIMITED'], kind: ['落地交付合作', 'Delivery'], text: ['B2B 咨询与软件搭建合作。', 'B2B consulting and software builds.'] },
  { logo: ['alliance-for-good.webp', 158], name: ['Alliance for Good', 'Alliance for Good'], kind: ['拟议合作，待双方确认', 'Proposed, awaiting confirmation'], text: ['AI 向善白皮书拟议合作，目前仍是待双方确认的提案。', 'A proposed AI for Good white paper. It is still a proposal awaiting confirmation by both sides.'] },
];
// Partners and communities: logos only, the same in both languages. [file in site/logos/, name, width in px]
const LOGOS = [
  ['usmart.webp', 'uSMART', 170], ['jababeka.webp', 'JABABEKA', 134], ['epic-connector.webp', 'EPIC Connector', 172], ['nvic.webp', 'NVIC New Vantage International College', 188], ['beluga-global.webp', 'Beluga Global 白鲸出海', 190],
  ['connext.webp', 'NUS ConNeXT', 180], ['all-ai.webp', 'ALL AI Singapore', 84], ['implic-capital.svg', 'Implic Capital', 160], ['mixer-ai.webp', 'MiXer AI', 184], ['ntu-alumni-finance.webp', 'NTU Alumni Association, Finance', 58], ['zhanwairen.webp', '栈外人', 168],
  ['saia.webp', 'SAIA Singapore A.I. Association', 180], ['alliance-for-good.webp', 'Alliance for Good', 168], ['best-help.webp', 'Best Help', 146], ['onesyn.svg', 'OneSyn.ai', 166], ['catjam.webp', 'CatJam Film Fund', 176], ['man.webp', '满', 82],
  ['selectdb.webp', 'SelectDB', 186], ['match-advisory.webp', 'Match Advisory', 100], ['ventured.webp', 'VentureD', 186], ['cuiniuhui.webp', '崔牛会 Cui Niu Hui', 132], ['ogbc.webp', 'OGBC Group', 60], ['help-and-grow.webp', 'Help And Grow', 164],
  ['unique-research.webp', '非凡产研 Unique Research', 186], ['cn.webp', 'CN', 78], ['scbpa.webp', 'SCBPA', 172], ['lumate.webp', 'LUMATE', 160], ['sisc.webp', 'SISC', 72],
];
