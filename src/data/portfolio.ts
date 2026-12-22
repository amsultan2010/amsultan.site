export interface WorkItem {
  id: string;
  name: string;
  href: string;
  role: string;
  image: string;
  video: string;
  imageAlt: string;
  icon: string;
  theme: "cycls" | "fschoolai" | "crosscode" | "downforce";
  flip?: boolean;
  points: string[];
}

export interface PlaceItem {
  name: string;
  years: string;
  image: string;
  width: number;
  height: number;
  alt: string;
  current?: boolean;
}

export interface VisitItem {
  city: string;
  region: string;
  image: string;
  width: number;
  height: number;
  alt: string;
}

export interface PlayGame {
  title: string;
  image: string;
  width: number;
  height: number;
  alt: string;
  layout?: "wide" | "tall" | "standard";
}

export interface ArcadeGame {
  title: string;
  href: string;
  poster: string;
  video: string;
  width: number;
  height: number;
  alt: string;
}

export interface DeskObject {
  id: string;
  label: string;
  image: string;
  xPct: number;
  yPct: number;
  zDepth: number;
  rotate: number;
  scale: number;
  /** Desktop visual width/height in px calibrated to equal visual mass across all aspect ratios */
  w: number;
  h: number;
}

export const HERO_DATA = {
  firstName: "abdullah",
  lastName: "sultan",
  location: "riyadh, saudi arabia",
  tagline: "machine learning",
  portrait: {
    src: "/images/portraits/portrait-night.jpg",
    alt: "abdullah sultan seated outside at night, looking across a lit plaza",
    width: 900,
    height: 1600,
  },
  stage: {
    src: "/images/portraits/portrait-stage.jpg",
    alt: "abdullah sultan presenting z combinator and cycls on stage with a microphone",
    width: 1024,
    height: 576,
  },
  calHref: "https://cal.com/amsultan2010",
};

export const STORY_FACTS = [
  {
    text: "self-studying pytorch from first principles and writing my ib extended essay on machine learning",
    emphasis: false,
  },
  {
    text: "shipped production ai agents (7k+ users), an ai tutor (1.5k+ waitlist), and an open-source cli (1.7k downloads)",
    emphasis: false,
  },
  {
    text: "looking for an in-person ml internship in san francisco for summer 2027",
    emphasis: true,
  },
];

export const WORK_ITEMS: WorkItem[] = [
  {
    id: "cycls",
    name: "cycls",
    href: "https://cycls.com",
    role: "ai engineering intern, fall/winter 2026",
    image: "/images/projects/cycls-card.jpg",
    video: "/videos/cycls.mp4",
    imageAlt: "cycls website preview",
    icon: "/images/projects/cycls-icon.png",
    theme: "cycls",
    points: [
      "youngest ever intern at a riyadh-based tech startup",
      "helped build and deploy specialized agents to over 7,000 customers",
      "trained and developed a healthcare awareness agent in collaboration with a local non-profit",
    ],
  },
  {
    id: "fschoolai",
    name: "fschoolai",
    href: "https://fschoolai.com",
    role: "software and product intern, summer 2026",
    image: "/images/projects/fschoolai-card.jpg",
    video: "/videos/fschoolai.mp4",
    imageAlt: "fschoolai website preview",
    icon: "/images/projects/fschoolai-icon.png",
    theme: "fschoolai",
    flip: true,
    points: [
      "shipped a course-aware ai video tutor",
      "marketing push past 1.3 million+ views, waitlist past 1,500",
      "helped organize a yc startup school afterparty, 80+ attendees",
    ],
  },
  {
    id: "crosscode",
    name: "crosscode",
    href: "https://getcrosscode.dev",
    role: "creator, aug 2026",
    image: "/images/projects/crosscode-card.png",
    video: "/videos/crosscode.mp4",
    imageAlt: "crosscode website preview",
    icon: "/images/projects/crosscode-icon.png",
    theme: "crosscode",
    points: [
      "open-source and mit-licensed agentic multiplayer coding",
      "a cli that keeps a git checkout in sync",
      "1,700+ downloads on npm as crosscode-cli",
    ],
  },
  {
    id: "downforce",
    name: "the downforce blog",
    href: "https://www.downforceblog.com",
    role: "writer, since 2025",
    image: "/images/projects/downforce-card.jpg",
    video: "/videos/downforce.mp4",
    imageAlt: "the downforce blog website preview",
    icon: "/images/projects/downforce-icon.png",
    theme: "downforce",
    flip: true,
    points: [
      "formula 1 race reports and opinion pieces, written from riyadh",
      "28 posts across race reports, editorials, and guides",
      "42,000+ views",
    ],
  },
];

export const Z_COMBINATOR = {
  id: "z-combinator",
  name: "z combinator",
  href: "https://www.zcombinator.club",
  displayUrl: "zcombinator.club",
  meta: "founder, since 2026, ais-r riyadh",
  image: "/images/projects/zcombinator-card.jpg",
  imageAlt: "z combinator presentation at ais-r",
  icon: "/images/projects/zcombinator-icon.png",
  lede: "ais-r's first-ever student-run ai builder studio turning students into shippers",
  tracksIntro: "we help students:",
  facts: [
    { strong: "15", rest: "members" },
    { strong: "sundays & thursdays", rest: "lunch sessions" },
    { strong: "claude pro", rest: "& school funding" },
  ],
  tracks: [
    {
      num: "1",
      title: "get technical with ai tools",
      body: "learn relevant and useful ai tools and workflows. use them to augment their student life and business.",
    },
    {
      num: "2",
      title: "build their own business",
      body: "learn entrepreneurial skills, grow their personal venture over a semester, and apply for school funding.",
    },
    {
      num: "3",
      title: "get involved with startups",
      body: "weekly guest talks and workshops with founders, engineers, and investors from notable startups and universities.",
    },
  ],
};

export const OTHER_LEADERSHIP = [
  {
    id: "aspiring-doctors",
    title: "aspiring doctors' club",
    meta: "leader, 2025-2026, ais-r",
    points: [
      "pioneered a tech-in-medicine curriculum taught with ai tools such as alphafold",
      "ran a diabetes awareness session with university students reaching over 60 students across middle school and high school",
    ],
  },
  {
    id: "code-ninjas",
    title: "code ninjas",
    meta: "volunteer, summer 2026, sienna, tx",
    points: [
      "coached 50+ elementary schoolers in robotics, game design, 3d modeling, and python/java",
      "100 volunteer hours logged over 3 months",
    ],
  },
];

export const SAT_RECORD = {
  total: 1590,
  maxTotal: 1600,
  readingWriting: 800,
  math: 790,
  maxSection: 800,
  percentile: "99th+ percentile",
  logo: "/images/logosicons/sat.png",
  logoAlt: "college board sat logo",
};

export const PYTORCH_RECORD = {
  title: "self-studying pytorch",
  sub: "deep learning & ml/rl, 2026",
  desc: "self-studying pytorch from first principles: tensors, autograd, neural architectures, training loops, and hands-on ml/rl experiments.",
  logo: "/images/logosicons/pytorch.png",
  logoAlt: "pytorch logo",
};

export const AP_EXAMS = [
  { name: "ap precalculus", score: "5" },
  { name: "ap computer science principles", score: "5" },
  { name: "ap computer science a", score: "4" },
  { name: "ap psychology", score: "4" },
];

export const HONOURS = [
  {
    id: "maths",
    title: "maths three grades ahead",
    note: "highest track, ais-r",
    desc: "placed in the highest mathematics course offered at school, three grade levels above standard track.",
  },
  {
    id: "inquisitive-learner",
    title: "inquisitive learner award",
    note: "1 of 5 in high school, 2026",
    desc: "awarded to one of five students across the entire high school for independent inquiry and curiosity.",
  },
  {
    id: "science-award",
    title: "grade 10 science achievement award",
    note: "1 of 3 in grade, 2026",
    desc: "recognized for academic distinction in science as one of three recipients in the grade.",
  },
];

export const DESK_OBJECTS: DeskObject[] = [
  { id: "macbook", label: "macbook", image: "/images/objects/macbook.png", xPct: 12, yPct: 24, zDepth: 48, rotate: -9, scale: 1, w: 146, h: 90 },
  { id: "gemini", label: "gemini", image: "/images/objects/gemini.png", xPct: 34, yPct: 17, zDepth: 72, rotate: -4, scale: 1, w: 176, h: 42 },
  { id: "ipad", label: "ipad", image: "/images/objects/ipad.png", xPct: 54, yPct: 27, zDepth: 62, rotate: 9, scale: 1, w: 94, h: 116 },
  { id: "antigravity", label: "antigravity", image: "/images/objects/antigravity.png", xPct: 71, yPct: 18, zDepth: 84, rotate: 6, scale: 1, w: 102, h: 94 },
  { id: "mausbot", label: "mausbot", image: "/images/objects/mausbot.png", xPct: 88, yPct: 31, zDepth: 76, rotate: -8, scale: 1, w: 98, h: 114 },
  { id: "astonmartin", label: "aston martin f1", image: "/images/objects/astonmartin.png", xPct: 21, yPct: 52, zDepth: 66, rotate: 4, scale: 1, w: 144, h: 98 },
  { id: "steamdeck", label: "steam deck", image: "/images/objects/steamdeck.png", xPct: 44, yPct: 56, zDepth: 58, rotate: -6, scale: 1, w: 158, h: 78 },
  { id: "saudi", label: "saudi arabia", image: "/images/objects/saudi.png", xPct: 68, yPct: 52, zDepth: 54, rotate: -5, scale: 1, w: 136, h: 92 },
  { id: "garchomp", label: "garchomp", image: "/images/objects/garchomp.png", xPct: 13, yPct: 81, zDepth: 64, rotate: -5, scale: 1, w: 106, h: 112 },
  { id: "incineroar", label: "incineroar", image: "/images/objects/incineroar.png", xPct: 34, yPct: 83, zDepth: 56, rotate: 6, scale: 1, w: 104, h: 112 },
  { id: "tennis", label: "tennis", image: "/images/objects/tennis.webp", xPct: 58, yPct: 81, zDepth: 70, rotate: -14, scale: 1, w: 104, h: 104 },
  { id: "shoes", label: "sneakers", image: "/images/objects/shoes.png", xPct: 83, yPct: 77, zDepth: 62, rotate: 9, scale: 1, w: 150, h: 82 },
];

export const PLACES: PlaceItem[] = [
  {
    name: "manhattan, new york",
    years: "2010–2012",
    image: "/images/facts/manhattan.jpg",
    width: 640,
    height: 474,
    alt: "the lower manhattan skyline at dusk, one world trade at the right",
  },
  {
    name: "dhahran, saudi arabia",
    years: "2013–2021",
    image: "/images/facts/dhahran.jpg",
    width: 1024,
    height: 576,
    alt: "the ithra building in dhahran at sunset, desert hills behind it",
  },
  {
    name: "short hills, new jersey",
    years: "2022–2025",
    image: "/images/facts/shorthills.jpg",
    width: 650,
    height: 433,
    alt: "an aerial view of a new jersey suburb, brick houses with green roofs and bare trees",
  },
  {
    name: "riyadh, saudi arabia",
    years: "2025–now",
    image: "/images/facts/riyadh.jpg",
    width: 1024,
    height: 575,
    alt: "the riyadh skyline at dusk, the kingdom centre tower at the right",
    current: true,
  },
];

export const VISITS: VisitItem[] = [
  {
    city: "san francisco",
    region: "california",
    image: "/images/facts/san-francisco.jpg",
    width: 1024,
    height: 597,
    alt: "painted ladies in a row, the san francisco skyline and transamerica pyramid behind them",
  },
  {
    city: "houston",
    region: "texas",
    image: "/images/facts/houston.jpg",
    width: 1024,
    height: 640,
    alt: "the houston skyline on a clear day, a tree-lined street and a green park in front",
  },
  {
    city: "karachi",
    region: "pakistan",
    image: "/images/facts/karachi.jpg",
    width: 1024,
    height: 550,
    alt: "a hazy karachi skyline, towers fading into a pale blue sky",
  },
];

export const GAMES_PLAYED: PlayGame[] = [
  {
    title: "ssbu",
    image: "/images/facts/ssbu.jpg",
    width: 1024,
    height: 384,
    alt: "super smash bros ultimate key art, mario and link in front of a crowd of fighters",
    layout: "wide",
  },
  {
    title: "god of war",
    image: "/images/facts/godofwar.jpg",
    width: 682,
    height: 1024,
    alt: "kratos and atreus standing in a boat, mountains behind them",
    layout: "tall",
  },
  {
    title: "ams2",
    image: "/images/facts/ams2.jpg",
    width: 1024,
    height: 576,
    alt: "a green porsche gt car with a shark mouth leading through a right-hand turn",
    layout: "standard",
  },
  {
    title: "marvel rivals",
    image: "/images/facts/rivals.jpg",
    width: 750,
    height: 422,
    alt: "a marvel rivals fight in a stone hall, the hulk in the foreground",
    layout: "standard",
  },
];

export const ARCADE_GAMES: ArcadeGame[] = [
  {
    title: "parselands",
    href: "https://parselands.grok.me",
    poster: "/images/games/parselands.webp",
    video: "/videos/parselands.mp4",
    width: 960,
    height: 562,
    alt: "parselands pixel-art endless runner title screen by abdullah sultan",
  },
  {
    title: "flipside",
    href: "https://flipside-game.grok.me",
    poster: "/images/games/flipside.webp",
    video: "/videos/flipside.mp4",
    width: 960,
    height: 562,
    alt: "flipside mobius strip puzzle game title screen by abdullah sultan",
  },
  {
    title: "saudi surfers",
    href: "https://saudisurfers.grok.me",
    poster: "/images/games/saudi-surfers.webp",
    video: "/videos/saudisurfers.mp4",
    width: 960,
    height: 562,
    alt: "saudi surfers endless runner set on riyadh railway tracks by abdullah sultan",
  },
  {
    title: "tesla tricks",
    href: "https://teslatricks.grok.me",
    poster: "/images/games/tesla-tricks.webp",
    video: "/videos/tesla.mp4",
    width: 960,
    height: 562,
    alt: "tesla tricks 3d stunt driving game title screen by abdullah sultan",
  },
  {
    title: "five nights at altman's",
    href: "https://fnaa.grok.me",
    poster: "/images/games/five-nights-at-altmans.webp",
    video: "/videos/fnaa.mp4",
    width: 960,
    height: 562,
    alt: "five nights at altman's parody survival horror title screen by abdullah sultan",
  },
  {
    title: "f1 but it's minecraft",
    href: "https://f1butitsminecraft.vercel.app",
    poster: "/images/games/f1-but-its-minecraft.webp",
    video: "/videos/f1butitsminecraft.mp4",
    width: 960,
    height: 489,
    alt: "f1 but it's minecraft racing game with a formula 1 car in a voxel world",
  },
  {
    title: "flappy jay",
    href: "https://flappyjay.grok.me",
    poster: "/images/games/flappy-j.webp",
    video: "/videos/flappyjay.mp4",
    width: 960,
    height: 562,
    alt: "flappy j arcade game title screen by abdullah sultan",
  },
  {
    title: "off course",
    href: "https://off-course.grok.me",
    poster: "/images/games/off-course.webp",
    video: "/videos/offcourse.mp4",
    width: 960,
    height: 562,
    alt: "off course two-player low-poly rally racing game by abdullah sultan",
  },
];

export const SOCIAL_LINKS = [
  { label: "linkedin", href: "https://www.linkedin.com/in/amsultan2010", external: true, icon: "/images/contact/linkedin.png" },
  { label: "github", href: "https://github.com/amsultan2010", external: true, icon: "/images/contact/github.png" },
  { label: "x", href: "https://x.com/amsultan2010", external: true, icon: "/images/contact/x.png" },
  { label: "instagram", href: "https://instagram.com/sultanlearnsml", external: true, icon: "/images/contact/instagram.jpg" },
];

export const PUBLIC_LINKS = [
  { label: "website", href: "/", external: false, icon: "/images/contact/globe.png", primary: true },
  { label: "coffee chat", href: "https://cal.com/amsultan2010", external: true, kind: "calendar" as const },
  { label: "z combinator", href: "https://zcombinator.club", external: true, icon: "/images/contact/zcombinator.png" },
  { label: "linkedin", href: "https://www.linkedin.com/in/amsultan2010", external: true, icon: "/images/contact/linkedin.png" },
  { label: "github", href: "https://github.com/amsultan2010", external: true, icon: "/images/contact/github.png" },
  { label: "x", href: "https://x.com/amsultan2010", external: true, icon: "/images/contact/x.png" },
  { label: "instagram", href: "https://instagram.com/sultanlearnsml", external: true, icon: "/images/contact/instagram.jpg" },
];
