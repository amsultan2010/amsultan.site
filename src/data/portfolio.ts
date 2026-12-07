export interface WorkItem {
  id: string;
  name: string;
  href: string;
  role: string;
  image: string;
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
}

export const HERO_DATA = {
  firstName: "abdullah",
  lastName: "sultan",
  location: "riyadh, saudi arabia",
  tagline: "11th grade future ml engineer",
  portrait: {
    src: "/images/portraits/portrait-night.jpg",
    alt: "abdullah sultan seated outside at night, looking across a lit plaza",
    width: 900,
    height: 1600,
  },
  stage: {
    src: "/images/portraits/portrait-stage.jpg",
    alt: "abdullah sultan speaking on stage",
    width: 1182,
    height: 665,
  },
  calHref: "https://cal.com/amsultan2010",
};

export const STORY_FACTS = [
  { text: "self-studying machine learning through datacamp, kaggle, and statquest.", emphasis: false },
  { text: "full ib diploma alongside multiple ap exams and a 1590 sat.", emphasis: false },
  { text: "the most cracked 16 year-old ever.", emphasis: true },
];

export const WORK_ITEMS: WorkItem[] = [
  {
    id: "cycls",
    name: "cycls",
    href: "https://cycls.com",
    role: "ai engineering intern, fall/winter 2026",
    image: "/images/projects/cycls-card.jpg",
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
  meta: "founder · since 2026 · ais-r, riyadh",
  image: "/images/projects/zcombinator-card.jpg",
  imageAlt: "z combinator presentation at ais-r",
  icon: "/images/projects/zcombinator-icon.png",
  lede: "ais-r's student-run startup incubator and ai club. 15 high school members building on sundays and learning on thursdays in the robotics lab.",
  facts: [
    { strong: "15", rest: "members" },
    { strong: "sundays & thursdays", rest: "lunch sessions" },
    { strong: "claude pro", rest: "& school funding" },
  ],
  tracks: [
    {
      num: "1",
      title: "get technical with ai tools",
      body: "ship in claude code, cursor, openclaw, grok bot, and agent workflows, with claude pro covered for active builders.",
    },
    {
      num: "2",
      title: "build your own business",
      body: "learn entrepreneurial skills, grow a personal venture over a semester, and apply for school funding.",
    },
    {
      num: "3",
      title: "get involved with startups",
      body: "weekly guest talks and workshops with founders, engineers, and investors from notable startups and universities.",
    },
  ],
  speakers: [
    {
      name: "imaan sultan",
      role: "growth marketing lead, llamaindex · uc berkeley haas · ex-amazon, mastercard, 11x, persona",
    },
    {
      name: "faraz siddiqi",
      role: "co-founder & cto, bluejay (yc x25) · ex-microsoft azure, intel · uiuc",
    },
    {
      name: "zaid farekh",
      role: "managing partner, propeller ($30m vc) · ceo, sitech",
    },
    {
      name: "spacex intern",
      role: "university of michigan · engineering guest session",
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
    note: "highest track · ais-r",
    desc: "placed in the highest mathematics course offered at school, three grade levels above standard track.",
  },
  {
    id: "inquisitive-learner",
    title: "inquisitive learner award",
    note: "1 of 5 in high school · 2026",
    desc: "awarded to one of five students across the entire high school for independent inquiry and curiosity.",
  },
  {
    id: "science-award",
    title: "grade 10 science achievement award",
    note: "1 of 3 in grade · 2026",
    desc: "recognized for academic distinction in science as one of three recipients in the grade.",
  },
];

export const CERTIFICATIONS = [
  { org: "anthropic", name: "ai fluency: framework & foundations" },
  { org: "openai", name: "applied ai workflow foundations" },
  { org: "aws", name: "intro to generative ai" },
  { org: "kaggle", name: "intro to programming" },
  { org: "google", name: "introduction to ai" },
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
  { title: "parselands", href: "https://parselands.grok.me", poster: "/images/games/parselands.webp", video: "/videos/parselands.mp4" },
  { title: "flipside", href: "https://flipside-game.grok.me", poster: "/images/games/flipside.webp", video: "/videos/flipside.mp4" },
  { title: "saudi surfers", href: "https://saudisurfers.grok.me", poster: "/images/games/saudi-surfers.webp", video: "/videos/saudisurfers.mp4" },
  { title: "tesla tricks", href: "https://teslatricks.grok.me", poster: "/images/games/tesla-tricks.webp", video: "/videos/tesla.mp4" },
  { title: "five nights at altman's", href: "https://fnaa.grok.me", poster: "/images/games/five-nights-at-altmans.webp", video: "/videos/fnaa.mp4" },
  { title: "f1 but it's minecraft", href: "https://f1butitsminecraft.vercel.app", poster: "/images/games/f1-but-its-minecraft.webp", video: "/videos/f1butitsminecraft.mp4" },
  { title: "flappy jay", href: "https://flappyjay.grok.me", poster: "/images/games/flappy-j.webp", video: "/videos/flappyjay.mp4" },
  { title: "off course", href: "https://off-course.grok.me", poster: "/images/games/off-course.webp", video: "/videos/offcourse.mp4" },
];

export const SOCIAL_LINKS = [
  { label: "resume", href: "/resume", external: false, kind: "resume" as const },
  { label: "links", href: "/links", external: false, kind: "links" as const },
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
