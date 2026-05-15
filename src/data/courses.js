export const courses = [
  {
    id: 'course-1',
    title: '戏曲跟唱入门课',
    level: '基础入门',
    category: '零基础',
    duration: '6 周',
    lessonCount: 8,
    summary: '从气口、咬字、节奏和身段开始，建立稳定的戏曲跟唱基础。',
    description: '课程面向零基础戏迷和初学者，采用导读视频、章节视频、文字讲义和课后资料配套的方式，帮助用户理解唱腔结构、角色行当和基本练声方法。',
    students: '1,286',
    updateText: '每周更新',
    certificate: '学习证书',
    poster: 'https://images.unsplash.com/photo-1507838153414-b4b713384a76?auto=format&fit=crop&q=80&w=1200',
    introVideoUrl: 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4',
    teacher: {
      name: '林岚',
      title: '省院青年教师',
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=240&h=240',
      bio: '长期从事闽剧唱腔启蒙和戏曲通识教学，擅长把专业唱段拆解为普通用户可跟练的短步骤。',
      tags: ['闽剧唱腔', '入门教学', '跟唱训练']
    },
    chapters: [
      {
        id: 'c1-ch1',
        title: '认识戏曲唱腔与行当',
        duration: '12 分钟',
        videoUrl: 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4',
        text: '本章介绍生、旦、净、丑等基本行当，以及不同唱腔在情绪表达和节奏处理上的差异。'
      },
      {
        id: 'c1-ch2',
        title: '气口、节奏与第一句跟唱',
        duration: '18 分钟',
        videoUrl: 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4',
        text: '学习如何在句头稳住气口，跟随板眼进入第一句唱段，避免抢拍和拖拍。'
      },
      {
        id: 'c1-ch3',
        title: '咬字练习：字头、字腹、字尾',
        duration: '16 分钟',
        videoUrl: 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4',
        text: '拆解唱词发音，重点练习字头清晰、字腹饱满、字尾收束。'
      }
    ],
    materials: [
      { id: 'm1-1', title: '入门课学习手册', size: '2.4 MB', desc: '课程大纲、练声表和术语解释' },
      { id: 'm1-2', title: '唱段分句练习谱', size: '1.8 MB', desc: '课后跟唱用分句资料' }
    ],
    comments: [
      { id: 'cm1', user: '梨园听客', text: '章节拆得很细，第一次能跟上板眼。', time: '5 月 8 日' },
      { id: 'cm2', user: '小陈', text: '咬字那节很实用，希望后面多加示范。', time: '5 月 10 日' }
    ],
    questions: [
      { id: 'q1', user: '梅兰芳粉丝', question: '换气点总是提前，应该怎么练？', answer: '先把每句末尾拖腔缩短半拍，等气息稳定后再恢复完整拖腔。' }
    ]
  },
  {
    id: 'course-2',
    title: '经典唱段咬音精练',
    level: '针对训练',
    category: '进阶训练',
    duration: '14 天',
    lessonCount: 6,
    summary: '围绕经典折子戏唱段，逐句训练咬音、拖腔、收音和节奏控制。',
    description: '课程适合有一定跟唱经验的用户，重点处理唱词清晰度和唱腔细节，配合 AI 训练页可形成“看课、跟练、复盘”的闭环。',
    students: '842',
    updateText: '已完结',
    certificate: '专项徽章',
    poster: 'https://images.unsplash.com/photo-1516280440614-37939bbacd81?auto=format&fit=crop&q=80&w=1200',
    introVideoUrl: 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4',
    teacher: {
      name: '陈越',
      title: '名家工作室导师',
      avatar: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&q=80&w=240&h=240',
      bio: '参与多部经典唱段教学整理，擅长咬字、润腔和角色转换训练。',
      tags: ['咬音精练', '折子戏', '名家示范']
    },
    chapters: [
      {
        id: 'c2-ch1',
        title: '唱词拆解与重音标注',
        duration: '15 分钟',
        videoUrl: 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4',
        text: '把唱词按语义和板式分层，标出重音、轻音和容易含混的位置。'
      },
      {
        id: 'c2-ch2',
        title: '拖腔位置和换气点',
        duration: '20 分钟',
        videoUrl: 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4',
        text: '围绕拖腔长度、收音位置和气口安排进行逐句训练。'
      },
      {
        id: 'c2-ch3',
        title: '逐句纠偏：常见跑音处理',
        duration: '19 分钟',
        videoUrl: 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4',
        text: '针对跑音、虚音和节奏偏移，给出可重复练习的修正方法。'
      }
    ],
    materials: [
      { id: 'm2-1', title: '咬音标注讲义', size: '3.1 MB', desc: '字音、气口和节拍标注' },
      { id: 'm2-2', title: '经典唱段资料包', size: '4.6 MB', desc: '唱词、简谱和练习说明' }
    ],
    comments: [
      { id: 'cm3', user: '水袖初学者', text: '拖腔位置讲得很清楚，跟练压力小很多。', time: '5 月 6 日' }
    ],
    questions: [
      { id: 'q2', user: '阿宁', question: '收音时声音容易散，怎么处理？', answer: '先降低音量练清楚字尾，再逐步加回唱腔力度。' }
    ]
  },
  {
    id: 'course-3',
    title: '角色化跟唱进阶营',
    level: '提升强化',
    category: '角色训练',
    duration: '4 周',
    lessonCount: 10,
    summary: '按生、旦、净、丑四大角色进行角色化练习，训练对戏感和角色切换。',
    description: '课程以角色意识为核心，帮助学员理解不同行当的语气、身段、唱法和节奏处理。',
    students: '603',
    updateText: '更新中',
    certificate: '进阶证书',
    poster: 'https://images.unsplash.com/photo-1518709268805-4e9042af2176?auto=format&fit=crop&q=80&w=1200',
    introVideoUrl: 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4',
    teacher: {
      name: '顾佩秋',
      title: '表演与声腔教研组',
      avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&q=80&w=240&h=240',
      bio: '专注角色塑造和唱念做打基础教学，擅长把身段与声腔训练结合。',
      tags: ['角色塑造', '身段训练', '对戏训练']
    },
    chapters: [
      {
        id: 'c3-ch1',
        title: '角色行当与声音位置',
        duration: '17 分钟',
        videoUrl: 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4',
        text: '理解角色行当的声音位置、语气边界和入戏方式。'
      },
      {
        id: 'c3-ch2',
        title: '双角色对唱练习',
        duration: '24 分钟',
        videoUrl: 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4',
        text: '通过双角色对唱练习，训练角色切换和情绪推进。'
      }
    ],
    materials: [
      { id: 'm3-1', title: '角色训练提示卡', size: '2.2 MB', desc: '行当差异和练习提示' }
    ],
    comments: [
      { id: 'cm4', user: '清音', text: '对角色切换的理解更清楚了。', time: '5 月 12 日' }
    ],
    questions: [
      { id: 'q3', user: '晓声', question: '旦角和小生对唱时声音怎么分开？', answer: '先用语气和速度区分角色，再处理音色，不要一开始就刻意压嗓。' }
    ]
  }
]

export const getCourseById = (id) => courses.find((course) => course.id === id) || courses[0]
