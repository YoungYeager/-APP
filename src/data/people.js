const PEOPLE = [
  {
    id: 'lin-lan',
    name: '林岚',
    verifiedTitle: '认证讲师 · 省院青年教师',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=240&h=240',
    hero: 'https://images.unsplash.com/photo-1514306191717-452ec28c7814?auto=format&fit=crop&q=80&w=1200',
    bio: '长期从事闽剧唱腔启蒙和戏曲通识教学，擅长把专业唱段拆解为普通用户可跟练的短步骤。',
    achievements: ['省院青年教学骨干', '完成戏曲入门课程录播体系设计', '组织线下跟唱工作坊 30 余场'],
    specialties: ['闽剧唱腔', '入门教学', '跟唱训练'],
    gallery: [
      'https://images.unsplash.com/photo-1516280440614-37939bbacd81?auto=format&fit=crop&q=80&w=900',
      'https://images.unsplash.com/photo-1503095396549-807759245b35?auto=format&fit=crop&q=80&w=900'
    ]
  },
  {
    id: 'chen-yue',
    name: '陈越',
    verifiedTitle: '认证讲师 · 名家工作室导师',
    avatar: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&q=80&w=240&h=240',
    hero: 'https://images.unsplash.com/photo-1507838153414-b4b713384a76?auto=format&fit=crop&q=80&w=1200',
    bio: '参与多部经典唱段教学整理，擅长咬字、润腔和角色转换训练，重视从示范到复盘的完整学习路径。',
    achievements: ['参与经典唱段资料库建设', '担任名家示范课导师', '开发逐句纠偏训练方法'],
    specialties: ['咬音精练', '折子戏', '名家示范'],
    gallery: [
      'https://images.unsplash.com/photo-1460723237483-7a6dc9d0b212?auto=format&fit=crop&q=80&w=900',
      'https://images.unsplash.com/photo-1518709268805-4e9042af2176?auto=format&fit=crop&q=80&w=900'
    ]
  },
  {
    id: 'gu-peiqiu',
    name: '顾佩秋',
    verifiedTitle: '认证讲师 · 表演与声腔教研组',
    avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&q=80&w=240&h=240',
    hero: 'https://images.unsplash.com/photo-1527786356703-4b100091cd2c?auto=format&fit=crop&q=80&w=1200',
    bio: '专注角色塑造和唱念做打基础教学，擅长把身段与声腔训练结合，帮助学员建立角色意识。',
    achievements: ['表演与声腔联合教研成员', '参与角色化跟唱课程研发', '指导多场学员展演复盘'],
    specialties: ['角色塑造', '身段训练', '对戏训练'],
    gallery: [
      'https://images.unsplash.com/photo-1508973379184-7517410fb0bc?auto=format&fit=crop&q=80&w=900',
      'https://images.unsplash.com/photo-1499364615650-ec38552f4f34?auto=format&fit=crop&q=80&w=900'
    ]
  },
  {
    id: 'du-li-niang',
    name: '杜丽娘',
    verifiedTitle: '认证演员 · 昆曲旦角',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=240&h=240',
    hero: 'https://images.unsplash.com/photo-1503095396549-807759245b35?auto=format&fit=crop&q=80&w=1200',
    bio: '长期参与昆曲经典剧目演出与青年观众导赏，擅长细腻身段、慢板咬字与水磨腔情绪表达。',
    achievements: ['主演青春版《牡丹亭》多轮巡演', '参与传统折子戏整理与公开导赏', '开展昆曲入门体验课 40 余场'],
    specialties: ['昆曲旦角', '水磨腔', '身段示范', '剧目导赏'],
    gallery: [
      'https://images.unsplash.com/photo-1514306191717-452ec28c7814?auto=format&fit=crop&q=80&w=900',
      'https://images.unsplash.com/photo-1516280440614-37939bbacd81?auto=format&fit=crop&q=80&w=900'
    ]
  },
  {
    id: 'liu-meng-mei',
    name: '柳梦梅',
    verifiedTitle: '认证演员 · 昆曲小生',
    avatar: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&q=80&w=240&h=240',
    hero: 'https://images.unsplash.com/photo-1518709268805-4e9042af2176?auto=format&fit=crop&q=80&w=1200',
    bio: '专注昆曲小生行当表演，注重唱念与书卷气塑造，常参与经典剧目的片段教学和演前赏析。',
    achievements: ['参演《牡丹亭》《玉簪记》等经典剧目', '担任多场演前导赏主讲', '参与青年演员交流展演'],
    specialties: ['昆曲小生', '唱念训练', '角色分析'],
    gallery: [
      'https://images.unsplash.com/photo-1507838153414-b4b713384a76?auto=format&fit=crop&q=80&w=900',
      'https://images.unsplash.com/photo-1523292562811-8fa7962a78c8?auto=format&fit=crop&q=80&w=900'
    ]
  },
  {
    id: 'chun-xiang',
    name: '春香',
    verifiedTitle: '认证演员 · 贴旦',
    avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&q=80&w=240&h=240',
    hero: 'https://images.unsplash.com/photo-1460723237483-7a6dc9d0b212?auto=format&fit=crop&q=80&w=1200',
    bio: '擅长贴旦角色的节奏处理和喜剧性表达，表演明快，常承担剧场互动导赏和角色体验活动。',
    achievements: ['多次参演昆曲折子戏专场', '负责青少年戏曲体验课程示范', '参与剧场开放日公益演出'],
    specialties: ['贴旦表演', '节奏训练', '观众互动'],
    gallery: [
      'https://images.unsplash.com/photo-1508973379184-7517410fb0bc?auto=format&fit=crop&q=80&w=900',
      'https://images.unsplash.com/photo-1499364615650-ec38552f4f34?auto=format&fit=crop&q=80&w=900'
    ]
  },
  {
    id: 'qing-yi',
    name: '青衣主演',
    verifiedTitle: '认证演员 · 闽剧青衣',
    avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=240&h=240',
    hero: 'https://images.unsplash.com/photo-1516280440614-37939bbacd81?auto=format&fit=crop&q=80&w=1200',
    bio: '活跃于闽剧舞台，擅长传统唱腔与现代剧场表达结合，关注地方戏曲传播。',
    achievements: ['主演多部闽剧折子戏', '参与地方戏曲进校园活动', '完成多场公益导赏演出'],
    specialties: ['闽剧青衣', '地方唱腔', '舞台表演'],
    gallery: [
      'https://images.unsplash.com/photo-1515165562835-c3b8c47f2d9b?auto=format&fit=crop&q=80&w=900',
      'https://images.unsplash.com/photo-1503095396549-807759245b35?auto=format&fit=crop&q=80&w=900'
    ]
  },
  {
    id: 'xiao-sheng',
    name: '小生主演',
    verifiedTitle: '认证演员 · 闽剧小生',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=240&h=240',
    hero: 'https://images.unsplash.com/photo-1527786356703-4b100091cd2c?auto=format&fit=crop&q=80&w=1200',
    bio: '以清亮唱腔和细腻表演见长，长期参与闽剧经典片段复排与青年观众推广。',
    achievements: ['参演闽剧名家荟萃专场', '参与剧目复排与唱段教学', '获得青年演员展演推荐'],
    specialties: ['闽剧小生', '唱腔处理', '人物塑造'],
    gallery: [
      'https://images.unsplash.com/photo-1518709268805-4e9042af2176?auto=format&fit=crop&q=80&w=900',
      'https://images.unsplash.com/photo-1507838153414-b4b713384a76?auto=format&fit=crop&q=80&w=900'
    ]
  },
  {
    id: 'lao-dan',
    name: '老旦主演',
    verifiedTitle: '认证演员 · 闽剧老旦',
    avatar: 'https://images.unsplash.com/photo-1544723795-3fb6469f5b39?auto=format&fit=crop&q=80&w=240&h=240',
    hero: 'https://images.unsplash.com/photo-1514306191717-452ec28c7814?auto=format&fit=crop&q=80&w=1200',
    bio: '扎根地方戏曲舞台，擅长老旦行当的气口、念白和情绪推进，兼具教学与演出经验。',
    achievements: ['参与多台传统戏展演', '承担行当基础教学示范', '参与地方戏曲资料整理'],
    specialties: ['闽剧老旦', '念白', '气口训练'],
    gallery: [
      'https://images.unsplash.com/photo-1460723237483-7a6dc9d0b212?auto=format&fit=crop&q=80&w=900',
      'https://images.unsplash.com/photo-1508973379184-7517410fb0bc?auto=format&fit=crop&q=80&w=900'
    ]
  }
]

export const people = PEOPLE
export const getPersonById = (id) => PEOPLE.find((person) => person.id === id) || null
