/*
 * 本2兔的书房 · 书籍数据 / Book data / Données des livres
 * ------------------------------------------------------------
 * 加一本书：复制下面任意一个 { ... } 块，改内容，放进 LIBRARY_BOOKS 数组即可。
 * 每个文字字段都有 zh / en / fr 三个版本；缺了某种语言会自动退回中文。
 *
 * 字段说明：
 *   id        唯一英文标识，用于链接（例如 library.html#animal-farm 直接打开这本书）
 *   status    "read" 读过 / "toread" 想读
 *   original  书的原文标题（原书不是中文时填写），在书卡里以淡色斜体显示
 *   书翻开后，下方工具栏的三个栏目各对应一个字段，内容印在右页上；没填的栏目显示「这一页还空着」：
 *   quotes    摘抄：书里的句子，数组，每句 {zh,en,fr}
 *   review    本2兔的评价：{zh,en,fr}，可以写多段，段落之间空一行（\n\n）
 *   essay     随笔：{zh,en,fr}，同样可以分段
 *   tags      种类，取自下面 LIBRARY_TAGS 的键；书卡左下角显示成小方块，点一下出现一行说明
 *   color     书皮颜色（文艺复兴色系更搭：#9e3b2f 茜红、#2f4b7c 群青、#4f7f6e 铜绿、#c8963e 赭黄、#6e2a35 酒红、#34385e 靛蓝、#6f7440 橄榄）
 *   height    书高（0.75 ~ 1）
 *   thick     书脊厚度（约 34 ~ 64）
 *   title / author / summary   书名 / 作者 / 一句话简介
 *   resources 资源列表：{ label: {zh,en,fr}, url }，只放可以公开分享的链接
 *   书在书架上的顺序就是这里的顺序；访客拖动书只改变他们自己浏览器里的摆放。
 *
 * note / review 可选：留空时书卡上不显示这两栏。
 */

window.LIBRARY_CONFIG = {
  owner: { zh: "本2兔", en: "本2兔", fr: "本2兔" },
  homeUrl: "index.html",
  defaultLang: "zh"
};

window.LIBRARY_BOOKS = [
  {
    id: "to-live", status: "read", tags: ["novel", "history"], color: "#9e3b2f", height: 0.86, thick: 40,
    title:  { zh: "活着", en: "To Live", fr: "Vivre !" },
    author: { zh: "余华", en: "Yu Hua", fr: "Yu Hua" },
    summary: {
      zh: "福贵的一生从富家少爷跌到一无所有，身边的人一个个离开，他还是活了下来。",
      en: "Fugui falls from rich young master to nothing, loses everyone around him one by one, and keeps on living.",
      fr: "Fugui passe de fils de riche à plus rien, perd un à un tous les siens, et continue de vivre."
    },
    resources: []
  },
  {
    id: "brothers", status: "read", tags: ["novel", "history"], color: "#c8963e", height: 0.95, thick: 60,
    title:  { zh: "兄弟", en: "Brothers", fr: "Brothers" },
    author: { zh: "余华", en: "Yu Hua", fr: "Yu Hua" },
    summary: {
      zh: "李光头和宋钢两兄弟，从文革的荒谬一路走到改革开放后的“繁华富贵”。",
      en: "Two stepbrothers, Baldy Li and Song Gang, live from the absurdity of the Cultural Revolution into the boom years that followed.",
      fr: "Deux demi-frères, Li le Chauve et Song Gang, traversent l'absurdité de la Révolution culturelle puis la ruée vers la richesse."
    },
    resources: []
  },
  {
    id: "fate", status: "read", tags: ["novel", "family"], color: "#4f7f6e", height: 0.88, thick: 46,
    title:  { zh: "命运", en: "Fate", fr: "Le Destin" },
    author: { zh: "蔡崇达", en: "Cai Chongda", fr: "Cai Chongda" },
    summary: {
      zh: "一位九十九岁的阿太讲自己的一辈子，也讲她认识的人的一辈子。",
      en: "A ninety-nine-year-old great-grandmother tells her life, and the lives of everyone she knew.",
      fr: "Une arrière-grand-mère de quatre-vingt-dix-neuf ans raconte sa vie, et celle de tous ceux qu'elle a connus."
    },
    resources: []
  },
  {
    id: "skin", status: "read", tags: ["essay", "family"], color: "#6e2a35", height: 0.82, thick: 38,
    title:  { zh: "皮囊", en: "Skin", fr: "Peau" },
    author: { zh: "蔡崇达", en: "Cai Chongda", fr: "Cai Chongda" },
    summary: {
      zh: "一组写故乡、家人和自己的散文，每一章是一个独立却彼此牵连的故事。",
      en: "Essays about a hometown, a family and the author himself, each chapter its own story yet all linked.",
      fr: "Des récits sur une ville natale, une famille et l'auteur lui-même, chaque chapitre indépendant mais tous liés."
    },
    resources: []
  },
  {
    id: "animal-farm", status: "read", tags: ["fable", "society"], color: "#6f7440", height: 0.78, thick: 34,
    title:  { zh: "动物农场", en: "Animal Farm", fr: "La Ferme des animaux" },
    original: "Animal Farm",
    author: { zh: "乔治·奥威尔", en: "George Orwell", fr: "George Orwell" },
    summary: {
      zh: "农场的动物赶走了人类，猪却慢慢变成了新的主人。",
      en: "The animals drive out the farmer, and the pigs slowly become the new masters.",
      fr: "Les animaux chassent le fermier, et les cochons deviennent peu à peu les nouveaux maîtres."
    },
    resources: []
  },
  {
    id: "amusing-ourselves", status: "read", tags: ["society", "media"], color: "#2f4b7c", height: 0.9, thick: 44,
    title:  { zh: "娱乐至死", en: "Amusing Ourselves to Death", fr: "Se distraire à en mourir" },
    original: "Amusing Ourselves to Death",
    author: { zh: "尼尔·波兹曼", en: "Neil Postman", fr: "Neil Postman" },
    summary: {
      zh: "从印刷时代到电视时代，媒介如何改变了人们思考和讨论公共事务的方式。",
      en: "How the move from print to television changed the way people think and talk about public life.",
      fr: "Comment le passage de l'imprimé à la télévision a changé notre façon de penser et de débattre."
    },
    resources: []
  },
  {
    id: "the-wall", status: "read", tags: ["novel", "solitude"], color: "#4f7f6e", height: 0.84, thick: 42,
    title:  { zh: "隐墙", en: "The Wall", fr: "Le Mur invisible" },
    original: "Die Wand",
    author: { zh: "玛尔伦·豪斯霍费尔", en: "Marlen Haushofer", fr: "Marlen Haushofer" },
    summary: {
      zh: "一个女人醒来，发现自己被一道看不见的墙与世界隔开，只剩下动物和山林。",
      en: "A woman wakes to find an invisible wall cutting her off from the world, alone with a few animals in the mountains.",
      fr: "Une femme découvre qu'un mur invisible la sépare du monde ; il ne lui reste que quelques animaux et la montagne."
    },
    resources: []
  },
  {
    id: "twenty-thousand-leagues", status: "read", tags: ["novel", "adventure"], color: "#34385e", height: 0.92, thick: 52,
    title:  { zh: "海底两万里", en: "Twenty Thousand Leagues Under the Seas", fr: "Vingt mille lieues sous les mers" },
    original: "Vingt mille lieues sous les mers",
    author: { zh: "儒勒·凡尔纳", en: "Jules Verne", fr: "Jules Verne" },
    summary: {
      zh: "一位博物学家被困在尼摩船长的潜艇鹦鹉螺号上，环游海底世界。",
      en: "A naturalist is held aboard Captain Nemo's submarine, the Nautilus, and travels the world beneath the sea.",
      fr: "Un naturaliste, retenu à bord du Nautilus du capitaine Nemo, parcourt le monde sous-marin."
    },
    quotes: [
      { zh: "大海就是一切！它覆盖了地球表面的十分之七。", en: "The sea is everything! It covers seven tenths of the globe.", fr: "La mer est tout ! Elle couvre les sept dixièmes du globe terrestre." },
      { zh: "动中之动。", en: "Mobile in the mobile element.", fr: "Mobilis in mobili." }
    ],
    resources: []
  },
  {
    id: "americain-en-france", status: "read", tags: ["humor", "culture"], color: "#2f4b7c", height: 0.92, thick: 36,
    title:  { zh: "一个美国人在法国的惊险奇遇", en: "The Hectic Misadventures of an American in France", fr: "Les Trépidantes Mésaventures d'un Américain en France" },
    original: "Les Trépidantes Mésaventures d'un Américain en France",
    author: { zh: "塞巴斯蒂安·马克斯", en: "Sebastian Marx", fr: "Sebastian Marx" },
    summary: {
      zh: "一位纽约出生的脱口秀演员搬到巴黎，用法语从头开始生活和讲笑话。",
      en: "A New York-born stand-up comedian moves to Paris and starts his life, and his jokes, over in French.",
      fr: "Un humoriste new-yorkais s'installe à Paris et recommence sa vie, et ses blagues, en français."
    },
    resources: []
  },
  {
    id: "connaissance-de-la-vie", status: "read", tags: ["philosophy", "science"], color: "#e1d3b4", height: 0.86, thick: 40,
    title:  { zh: "生命的认识", en: "Knowledge of Life", fr: "La Connaissance de la vie" },
    original: "La Connaissance de la vie",
    author: { zh: "乔治·康吉莱姆", en: "Georges Canguilhem", fr: "Georges Canguilhem" },
    summary: {
      zh: "一位哲学家追问：科学的分析与测量，能在多大程度上理解“活着”这件事。",
      en: "A philosopher asks how far scientific analysis and measurement can really understand what it is to be alive.",
      fr: "Un philosophe demande jusqu'où l'analyse et la mesure scientifiques peuvent comprendre le vivant."
    },
    resources: []
  },
  {
    id: "jewish-business", status: "read", tags: ["money", "culture"], color: "#c8963e", height: 0.8, thick: 38,
    title:  { zh: "犹太商法", en: "The Jewish Way of Business", fr: "Le Commerce à la juive" },
    original: "ユダヤの商法",
    author: { zh: "藤田田 著 · 李春祥 编译", en: "Den Fujita, ed. Li Chunxiang", fr: "Den Fujita, éd. Li Chunxiang" },
    summary: {
      zh: "日本麦当劳创始人眼中的犹太人：他们的历史、时间观、金钱观、教育观和经商之道。",
      en: "The founder of McDonald's Japan on Jewish history, and attitudes to time, money, education and trade.",
      fr: "Le fondateur de McDonald's Japon sur l'histoire juive et le rapport au temps, à l'argent, à l'éducation et au commerce."
    },
    resources: []
  },

  /* ---------- 想读 / To read / À lire ---------- */
  {
    id: "three-body", status: "toread", tags: ["scifi", "science"], color: "#34385e", height: 0.96, thick: 56,
    title:  { zh: "三体", en: "The Three-Body Problem", fr: "Le Problème à trois corps" },
    author: { zh: "刘慈欣", en: "Liu Cixin", fr: "Liu Cixin" },
    summary: {
      zh: "一次跨越光年的回应，让人类第一次直面宇宙的黑暗森林。",
      en: "A reply across light-years forces humanity to face the dark forest of the universe.",
      fr: "Une réponse venue d'années-lumière confronte l'humanité à la forêt sombre de l'univers."
    },
    resources: []
  },
  {
    id: "thinking-fast-slow", status: "toread", tags: ["mind", "science"], color: "#9e3b2f", height: 0.93, thick: 58,
    title:  { zh: "思考，快与慢", en: "Thinking, Fast and Slow", fr: "Système 1 / Système 2" },
    original: "Thinking, Fast and Slow",
    author: { zh: "丹尼尔·卡尼曼", en: "Daniel Kahneman", fr: "Daniel Kahneman" },
    summary: {
      zh: "大脑里有快而直觉的系统一和慢而审慎的系统二，我们的许多判断错误都来自它们之间。",
      en: "A fast, intuitive System 1 and a slow, deliberate System 2, and the errors of judgement that live between them.",
      fr: "Un Système 1 rapide et intuitif, un Système 2 lent et réfléchi, et les erreurs de jugement qui naissent entre les deux."
    },
    resources: []
  },
  {
    id: "dark-net", status: "toread", tags: ["society", "tech"], color: "#2b2a33", height: 0.84, thick: 40,
    title:  { zh: "暗网", en: "The Dark Net", fr: "The Dark Net" },
    original: "The Dark Net",
    author: { zh: "杰米·巴特利特", en: "Jamie Bartlett", fr: "Jamie Bartlett" },
    summary: {
      zh: "记者走进互联网的隐秘角落：匿名市场、极端社群和网络亚文化。",
      en: "A journalist explores the hidden corners of the internet: anonymous markets, extremist forums and online subcultures.",
      fr: "Un journaliste explore les recoins cachés d'Internet : marchés anonymes, forums extrémistes et sous-cultures en ligne."
    },
    resources: []
  },
  {
    id: "power-of-glamour", status: "toread", tags: ["culture", "media"], color: "#6e2a35", height: 0.9, thick: 46,
    title:  { zh: "魅力史", en: "The Power of Glamour", fr: "The Power of Glamour" },
    original: "The Power of Glamour",
    author: { zh: "弗吉尼娅·波斯特莱尔", en: "Virginia Postrel", fr: "Virginia Postrel" },
    summary: {
      zh: "“魅力”如何通过图像激发欲望，从电影明星到城市天际线。",
      en: "How glamour works through images to stir longing, from film stars to city skylines.",
      fr: "Comment le glamour agit par les images pour éveiller le désir, des stars de cinéma aux silhouettes des villes."
    },
    resources: []
  },
  {
    id: "counselling-for-toads", status: "toread", tags: ["mind", "fable"], color: "#6f7440", height: 0.76, thick: 34,
    title:  { zh: "蛤蟆先生去看心理医生", en: "Counselling for Toads", fr: "Counselling for Toads" },
    original: "Counselling for Toads",
    author: { zh: "罗伯特·戴博德", en: "Robert de Board", fr: "Robert de Board" },
    summary: {
      zh: "《柳林风声》里的蛤蟆先生情绪低落，在苍鹭医生那里做了十次心理咨询。",
      en: "Toad from The Wind in the Willows is depressed and goes through ten sessions with Heron the counsellor.",
      fr: "Monsieur Crapaud du Vent dans les saules déprime et suit dix séances avec le Héron, son thérapeute."
    },
    resources: []
  },
  {
    id: "before-the-coffee", status: "toread", tags: ["novel", "fantasy"], color: "#7a4b2e", height: 0.8, thick: 38,
    title:  { zh: "在咖啡冷掉之前", en: "Before the Coffee Gets Cold", fr: "Tant que le café est encore chaud" },
    original: "コーヒーが冷めないうちに",
    author: { zh: "川口俊和", en: "Toshikazu Kawaguchi", fr: "Toshikazu Kawaguchi" },
    summary: {
      zh: "东京一家小咖啡馆里，坐对座位就能回到过去，但必须在咖啡冷掉之前回来。",
      en: "In a small Tokyo café, the right seat takes you back in time, but you must return before your coffee gets cold.",
      fr: "Dans un petit café de Tokyo, la bonne place permet de remonter le temps, à condition de revenir avant que le café refroidisse."
    },
    resources: []
  },
  {
    id: "tales-from-the-cafe", status: "toread", tags: ["novel", "fantasy"], color: "#8a5a34", height: 0.8, thick: 36,
    title:  { zh: "在谎言拆穿之前", en: "Tales from the Café", fr: "Le Café du temps retrouvé" },
    original: "この嘘がばれないうちに",
    author: { zh: "川口俊和", en: "Toshikazu Kawaguchi", fr: "Toshikazu Kawaguchi" },
    summary: {
      zh: "系列第二卷：又有几位客人坐上那个座位，各自带着一个没能说出口的谎言或遗憾。",
      en: "Second in the series: new guests take the seat, each carrying a lie or a regret they never managed to voice.",
      fr: "Deuxième tome : de nouveaux clients s’assoient à la fameuse place, chacun avec un mensonge ou un regret jamais avoué."
    },
    resources: []
  },
  {
    id: "before-your-memory-fades", status: "toread", tags: ["novel", "fantasy"], color: "#6b4a2a", height: 0.8, thick: 38,
    title:  { zh: "在回忆消逝之前", en: "Before Your Memory Fades", fr: "Le café où vivent les souvenirs" },
    original: "思い出が消えないうちに",
    author: { zh: "川口俊和", en: "Toshikazu Kawaguchi", fr: "Toshikazu Kawaguchi" },
    summary: {
      zh: "系列第三卷：另一家同样能穿越时间的咖啡馆，客人们赶在回忆淡去之前再见一面。",
      en: "Third in the series: another café with the same gift, where guests go back for one more meeting before the memory fades.",
      fr: "Troisième tome : un autre café au même pouvoir, où l’on revient pour une dernière rencontre avant que le souvenir s’efface."
    },
    resources: []
  },
  {
    id: "before-we-say-goodbye", status: "toread", tags: ["novel", "fantasy"], color: "#7d5a3c", height: 0.8, thick: 34,
    title:  { zh: "在说出再见之前", en: "Before We Say Goodbye", fr: "Le café des au revoir" },
    original: "さよならも言えないうちに",
    author: { zh: "川口俊和", en: "Toshikazu Kawaguchi", fr: "Toshikazu Kawaguchi" },
    summary: {
      zh: "系列第四卷：几个没来得及好好道别的人，回到过去把那句再见说完。",
      en: "Fourth in the series: people who never got to say a proper goodbye go back to finish saying it.",
      fr: "Quatrième tome : ceux qui n’ont pas pu dire au revoir retournent dans le passé pour le faire enfin."
    },
    resources: []
  },
  {
    id: "before-we-forget-kindness", status: "toread", tags: ["novel", "fantasy"], color: "#94683e", height: 0.8, thick: 36,
    title:  { zh: "在忘却温柔之前", en: "Before We Forget Kindness", fr: "La Douceur du café" },
    original: "やさしさを忘れぬうちに",
    author: { zh: "川口俊和", en: "Toshikazu Kawaguchi", fr: "Toshikazu Kawaguchi" },
    summary: {
      zh: "系列第五卷：咖啡馆的新客人们回到过去，为的是别忘了曾经得到的温柔。",
      en: "Fifth in the series: new guests travel back so as not to forget the kindness they were once shown.",
      fr: "Cinquième tome : de nouveaux clients remontent le temps pour ne pas oublier la douceur qu’on leur a un jour témoignée."
    },
    resources: []
  },
  {
    id: "rich-dad", status: "toread", tags: ["money", "family"], color: "#5b6b3a", height: 0.86, thick: 50,
    title:  { zh: "富爸爸穷爸爸", en: "Rich Dad Poor Dad", fr: "Père riche, père pauvre" },
    original: "Rich Dad Poor Dad",
    author: { zh: "罗伯特·清崎", en: "Robert Kiyosaki", fr: "Robert Kiyosaki" },
    summary: {
      zh: "两个“爸爸”对钱的两种态度，以及资产和负债的区别。",
      en: "Two \"dads\" with opposite attitudes to money, and the difference between assets and liabilities.",
      fr: "Deux « pères » aux rapports opposés à l'argent, et la différence entre actifs et passifs."
    },
    resources: []
  },
  {
    id: "little-book-of-semaphores", status: "toread", tags: ["tech", "science"], color: "#3f6f8f", height: 0.78, thick: 36,
    title:  { zh: "信号量小书", en: "The Little Book of Semaphores", fr: "The Little Book of Semaphores" },
    original: "The Little Book of Semaphores",
    author: { zh: "艾伦·唐尼", en: "Allen B. Downey", fr: "Allen B. Downey" },
    summary: {
      zh: "用一道道小谜题讲并发编程里的同步问题。",
      en: "Synchronisation problems in concurrent programming, taught as a series of small puzzles.",
      fr: "Les problèmes de synchronisation en programmation concurrente, présentés comme de petites énigmes."
    },
    resources: []
  }
];

/* 种类：书卡左下角的小方块。glyph 是方块里的符号，note 是点开后的一行说明。 */
window.LIBRARY_TAGS = {
  read:       { glyph: "✓", color: "#4f7f6e", label: { zh: "读过", en: "Read", fr: "Lu" }, note: { zh: "已经读完的书。", en: "A book I have finished.", fr: "Un livre que j'ai fini." } },
  toread:     { glyph: "…", color: "#2f4b7c", label: { zh: "想读", en: "To read", fr: "À lire" }, note: { zh: "还在等我翻开的书。", en: "A book still waiting for me to open it.", fr: "Un livre qui attend encore d'être ouvert." } },
  novel:      { glyph: "¶", color: "#9e3b2f", label: { zh: "小说", en: "Novel", fr: "Roman" }, note: { zh: "虚构的故事，借别人的一生看见自己。", en: "Made-up lives that show you your own.", fr: "Des vies inventées qui montrent la nôtre." } },
  essay:      { glyph: "✎", color: "#7a4b2e", label: { zh: "散文", en: "Essay", fr: "Récit" }, note: { zh: "作者写自己真实经历的文字。", en: "The author writing about their own life.", fr: "L'auteur raconte sa propre vie." } },
  fable:      { glyph: "♘", color: "#6f7440", label: { zh: "寓言", en: "Fable", fr: "Fable" }, note: { zh: "用动物或小故事讲大道理。", en: "Animals or small tales carrying a big idea.", fr: "Des animaux ou de petites histoires pour une grande idée." } },
  scifi:      { glyph: "✦", color: "#34385e", label: { zh: "科幻", en: "Sci-fi", fr: "SF" }, note: { zh: "从科学出发去想象未来和宇宙。", en: "Imagining the future and the universe from science.", fr: "Imaginer l'avenir et l'univers à partir de la science." } },
  fantasy:    { glyph: "☾", color: "#5e4a7a", label: { zh: "奇幻", en: "Fantasy", fr: "Merveilleux" }, note: { zh: "日常里藏着一点不可能。", en: "A touch of the impossible inside everyday life.", fr: "Un peu d'impossible dans le quotidien." } },
  adventure:  { glyph: "⚓", color: "#3f6f8f", label: { zh: "冒险", en: "Adventure", fr: "Aventure" }, note: { zh: "去远方，去没人去过的地方。", en: "Going far, to places no one has been.", fr: "Partir loin, là où personne n'est allé." } },
  history:    { glyph: "⌛", color: "#8a5a3b", label: { zh: "时代", en: "History", fr: "Histoire" }, note: { zh: "个人命运被时代推着走。", en: "Personal fates carried along by their times.", fr: "Des destins portés par leur époque." } },
  family:     { glyph: "⌂", color: "#b5653f", label: { zh: "家", en: "Family", fr: "Famille" }, note: { zh: "关于家人、故乡和成长。", en: "About family, home towns and growing up.", fr: "La famille, le pays natal, grandir." } },
  solitude:   { glyph: "◐", color: "#55606e", label: { zh: "独处", en: "Solitude", fr: "Solitude" }, note: { zh: "一个人面对世界的时候。", en: "When one person faces the world alone.", fr: "Quand on fait face au monde, seul." } },
  society:    { glyph: "⚖", color: "#6e2a35", label: { zh: "社会", en: "Society", fr: "Société" }, note: { zh: "人和人怎样一起生活，权力怎样运作。", en: "How people live together and how power works.", fr: "Comment on vit ensemble et comment le pouvoir agit." } },
  media:      { glyph: "◫", color: "#2f4b7c", label: { zh: "媒介", en: "Media", fr: "Médias" }, note: { zh: "屏幕、广告和图像怎样塑造我们。", en: "How screens, ads and images shape us.", fr: "Comment écrans, pubs et images nous façonnent." } },
  culture:    { glyph: "❀", color: "#c8963e", label: { zh: "文化", en: "Culture", fr: "Culture" }, note: { zh: "不同地方的人怎样看世界。", en: "How people from different places see the world.", fr: "Comment on voit le monde selon d'où l'on vient." } },
  humor:      { glyph: "☺", color: "#d08a2e", label: { zh: "幽默", en: "Humour", fr: "Humour" }, note: { zh: "笑着读完的书。", en: "A book you read laughing.", fr: "Un livre qu'on lit en riant." } },
  mind:       { glyph: "◉", color: "#8b4a6b", label: { zh: "心理", en: "Mind", fr: "Esprit" }, note: { zh: "我们怎样思考、感受和做决定。", en: "How we think, feel and decide.", fr: "Comment on pense, ressent et décide." } },
  philosophy: { glyph: "∴", color: "#4a4038", label: { zh: "哲学", en: "Philosophy", fr: "Philosophie" }, note: { zh: "追问那些看起来理所当然的事。", en: "Questioning what looks obvious.", fr: "Interroger ce qui semble évident." } },
  science:    { glyph: "⚗", color: "#4f7f6e", label: { zh: "科学", en: "Science", fr: "Sciences" }, note: { zh: "用观察和推理去理解世界。", en: "Understanding the world by observing and reasoning.", fr: "Comprendre le monde par l'observation et le raisonnement." } },
  money:      { glyph: "¤", color: "#b08a2e", label: { zh: "财富", en: "Money", fr: "Argent" }, note: { zh: "关于钱、生意和怎样打理它们。", en: "About money, business and handling them.", fr: "L'argent, les affaires et comment les gérer." } },
  tech:       { glyph: "⌘", color: "#3a5a6a", label: { zh: "技术", en: "Tech", fr: "Technique" }, note: { zh: "电脑、网络和程序的世界。", en: "The world of computers, networks and code.", fr: "Le monde des ordinateurs, des réseaux et du code." } }
};
