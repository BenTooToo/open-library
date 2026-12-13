/*
 * 本2兔的书房 · 书籍数据 / Book data / Données des livres
 * ------------------------------------------------------------
 * 加一本书：复制下面任意一个 { ... } 块，改内容，放进 BOOKS 数组即可。
 * 每个文字字段都有 zh / en / fr 三个版本；缺了某种语言会自动退回中文。
 *
 * 字段说明：
 *   id        唯一英文标识，用于链接（例如 #neuromancer 直接打开这本书）
 *   sample    true = 示例条目（页面上会显示“示例”标记），写好真实内容后删掉这一行
 *   color     书脊颜色（柔和一点的颜色和书房更搭，例如 #d9694f #8fae8b #e2b54a #5f9a92 #6d8db5）
 *   height    书高（0.75 ~ 1，书架上会高低错落）
 *   书会按顺序摆到书架的格子里；书越多，每格放得越满
 *   thick     书脊厚度（约 34 ~ 64，越大越厚）
 *   title / author / summary / note / review   书名 / 作者 / 一句话简介 / 本2兔写道 / 详细评价
 *   review    可以写多段，段落之间空一行（\n\n）
 *   resources 资源列表：label 是按钮文字，url 是链接
 */

window.LIBRARY_CONFIG = {
  owner: { zh: "本2兔", en: "本2兔", fr: "本2兔" },
  homeUrl: "index.html",     // 独立使用时“返回主页”的地址（主页内由目录栏负责导航）
  defaultLang: "zh"          // zh | en | fr
};

window.LIBRARY_BOOKS = [
  {
    id: "neuromancer",
    sample: true,
    color: "#5f9a92",
    height: 0.94,
    thick: 52,
    title:   { zh: "神经漫游者", en: "Neuromancer", fr: "Neuromancien" },
    author:  { zh: "威廉·吉布森", en: "William Gibson", fr: "William Gibson" },
    summary: {
      zh: "一个被废掉的黑客接下最后一单，潜入赛博空间，撞上一个想要挣脱枷锁的人工智能。",
      en: "A burned-out hacker takes one last job into cyberspace and runs into an AI that wants to break its chains.",
      fr: "Un hacker déchu accepte un dernier contrat dans le cyberespace et croise une IA qui veut briser ses chaînes."
    },
    note: {
      zh: "（示例）在这里写一句你的短评。",
      en: "(Sample) Write your one-line take here.",
      fr: "(Exemple) Écris ici ton avis en une phrase."
    },
    review: {
      zh: "（示例）这里是详细评价。可以写为什么喜欢这本书、印象最深的段落、适合谁读。\n\n段落之间空一行，就会显示成新的一段。",
      en: "(Sample) Your full review goes here: why you love it, the passage that stuck, who should read it.\n\nLeave a blank line between paragraphs.",
      fr: "(Exemple) Ta critique détaillée ici : pourquoi tu l'aimes, le passage marquant, à qui le conseiller.\n\nLaisse une ligne vide entre les paragraphes."
    },
    resources: [
      { label: { zh: "示例链接", en: "Sample link", fr: "Lien d'exemple" }, url: "#" }
    ]
  },
  {
    id: "three-body",
    sample: true,
    color: "#d9694f",
    height: 1,
    thick: 60,
    title:   { zh: "三体", en: "The Three-Body Problem", fr: "Le Problème à trois corps" },
    author:  { zh: "刘慈欣", en: "Liu Cixin", fr: "Liu Cixin" },
    summary: {
      zh: "一次跨越光年的回应，让人类第一次直面宇宙的黑暗森林。",
      en: "A reply across light-years forces humanity to face the dark forest of the universe.",
      fr: "Une réponse venue d'années-lumière confronte l'humanité à la forêt sombre de l'univers."
    },
    note: {
      zh: "（示例）在这里写一句你的短评。",
      en: "(Sample) Write your one-line take here.",
      fr: "(Exemple) Écris ici ton avis en une phrase."
    },
    review: {
      zh: "（示例）这里是详细评价。",
      en: "(Sample) Your full review goes here.",
      fr: "(Exemple) Ta critique détaillée ici."
    },
    resources: []
  },
  {
    id: "petit-prince",
    sample: true,
    color: "#e2b54a",
    height: 0.78,
    thick: 36,
    title:   { zh: "小王子", en: "The Little Prince", fr: "Le Petit Prince" },
    author:  { zh: "安托万·德·圣埃克苏佩里", en: "Antoine de Saint-Exupéry", fr: "Antoine de Saint-Exupéry" },
    summary: {
      zh: "坠落沙漠的飞行员遇见一位来自小星球的王子，听他讲玫瑰、狐狸和驯服。",
      en: "A pilot stranded in the desert meets a prince from a tiny planet who talks of a rose, a fox and taming.",
      fr: "Un aviateur échoué dans le désert rencontre un prince venu d'une petite planète, qui parle d'une rose, d'un renard et d'apprivoiser."
    },
    note: {
      zh: "（示例）在这里写一句你的短评。",
      en: "(Sample) Write your one-line take here.",
      fr: "(Exemple) Écris ici ton avis en une phrase."
    },
    review: {
      zh: "（示例）这里是详细评价。",
      en: "(Sample) Your full review goes here.",
      fr: "(Exemple) Ta critique détaillée ici."
    },
    resources: []
  },
  {
    id: "frankenstein",
    sample: true,
    color: "#8fae8b",
    height: 0.88,
    thick: 46,
    title:   { zh: "弗兰肯斯坦", en: "Frankenstein", fr: "Frankenstein" },
    author:  { zh: "玛丽·雪莱", en: "Mary Shelley", fr: "Mary Shelley" },
    summary: {
      zh: "年轻科学家造出了生命，却在它睁眼的那一刻转身逃走。",
      en: "A young scientist creates life, then flees the moment it opens its eyes.",
      fr: "Un jeune savant crée la vie, puis s'enfuit dès qu'elle ouvre les yeux."
    },
    note: {
      zh: "（示例）在这里写一句你的短评。",
      en: "(Sample) Write your one-line take here.",
      fr: "(Exemple) Écris ici ton avis en une phrase."
    },
    review: {
      zh: "（示例）这里是详细评价。",
      en: "(Sample) Your full review goes here.",
      fr: "(Exemple) Ta critique détaillée ici."
    },
    resources: [
      { label: { zh: "古登堡计划（公版电子书）", en: "Project Gutenberg (public domain)", fr: "Projet Gutenberg (domaine public)" },
        url: "https://www.gutenberg.org/ebooks/84" }
    ]
  },
  {
    id: "electric-sheep",
    sample: true,
    color: "#9a7397",
    height: 0.84,
    thick: 40,
    title:   { zh: "仿生人会梦见电子羊吗？", en: "Do Androids Dream of Electric Sheep?", fr: "Les androïdes rêvent-ils de moutons électriques ?" },
    author:  { zh: "菲利普·K·迪克", en: "Philip K. Dick", fr: "Philip K. Dick" },
    summary: {
      zh: "赏金猎人追捕逃亡的仿生人，却越来越分不清谁才拥有共情。",
      en: "A bounty hunter tracks rogue androids and grows less sure who is capable of empathy.",
      fr: "Un chasseur de primes traque des androïdes et ne sait plus très bien qui est capable d'empathie."
    },
    note: {
      zh: "（示例）在这里写一句你的短评。",
      en: "(Sample) Write your one-line take here.",
      fr: "(Exemple) Écris ici ton avis en une phrase."
    },
    review: {
      zh: "（示例）这里是详细评价。",
      en: "(Sample) Your full review goes here.",
      fr: "(Exemple) Ta critique détaillée ici."
    },
    resources: []
  },
  {
    id: "1984",
    sample: true,
    color: "#6d8db5",
    height: 0.9,
    thick: 44,
    title:   { zh: "一九八四", en: "Nineteen Eighty-Four", fr: "1984" },
    author:  { zh: "乔治·奥威尔", en: "George Orwell", fr: "George Orwell" },
    summary: {
      zh: "在老大哥注视下的大洋国，一个小职员开始偷偷写日记。",
      en: "Under Big Brother's gaze, a minor clerk in Oceania starts keeping a secret diary.",
      fr: "Sous l'œil de Big Brother, un petit employé d'Océania commence un journal secret."
    },
    note: {
      zh: "（示例）在这里写一句你的短评。",
      en: "(Sample) Write your one-line take here.",
      fr: "(Exemple) Écris ici ton avis en une phrase."
    },
    review: {
      zh: "（示例）这里是详细评价。",
      en: "(Sample) Your full review goes here.",
      fr: "(Exemple) Ta critique détaillée ici."
    },
    resources: []
  }
];
