/*
 * Update the copy, asset sources and ordering here. Empty sources render as
 * clearly marked placeholders. Media kinds: image, video, youtube, pdf, link.
 */
const media = (title, kind, src = '', caption = '') => ({ title, kind, src, caption });
const photo = (title, filename, caption = '', fit = '') => ({
  ...media(title, 'image', `/assets/portfolio/${filename}.webp`, caption), fit
});

const campusDance = photo('校园舞蹈', 'campus-dance', '', 'portrait');
const danceRehearsal = {
  ...media('舞社排练视频', 'video', '/assets/portfolio/dance-rehearsal.mp4', '校园舞社集体排练实录'),
  thumb: '/assets/portfolio/dance-rehearsal.webp'
};
const koreanRuralCover = photo('韩语短剧封面', 'drama-ko-cover-3', '남편을 택한 임산부');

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
  availability: '可连续实习六个月',
  introduction: [
    '你好呀，我是小宅。',
    '我是一名喜欢探索、表达和创造的大学生。',
    '我对内容创作、品牌策划、海外社交媒体运营和 AI 创意应用有着浓厚的兴趣。我喜欢把脑海中的想法转化为真实的作品，也享受从零开始构建一个项目的过程。',
    '在学习和工作之外，我喜欢摄影、舞蹈、构思故事和写剧本，也在尝试视频剪辑、吉他、网球和乒乓球。这个小岛也是我将想象力转化为现实的一次尝试。'
  ],
  media: [
    photo('生活与兴趣', 'guitar-portrait', '吉他与日常', 'portrait'),
    photo('网球', 'tennis', '', 'portrait'),
    photo('乒乓球', 'table-tennis', '', 'portrait')
  ]
};

export const experience = {
  campus: [
    { title: '舞社社长', body: '在舞社承担团队管理、成员组织和活动策划，参与舞蹈排练与演出，和社员一起完成活动与作品。',
      media: [campusDance, danceRehearsal] },
    { title: '竞赛团队负责人', body: '在大学期间多次担任项目队长，带领团队参与品牌策划、创新创业和文化传播项目。',
      link: { href: '/projects/', title: '查看竞赛与创新项目' } }
  ],
  internship: {
    employer: '央视未来电视',
    role: '国际运营部实习生',
    dates: '2026年9月—2026年12月',
    metrics: [
      { value: '4 种', label: '参与运营的语言市场', detail: '英语、西班牙语、韩语、日语' },
      { value: '4.8 万', label: '单条内容最高播放量', detail: '个人实习记录，后台截图待补充' },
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
      { code: 'en', label: 'ENGLISH', market: '英语市场', summary: '参与英语频道内容本地化、标题策划、封面设计与文案制作。', cases: [] },
      { code: 'es', label: 'ESPAÑOL', market: '西班牙语市场', summary: '参与西语频道内容本地化，围绕剧情卖点制作本地化标题、封面和文案。', cases: [] },
      { code: 'ko', label: '한국어', market: '韩语市场', cases: [{
        title: '韩语短剧封面',
        visual: '用人物表情、人物关系和高光情节组织画面，根据题材区分色调和场景，并适配韩语标题。',
        media: [
          photo('家族群像', 'drama-ko-cover-1'),
          photo('豪门冲突', 'drama-ko-cover-2'),
          koreanRuralCover
        ]
      }] },
      { code: 'ja', label: '日本語', market: '日语市场', cases: [{
        title: '日语短剧封面',
        visual: '围绕豪门爱情和鉴宝逆袭两个题材，分别用双人关系和珠宝道具突出剧情卖点，配合日语标题传达情绪。',
        media: [
          photo('豪门爱情', 'drama-ja-romance'),
          photo('鉴宝逆袭', 'drama-ja-treasures')
        ]
      }] }
    ],
    caseFields: [
      ['title', '视频标题'], ['hook', '剧情卖点'], ['audience', '目标受众'],
      ['visual', '视觉设计策略'], ['optimization', '内容优化思路'], ['results', '实际运营数据']
    ],
    visuals: [photo('竖版短剧营销视觉', 'drama-vertical', '参与制作的营销素材', 'portrait')],
    research: {
      title: '竞品研究与视觉策略',
      subject: 'Pretty Trouble Drama',
      observations: [
        ['题材与画幅', '聚焦欧美市场的女频短剧，以豪门逆袭、女主复仇、真假千金等题材为例，观察 16:9 横版缩略图如何呈现情节。'],
        ['人物构图', '将核心女主放在画面中心，配角通过表情、动作和站位交代冲突，背景用来交代场景和强化主体。'],
        ['光影与配色', '观察轮廓光、侧光和金色光斑的用法。豪门题材常用藏蓝、香槟金和米白，复仇题材强调明暗反差，甜宠题材偏向柔光与粉绿。'],
        ['应用思路', '把观察整理为剧情提炼、构图、配色和 AI 提示词的设计参考，再通过实际播放表现检验效果。']
      ]
    },
    facebook: {
      title: 'Facebook 项目',
      body: '参与项目从建立到推进的团队工作，协作完成内容规划，使用 AI 辅助制作图文与视频素材，并参与海外内容分发和引流。',
      workflow: [
        ['选题与脚本', '提炼短剧的高光情节，梳理每条 Reels 的剧情和对应语言文案。'],
        ['制作与发布', '用 AI 辅助分镜和素材制作，检查人物一致性和画面，再搭配封面、文案与标签。'],
        ['复盘与优化', '通过 Meta Business Suite 跟踪覆盖、点赞和评论，结合数据调整后续内容。']
      ],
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
      photo('成人护肤礼盒', 'yumijing-adult-gift-set', '竞赛概念设计', 'full'),
      photo('经典鲜奶护肤礼盒', 'yumijing-milk-gift-set', '竞赛概念设计', 'full'),
      photo('IP 周边设计', 'yumijing-character-merch', '竞赛概念设计', 'full'),
      photo('天津文化故事卡', 'yumijing-tianjin-story-cards', '竞赛概念设计', 'full'),
      photo('化妆包系列', 'yumijing-cosmetic-bags', '竞赛概念设计', 'full'),
      media('品牌策划书', 'pdf'),
      media('市场分析与品牌定位', 'image'), media('整合营销传播策略', 'pdf'), media('获奖证明', 'image')
    ]
  },
  {
    id: 'sanchuang', title: '全国大学生电子商务三创赛', topic: '天津捞面非遗文化传播',
    dates: '2026年1月—2026年5月', role: '项目队长', result: '进入天津市省级选拔赛', accent: 'moss',
    summary: '将天津捞面的非遗故事串联为短视频、H5 互动及线上线下推广方案。',
    sections: [
      ['项目背景', '以天津捞面为主题，整理本地非遗文化素材，探索用年轻人熟悉的内容形式开展文化传播。'],
      ['核心问题', '怎样将分散的饮食文化素材整理成易于理解、参与和分享的传播内容？'],
      ['市场调研', '围绕非遗传播方向进行市场调研，整理天津捞面的文化素材，为内容选题与推广方案提供依据。'],
      ['创意策略', '使用短视频脚本讲述文化内容，并构思 H5 互动页面、KOL 种草与线上线下推广，串联了解、参与和分享环节。'],
      ['执行过程', '从市场调研和素材整理出发，推进品牌传播方案、视频脚本、H5 页面策划及推广组合，参与数据复盘。'],
      ['我的职责', '作为项目队长统筹团队进度与任务，组织调研和方案讨论，协同完成内容、页面及推广方向的整合。'],
      ['项目成果', '项目进入天津市省级选拔赛，形成围绕天津捞面的文化传播策划。'],
      ['复盘与思考', '复盘保留两个关注点。文化信息是否准确易懂，以及短视频、H5 与线下体验能否顺畅衔接。']
    ],
    media: [
      photo('天津市省级选拔赛参赛证书', 'sanchuang-participation', '参赛记录 · 个人信息已遮挡', 'portrait'),
      media('项目策划书', 'pdf'), media('调研照片', 'image'), media('H5 互动页面', 'link'),
      media('短视频脚本与传播策略', 'pdf')
    ]
  },
  {
    id: 'red-culture', title: '中国国际大学生创新大赛', topic: '赋能红色线路——“重走方舟路”沉浸式体验产品创新实践',
    dates: '2026年9月—2026年11月', role: '项目负责人、队长', result: '校赛三等奖 · 青年红色筑梦之旅赛道', accent: 'blue',
    summary: '以“重走方舟路”为主题，将天津红色文化调研转化为研学路线、任务型游戏和互动体验流程。',
    sections: [
      ['项目背景', '围绕天津红色文化开展资料调研，探索文化学习与沉浸式研学体验的结合。'],
      ['核心问题', '如何将历史文化内容转化为可参与的任务和路线，让研学过程具有清晰的学习线索？'],
      ['市场调研', '以天津红色文化资料调研为基础，梳理可用于研学路线与互动活动的内容。原始调研记录待补充。'],
      ['创意策略', '将研学路线与任务型沉浸式互动游戏结合，通过路线、任务和体验流程把主题内容串联起来。'],
      ['执行过程', '按资料调研、路线设计、互动游戏与流程策划推进，整理项目申报及相关材料。'],
      ['我的职责', '担任项目负责人和队长，统筹团队任务分配及方案进度，组织申报和材料整合。'],
      ['项目成果', '获校赛青年红色筑梦之旅赛道三等奖。团队输出 2 套互动体验方案，完成约 3 万字项目相关材料。'],
      ['复盘与思考', '复盘可围绕场景任务的可执行性、研学路线的节奏，以及文化内容如何在每个环节被清晰理解展开。']
    ],
    media: [
      photo('校赛获奖名单 · 项目摘录', 'red-culture-award-excerpt', '青年红色筑梦之旅赛道三等奖 · 个人信息已遮挡', 'full'),
      media('互动体验方案', 'pdf'), media('研学路线与任务设计', 'image'), media('项目申报材料', 'pdf')
    ]
  }
];

export const creativeWorks = {
  original: {
    title: '歌曲剧本创作', genre: '原创作品',
    work: '《天气先生》',
    summary: '一部以天气变化串起青春情绪的歌曲剧本构思。阴天转晴写初遇，天气的变化也映照着相恋、异地与离别。',
    media: [media('歌曲剧本原稿', 'pdf'), media('创作手稿', 'image')]
  },
  drama: {
    intro: '这里收录我参与的短剧视觉与营销工作，剧本归属各原作。',
    discipline: ['封面设计', '视觉策划', 'Prompt 设计', '语言版本适配', '营销素材制作', '视频分镜'],
    works: [
      { title: '《隐身侍卫》', summary: '西语封面。以都市保安与隐身系统突出逆袭情节。', roles: [], media: [media('视觉素材', 'image')] },
      { title: '《再爱我一次》', summary: '日语封面。用婚礼与樱花呼应跨越前世的爱情。', roles: [], media: [media('视觉素材', 'image')] },
      { title: '《雪落时逢你》', summary: '日语封面。用雪夜重逢与校庆回忆串起相隔五年的两次相遇。', roles: [], media: [media('视觉素材', 'image')] },
      { title: '《通知全球，那个男人出狱了》', summary: '西语封面。用雨夜都市与人物信息面板突出主角出狱后的身份反转。', roles: [], media: [media('视觉素材', 'image')] },
      { title: '《田园福女》', summary: '韩语封面。以乡村群像和人物反应呈现故事冲突。', roles: [], media: [koreanRuralCover] }
    ]
  },
  learning: {
    title: '剪辑学习',
    summary: '用剪辑练习记录对镜头、节奏和情绪表达的探索。',
    media: [photo('视频剪辑学习记录', 'video-editing-study', '教程学习随拍', 'portrait')]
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
    media: [],
    link: { href: '/creative/#original-work', title: '查看歌曲剧本创作' }
  }
};

export const photography = {
  title: '摄影', english: 'Photography', icon: 'camera',
  summary: '从街头与复古人像到草甸和田园，用照片收藏日常的光和颜色。',
  media: [
    photo('街头日常', 'photo-street-light', '', 'full'),
    photo('花束与光影', 'photo-flowers', '', 'full'),
    photo('复古甜美', 'photo-vintage', '', 'full'),
    photo('草甸与清新色彩', 'photo-meadow', '', 'full'),
    photo('田园摄影', 'photo-countryside', '', 'full')
  ]
};

export const dance = {
  title: '舞蹈', english: 'Dancing', icon: 'dance',
  summary: '舞蹈是我表达情绪和创造内容的方式。',
  media: [danceRehearsal, photo('舞台记录', 'dance-stage', '', 'portrait'), campusDance]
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
