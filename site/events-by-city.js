// Events by city, grouped into the six gateways.
const EVENTS = {
 "singapore": [
  {
   "gate": "talk",
   "date": "2027 年 1 月 24 日",
   "role": "科技媒体支持 · 定向邀请",
   "title": "2027 The Future of Living｜生活的未来式",
   "href": "events.html",
   "id": "singapore"
  },
  {
   "gate": "talk",
   "date": "2027 年 1 月 24 日",
   "role": "晚间合作伙伴 · 报名中",
   "title": "2027 新加坡 ECSTATIC DANCE｜生命的庆典",
   "href": "events.html",
   "id": "singapore"
  },
  {
   "id": 43,
   "gate": "talk",
   "date": "12 月 12 日",
   "role": "生态支持",
   "title": "首届国际健康、幸福与长寿大会（H2L Singapore 2026）",
   "photo": "p/e43-1.jpg"
  },
  {
   "id": 41,
   "gate": "manage",
   "date": "12 月 10 日",
   "role": "联合主办",
   "title": "Dola Work × Lark 新加坡首场分享会",
   "photo": "c/41.webp"
  },
  {
   "id": 60,
   "gate": "talk",
   "date": "12 月",
   "role": "受邀出席",
   "title": "AI 动画长片《疍家风云》新加坡首映",
   "photo": "c/60.webp"
  },
  {
   "id": 34,
   "gate": "talk",
   "date": "11 月 27 日",
   "role": "生态支持",
   "title": "新加坡 AI 社群大集结：重新定义未来的工作",
   "photo": "c/34.webp"
  },
  {
   "id": 33,
   "gate": "talk",
   "date": "11 月 21 日",
   "role": "联合主办",
   "title": "Before the Consensus, At the Source",
   "photo": "c/33.webp"
  },
  {
   "id": 32,
   "gate": "learn",
   "date": "11 月 18 日",
   "role": "活动支持",
   "title": "AI 实操工作坊：手把手部署 CRM Agent",
   "photo": "c/32.webp"
  },
  {
   "id": 27,
   "gate": "manage",
   "date": "11 月 07 日",
   "role": "圆桌主持",
   "title": "AI for Good · 企业 AI 圆桌主持",
   "photo": "c/27.webp"
  },
  {
   "id": 31,
   "gate": "find",
   "date": "11 月 06 日",
   "role": "联合主办",
   "title": "Embodied AI：从实验室到产业",
   "photo": "c/31.webp"
  },
  {
   "id": 28,
   "gate": "learn",
   "date": "11 月 03 日",
   "role": "分享嘉宾",
   "title": "《笑看风云行善路》第 167 期导读会",
   "photo": "c/28.webp"
  },
  {
   "id": 36,
   "gate": "invest",
   "date": "11 月",
   "role": "受邀参加",
   "title": "长江商学院 · AI × 新金融 × 全球产业变革",
   "photo": "c/36.webp"
  },
  {
   "id": 47,
   "gate": "invest",
   "date": "11 月",
   "role": "现场报道",
   "title": "新加坡金融科技节 SFF 现场报道",
   "photo": "c/47.webp"
  },
  {
   "id": 48,
   "gate": "talk",
   "date": "11 月",
   "role": "受邀参加",
   "title": "金狮大赏 · AI 与影视",
   "photo": "c/48.webp"
  },
  {
   "id": 45,
   "gate": "find",
   "date": "10 月 27 日",
   "role": "受邀参加",
   "title": "SWITCH 新加坡科技创新周",
   "photo": "c/45.webp"
  },
  {
   "id": 22,
   "gate": "talk",
   "date": "10 月 16 日",
   "role": "受邀分享",
   "title": "翡翠山年度思想峰会 · 重启新增长",
   "photo": "c/22.webp"
  },
  {
   "id": 21,
   "gate": "talk",
   "date": "10 月 08 日",
   "role": "宣发支持",
   "title": "AI for Humanity 影响力论坛 × AICON 2026",
   "photo": "c/21.webp"
  },
  {
   "id": 25,
   "gate": "talk",
   "date": "10 月",
   "role": "联合发起",
   "title": "GPSS F1 电竞嘉年华与 AIGC 赛车视频挑战",
   "photo": "c/25.webp"
  },
  {
   "id": 49,
   "gate": "manage",
   "date": "10 月",
   "role": "受邀参加",
   "title": "SME Go Digital Day 2026",
   "photo": "c/49.webp"
  },
  {
   "id": 58,
   "gate": "invest",
   "date": "10 月",
   "role": "参会",
   "title": "TOKEN2049 新加坡",
   "photo": "c/58.webp"
  },
  {
   "id": 50,
   "gate": "find",
   "date": "9 月 29 日",
   "role": "受邀参加",
   "title": "Tech Week Singapore 2026",
   "photo": "c/50.webp"
  },
  {
   "id": 16,
   "gate": "talk",
   "date": "9 月 29 日",
   "role": "会员福利",
   "title": "AI SPACEHUB × 启航财富 · 社群伙伴健康福利",
   "photo": "c/16.webp"
  },
  {
   "id": 17,
   "gate": "find",
   "date": "9 月 17 日",
   "role": "圆桌嘉宾",
   "title": "Applied AI Summit · 白鲸出海",
   "photo": "c/17.webp"
  },
  {
   "id": 19,
   "gate": "invest",
   "date": "9 月 11 日",
   "role": "联合举办",
   "title": "AI × Quant Lab #03 · AI 量化共创实验室",
   "photo": "c/19.webp"
  },
  {
   "id": 52,
   "gate": "find",
   "date": "9 月",
   "role": "参会",
   "title": "2026 新中商务论坛",
   "photo": "c/52.webp"
  },
  {
   "id": 11,
   "gate": "invest",
   "date": "8 月 18 日",
   "role": "联合主办",
   "title": "AI 投资开放麦 · AI 未来投资家大赛发布",
   "photo": "c/11.webp"
  },
  {
   "id": 53,
   "gate": "learn",
   "date": "8 月 08 日",
   "role": "参会",
   "title": "《人本人工智能》中文版新书对谈",
   "photo": "c/53.webp"
  },
  {
   "id": 10,
   "gate": "find",
   "date": "8 月 03 日",
   "role": "受邀参加",
   "title": "Founder Park AGI Playground 2026 · 新加坡",
   "photo": "c/10.webp"
  },
  {
   "id": 8,
   "gate": "learn",
   "date": "8 月 02 日",
   "role": "联合主办",
   "title": "Never Fired 创业系列工作坊",
   "photo": "c/08.webp"
  },
  {
   "id": 3,
   "gate": "talk",
   "date": "7 月 31 日",
   "role": "联合主办",
   "title": "AI Founder Afternoon Tea 下午茶交流会",
   "photo": "c/03.webp"
  },
  {
   "id": 54,
   "gate": "talk",
   "date": "7 月 31 日",
   "role": "参会",
   "title": "Women in AI Summit",
   "photo": "c/54.webp"
  },
  {
   "id": 7,
   "gate": "learn",
   "date": "7 月 22 日",
   "role": "宣发支持",
   "title": "《Never Fired》新书发布暨作者签售会",
   "photo": "c/07.webp"
  },
  {
   "id": 2,
   "gate": "learn",
   "date": "7 月 16 日",
   "role": "联合主办",
   "title": "十字路口 AI 开放麦 · 新加坡首场",
   "photo": "c/02.webp"
  },
  {
   "id": 4,
   "gate": "talk",
   "date": "7 月",
   "role": "受邀分享",
   "title": "Fragomen 高管圆桌闭门会",
   "photo": "c/04.webp"
  },
  {
   "id": 57,
   "gate": "learn",
   "date": "7 月",
   "role": "参会",
   "title": "智见未来：AI 时代企业发展的机遇与实践",
   "photo": "c/57.webp"
  },
  {
   "id": 1,
   "gate": "talk",
   "date": "6 月",
   "role": "社群聚会",
   "title": "新加坡 AI 圈聚会",
   "photo": "c/01.webp"
  },
  {
   "id": 5,
   "gate": "invest",
   "date": "6 月",
   "role": "受邀参加",
   "title": "吴世春创投闭门会",
   "photo": "c/05.webp"
  }
 ],
 "kuala-lumpur": [
  {
   "id": 44,
   "gate": "manage",
   "date": "12 月 20 日",
   "role": "主办",
   "title": "AI Agent 年终述职大赛 · AGENTS ON REVIEW｜2026 年，你的 Agent 真的上岗了吗？",
   "photo": "c/44.webp"
  },
  {
   "id": 40,
   "gate": "invest",
   "date": "12 月",
   "role": "生态伙伴",
   "title": "马来西亚东海岸经济特区 ECER 投资交流",
   "photo": "c/40.webp"
  },
  {
   "id": 59,
   "gate": "talk",
   "date": "11 月 26 日",
   "role": "受邀参加",
   "title": "Seedance@Kuala Lumpur",
   "photo": "c/59.webp"
  },
  {
   "id": 35,
   "gate": "talk",
   "date": "11 月 25 日",
   "role": "主办",
   "title": "吉隆坡 AI 创业交流局",
   "photo": "c/35.webp"
  }
 ],
 "shanghai": [
  {
   "gate": "talk",
   "date": "2027 年 1 月 17 日",
   "role": "生态支持 · 报名中",
   "title": "GO SUMMIT 年度 Founder Showcase｜AI & Physical AI",
   "href": "events.html",
   "id": "shanghai"
  },
  {
   "id": 61,
   "gate": "find",
   "date": "11 月",
   "role": "联合发起",
   "title": "沪新 AI 智能体出海挑战赛",
   "photo": "c/61.webp"
  },
  {
   "id": 55,
   "gate": "find",
   "date": "10 月 30 日",
   "role": "受邀参加",
   "title": "张江「从开源创新到全球增长」开放日",
   "photo": "c/55.webp"
  },
  {
   "id": 9,
   "gate": "talk",
   "date": "7 月",
   "role": "参会",
   "title": "WAIC 世界人工智能大会 · 新加坡 AI 小分队",
   "photo": "c/09.webp"
  }
 ],
 "beijing": [
  {
   "id": 46,
   "gate": "manage",
   "date": "11 月 14 日",
   "role": "生态伙伴",
   "title": "AI OPEN DAY｜实时数据与 AI Agent 出海增长专场",
   "photo": "c/46.webp"
  },
  {
   "id": 62,
   "gate": "manage",
   "date": "11 月 13 日",
   "role": "生态伙伴",
   "title": "2026 中国企业 AI 大会｜REBUILD 重构",
   "photo": "c/62.webp"
  },
  {
   "id": 20,
   "gate": "talk",
   "date": "9 月",
   "role": "受邀出席",
   "title": "全球弗雷德奖颁奖典礼暨国际经贸文化合作高端论坛",
   "photo": "c/20.webp"
  },
  {
   "id": 56,
   "gate": "find",
   "date": "9 月",
   "role": "参会",
   "title": "北京 ATOX Founder House 交流",
   "photo": "c/56.webp"
  }
 ],
 "shenzhen": [
  {
   "id": 12,
   "gate": "find",
   "date": "8 月 21 日",
   "role": "生态伙伴",
   "title": "AI SPACEHUB × OpenMax 中国行 · 深圳站",
   "photo": "c/12.webp"
  }
 ],
 "jakarta": [
  {
   "id": 14,
   "gate": "find",
   "date": "8 月",
   "role": "战略合作",
   "title": "AI SPACEHUB × JABABEKA · 雅加达考察",
   "photo": "c/14.webp"
  }
 ],
 "tokyo": [
  {
   "gate": "manage",
   "date": "2027 年 1 月 11 日",
   "role": "主办 · 报名中",
   "title": "AI Agent 上岗第二年：从跑通到跑深",
   "href": "events.html",
   "id": "tokyo"
  },
  {
   "id": 6,
   "gate": "find",
   "date": "6 月",
   "role": "伙伴交流",
   "title": "东京：与 TikTok 直播与 AIGC 团队交流",
   "photo": "c/06.webp"
  }
 ],
 "bangkok": [
  {
   "id": 51,
   "gate": "talk",
   "date": "12 月 17 日",
   "role": "主办",
   "title": "曼谷 AI 圈首次线下小聚",
   "photo": "c/51.webp"
  }
 ],
 "hangzhou": [
  {
   "id": 13,
   "gate": "talk",
   "date": "8 月 27 日",
   "role": "宣发支持",
   "title": "AI SPACEHUB × VentureD Hackathon 2026",
   "photo": "c/13.webp"
  }
 ],
 "online": [
  {
   "id": 15,
   "gate": "talk",
   "date": "8 月",
   "role": "宣发支持",
   "title": "HerSpace 全球女性创业交流大会",
   "photo": "c/15.webp"
  }
 ]
};
