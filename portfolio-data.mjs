/*
 * Update the copy, asset sources and ordering here. Empty sources render as
 * clearly marked placeholders. Media kinds: image, video, youtube, pdf, link.
 */
const media = (title, kind, src = '', caption = '') => ({ title, kind, src, caption });

export const site = {
  title: 'My Little Island',
  subtitle: 'A little world that belongs to me.',
  chineseTitle: '小宅的秘密花园'
};

export const rooms = [
  { id: 'about', object: '房屋', title: '认识小宅', english: 'ABOUT ME', icon: 'house', hint: '翻开我的成长手账',
    description: '在房屋里翻开一本成长手账，认识我、我的校园生活，以及我喜欢做的事。' },
  { id: 'global', object: '风车', title: '海外内容运营', english: 'GLOBAL CONTENT', icon: 'mill', hint: '走进多语言内容工作室',
    description: '从标题和封面到数据复盘，看看一段故事如何跨过语言与平台，被不同地区的观众看见。' },
  { id: 'projects', object: '河流', title: '项目企划', english: 'MY PROJECTS', icon: 'river', hint: '沿河翻阅三个项目档案',
    description: '沿着河流翻阅三个项目。从调研、创意到执行，记录我带领团队把想法做成方案的过程。' },
  { id: 'creative', object: '树', title: '创意世界', english: 'CREATIVE WORLD', icon: 'tree', hint: '打开歌曲剧本与创作收藏',
    description: '树下收藏着我的歌曲剧本创作、短剧视觉实验、摄影与舞蹈，以及这座小岛的创作过程。' }
];

export const profile = {
  name: '瞿佳惠',
  alias: '小宅 / Xiao Zhai',
  school: '天津财经大学',
  major: '旅游管理',
  degree: '本科',
  gpa: '3.62 / 4.0',
  english: 'CET-4',
  introduction: [
    '你好呀，我是小宅。',
    '我是一名喜欢探索、表达和创造的大学生。',
    '我对内容创作、品牌策划、海外社交媒体运营和 AI 创意应用有着浓厚的兴趣。我喜欢把脑海中的想法转化为真实的作品，也享受从零开始构建一个项目的过程。',
    '在学习和工作之外，我喜欢摄影、跳舞、构思故事和创作剧本。这个小岛也是我将想象力转化为现实的一次尝试。'
  ]
};

export const experience = {
  campus: [
    { title: '舞社社长', body: '在舞社承担团队管理、成员组织和活动策划，参与舞蹈排练与演出，和社员一起完成活动与作品。',
      media: [media('舞社活动照片', 'image'), media('演出与排练记录', 'video')] },
    { title: '竞赛团队负责人', body: '在大学期间多次担任项目队长，带领团队参与品牌策划、创新创业和文化传播项目。',
      link: { href: '/projects/', title: '查看竞赛与创新项目' } }
  ],
  internship: {
    employer: '央视未来电视',
    role: '国际运营部实习生',
    dates: '2026年9月—2026年12月',
    metrics: [
      { value: '4 种', label: '参与运营的语言市场', detail: '英语、西班牙语、韩语、日语' },
      { value: '4.8 万', label: '单条内容最高播放量', detail: '实习期间的代表数据' },
      { value: 'YouTube · Facebook', label: '参与运营的平台', detail: '内容生产、分发与优化' }
    ],
    duties: [
      { title: '多语言 YouTube 频道运营', body: '参与英语、西班牙语、韩语、日语频道的日常运营，结合不同地区的受众习惯进行内容本地化、标题策划、封面设计和文案撰写。' },
      { title: '海外短剧内容营销', body: '提炼剧情卖点、人物关系、情绪冲突与高光情节，再结合各语言市场的审美，制作短剧封面、标题和营销素材。' },
      { title: 'AI 内容生产', body: '使用 AI 辅助制作 YouTube 短剧封面、宣传图文、视频片段、短视频引流素材及多语言视觉内容，通过 Prompt 设计、视觉研究和多轮优化提高生产效率。' },
      { title: 'Facebook 项目', body: '全程参与项目的建立与推进，工作涉及内容规划、AI 图文与视频素材制作、海外分发及引流。' },
      { title: '数据分析与优化', body: '跟踪内容播放表现，分析不同标题、封面与内容策略的效果，结合数据反馈进行复盘和优化。' }
    ],
    languages: [
      { code: 'en', label: 'ENGLISH', market: '英语市场', cases: [] },
      { code: 'es', label: 'ESPAÑOL', market: '西班牙语市场', cases: [] },
      { code: 'ko', label: '한국어', market: '韩语市场', cases: [] },
      { code: 'ja', label: '日本語', market: '日语市场', cases: [] }
    ],
    caseFields: [
      ['title', '视频标题'], ['hook', '剧情卖点'], ['audience', '目标受众'],
      ['visual', '视觉设计策略'], ['optimization', '内容优化思路'], ['results', '实际运营数据']
    ],
    facebook: {
      title: 'Facebook 项目',
      body: '参与项目从建立到推进的团队工作，协作完成内容规划，使用 AI 辅助制作图文与视频素材，并参与海外内容分发和引流。',
      media: [media('Facebook 项目图文与视觉素材', 'image'), media('Facebook 短视频与引流素材', 'video')]
    }
  }
};

export const projects = [
  {
    id: 'yumijing', title: '郁美净品牌策划赛', topic: '经典国货品牌的年轻化提案',
    dates: '2026年', role: '团队队长', result: '校级一等奖 · 晋级省赛', accent: 'rose',
    summary: '围绕郁美净的品牌现状与经典 IP，提出覆盖品牌定位、产品体系、包装及整合传播的竞赛方案。',
    sections: [
      ['项目背景', '以郁美净为竞赛策划对象，从其经典品牌形象与品牌现状出发，探索更贴近年轻受众的表达。'],
      ['核心问题', '经典品牌如何延续已有辨识度，同时更新形象、梳理产品体系和传播方式？'],
      ['市场调研', '开展市场调研及竞品分析，结合品牌现状，为重新定位与产品规划整理依据。'],
      ['创意策略', '延续经典小女孩托腮 IP 和红白配色，年轻化升级品牌形象并统一视觉识别。以消费者生命周期为线索，探索幼年、青年、中年及老年阶段的产品布局，同时结合天津地域文化构思特色门店与传播。'],
      ['执行过程', '团队由调研和竞品分析推进至品牌重新定位、产品体系规划、IP 与包装设计方向，最终整理成整合营销传播方案并汇报。'],
      ['我的职责', '担任团队队长，组织任务分配与成果整合，推进品牌策划各部分，并负责团队管理和成果汇报。'],
      ['项目成果', '获校级一等奖并晋级省赛。展示内容属于竞赛策划方案，品牌实际采用情况暂无资料。'],
      ['复盘与思考', '这个方案的复盘重点是经典识别资产的取舍，以及产品分层、门店和传播构想能否共同支撑新的品牌定位。']
    ],
    media: [
      media('品牌策划书', 'pdf'), media('IP 形象与包装设计', 'image'),
      media('市场分析与品牌定位', 'image'), media('整合营销传播策略', 'pdf'), media('获奖证明', 'image')
    ]
  },
  {
    id: 'sanchuang', title: '全国大学生电子商务三创赛', topic: '天津捞面非遗文化传播',
    dates: '2026年1月—2026年5月', role: '项目队长', result: '进入省赛', accent: 'moss',
    summary: '将天津捞面的非遗故事串联为短视频、H5 互动及线上线下推广方案。',
    sections: [
      ['项目背景', '以天津捞面为主题，整理本地非遗文化素材，探索用年轻人熟悉的内容形式开展文化传播。'],
      ['核心问题', '怎样将分散的饮食文化素材整理成易于理解、参与和分享的传播内容？'],
      ['市场调研', '围绕非遗传播方向进行市场调研，整理天津捞面的文化素材，为内容选题与推广方案提供依据。'],
      ['创意策略', '使用短视频脚本讲述文化内容，并构思 H5 互动页面、KOL 种草与线上线下推广，串联了解、参与和分享环节。'],
      ['执行过程', '从市场调研和素材整理出发，推进品牌传播方案、视频脚本、H5 页面策划及推广组合，参与数据复盘。'],
      ['我的职责', '作为项目队长统筹团队进度与任务，组织调研和方案讨论，协同完成内容、页面及推广方向的整合。'],
      ['项目成果', '项目进入省赛，形成围绕天津捞面的文化传播策划。'],
      ['复盘与思考', '复盘保留两个关注点。文化信息是否准确易懂，以及短视频、H5 与线下体验能否顺畅衔接。']
    ],
    media: [
      media('项目策划书', 'pdf'), media('调研照片', 'image'), media('H5 互动页面', 'link'),
      media('短视频脚本与传播策略', 'pdf'), media('比赛证明', 'image')
    ]
  },
  {
    id: 'red-culture', title: '大学生创新创业项目', topic: '天津红色文化与沉浸式研学体验',
    dates: '2026年9月—2026年11月', role: '项目负责人、队长', result: '2 套互动体验方案 · 团队约 3 万字材料', accent: 'blue',
    summary: '将天津红色文化调研转化为研学路线、任务型游戏和互动体验流程。',
    sections: [
      ['项目背景', '围绕天津红色文化开展资料调研，探索文化学习与沉浸式研学体验的结合。'],
      ['核心问题', '如何将历史文化内容转化为可参与的任务和路线，让研学过程具有清晰的学习线索？'],
      ['市场调研', '以天津红色文化资料调研为基础，梳理可用于研学路线与互动活动的内容。原始调研记录待补充。'],
      ['创意策略', '将研学路线与任务型沉浸式互动游戏结合，通过路线、任务和体验流程把主题内容串联起来。'],
      ['执行过程', '按资料调研、路线设计、互动游戏与流程策划推进，整理项目申报及相关材料。'],
      ['我的职责', '担任项目负责人和队长，统筹团队任务分配及方案进度，组织申报和材料整合。'],
      ['项目成果', '输出 2 套完整互动体验方案，团队完成约 3 万字项目相关材料。'],
      ['复盘与思考', '复盘可围绕场景任务的可执行性、研学路线的节奏，以及文化内容如何在每个环节被清晰理解展开。']
    ],
    media: [
      media('互动体验方案', 'pdf'), media('研学路线与任务设计', 'image'), media('项目申报材料', 'pdf')
    ]
  }
];

export const creativeWorks = {
  original: {
    title: '歌曲剧本创作', genre: '原创作品',
    media: [media('歌曲剧本原稿', 'pdf'), media('创作手稿', 'image')]
  },
  drama: {
    intro: '这些项目记录我参与的短剧视觉与营销工作，剧本归属各原作。每部作品的个人职责将随作品材料一并标注。',
    discipline: ['封面设计', '视觉策划', 'Prompt 设计', '语言版本适配', '营销素材制作', '视频分镜'],
    works: [
      { title: '《隐身侍卫》', roles: [], media: [media('视觉素材', 'image')] },
      { title: '《再爱我一次》', roles: [], media: [media('视觉素材', 'image')] },
      { title: '《雪落时逢你》', roles: [], media: [media('视觉素材', 'image')] },
      { title: '《通知全球，那个男人出狱了》', roles: [], media: [media('视觉素材', 'image')] },
      { title: '《田园福女》', roles: [], media: [media('视觉素材', 'image')] }
    ]
  },
  island: {
    title: 'My Little Island',
    summary: '我把个人经历、职业能力、项目和创作映射到一座浮岛的四个空间，用 AI 辅助将构想变成可以探索的作品集。',
    steps: [
      ['构思与风格', '用童话浮岛组织内容，给房屋、风车、河流和树分别定义叙事角色。'],
      ['场景与交互', '保留原有 Three.js 岛屿、光影材质与环境动画，将四个物体接入独立页面与镜头过渡。'],
      ['AI 辅助开发', '提出创意与内容框架，借助 AI 完成页面设计、前端实现和体验迭代。']
    ]
  },
  storytelling: {
    title: '故事创作', english: 'Storytelling', icon: 'book',
    summary: '喜欢自己构思故事、设计人物关系和情节，也尝试写剧本、创作恋爱短剧。',
    media: [media('原创故事与创作手稿', 'pdf')]
  }
};

export const photography = {
  title: '摄影', english: 'Photography', icon: 'camera',
  summary: '喜欢记录生活中的光影、风景和值得珍藏的瞬间。',
  media: [media('个人摄影相册', 'image'), media('摄影精选', 'image')]
};

export const dance = {
  title: '舞蹈', english: 'Dancing', icon: 'dance',
  summary: '舞蹈是我表达情绪和创造内容的方式。',
  media: [media('舞蹈与演出照片', 'image'), media('舞蹈作品视频', 'video')]
};

export const socialLinks = {
  rednote: {
    label: '小红书',
    href: 'https://xhslink.cn/o/sdh4c6r3VH',
    metrics: ['累计获赞与收藏 9,704 次', '建号第 3 天单篇浏览量 1.8 万+', '单篇点赞与收藏 2,500+', '建号第 5 天对接首个品牌商单'],
    summary: '从 0 到 1 运营个人账号。'
  },
  douyin: { label: '抖音', handle: 'xiannvQQzhai0123' },
  wechat: { label: '微信视频号', name: '我是小宅呀。', description: '舞蹈自媒体', qr: media('我是小宅呀。 · 微信视频号二维码', 'image') }
};
