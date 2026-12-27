// Fields on the map, and who we have talked to in each: name and role as [Chinese, English], episodes, place on the wide and the narrow map (%)
const TOPIC = { hard: ['硬件与机器人', '#ff9a4a'], agent: ['AI Agent', '#ffd23f'], pay: ['AI 与支付', '#ff6b8f'], edu: ['教育与人文', '#c58aff'], energy: ['能源与算力', '#25e0c8'], biz: ['企业与增长', '#9be65a'], invest: ['投资', '#6ba1ff'] };
const GUESTS = [
  { id: 'juran', land: 'hard', talks: [9, 10, 11], wide: [9.5, 27], slim: [15, 9] },
  { id: 'stephen', land: 'hard', talks: [22], wide: [21, 20], slim: [37, 12] },
  { id: 'zhangxiao', land: 'agent', talks: [4], wide: [40, 18], slim: [65, 12] },
  { id: 'phil', land: 'agent', talks: [5], wide: [52, 25], slim: [85, 9] },
  { id: 'marina', land: 'pay', talks: [18, 19], name: ['Marina Wang', 'Marina Wang'], role: ['收钱吧东南亚负责人', 'Head of Southeast Asia at Shouqianba'], wide: [73, 20], slim: [65, 33] },
  { id: 'sam', land: 'pay', talks: [20, 21], name: ['Sam', 'Sam'], role: ['dtcpay COO', 'COO of dtcpay'], wide: [87, 25], slim: [85, 30] },
  { id: 'kangli', land: 'edu', talks: [16], wide: [30, 49], slim: [15, 30] },
  { id: 'ong', land: 'edu', talks: [12, 13], wide: [42, 52], slim: [37, 33] },
  { id: 'grace', land: 'energy', talks: [17], wide: [9.5, 68], slim: [15, 54] },
  { id: 'xiaoqing', land: 'energy', talks: [3], wide: [21, 75], slim: [37, 51] },
  { id: 'lu', land: 'biz', talks: [6], wide: [35, 86], slim: [15, 74] },
  { id: 'wuwei', land: 'biz', talks: [14], wide: [46, 84], slim: [38, 77] },
  { id: 'jeffrey', land: 'biz', talks: [15], wide: [57, 86], slim: [63, 74] },
  { id: 'xiaoming', land: 'biz', talks: [2], wide: [67, 80], slim: [85, 77] },
  { id: 'kevin', land: 'invest', talks: [7, 8, 18, 19, 20, 21], wide: [70, 54], slim: [65, 51] },
  { id: 'daiyue', land: 'invest', talks: [1], wide: [83, 58], slim: [85, 54] },
];
const NEXT = { wide: [91, 86], slim: [50, 94] };
