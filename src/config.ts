/**
 * Single source of truth for all personal portfolio content.
 * Replace the empty asset paths with real files before launch:
 *   portrait.src -> '/portrait.png' (cutout photo, transparent PNG/WebP)
 *   resume.url   -> '/resume.pdf'
 */
export interface NavigationItem {
  id: string
  label: string
}

export interface SocialLink {
  label: string
  url: string
}

export type DoorSide = 'left' | 'right'

export interface ExpertiseDoor {
  id: string
  title: string
  /** Short uppercase text engraved on the brass nameplate. */
  plate: string
  /** Short label used for the door in the main navigation. Defaults to the title. */
  navLabel?: string
  color: string
  /** Which side of the row the door sits on. Its text panel opens on the opposite side. */
  side: DoorSide
  learning?: boolean
  skills: readonly string[]
  /** One or two plain sentences for the top of the door's own page. */
  summary: string
}

export interface ExpertiseConfig {
  eyebrow: string
  titleLead: string
  titleAccent: string
  intro: string
  hint: string
  hintCompact: string
  hintClose: string
  cardHint: string
  cardOpenLabel: string
  learningNote: string
  indexTitle: string
  indexNote: string
  doors: readonly ExpertiseDoor[]
}

export type ProjectCategory = 'data' | 'ai' | 'software'

export interface ProjectLink {
  label: string
  url: string
  kind: 'live' | 'code'
}

export interface Project {
  id: string
  title: string
  category: ProjectCategory
  categoryLabel: string
  period: string
  accent: string
  cover: string
  coverAlt: string
  tagline: string
  summary: string
  problem: string
  approach: readonly string[]
  outcome: string
  stack: readonly string[]
  links: readonly ProjectLink[]
}

export interface ProjectFilter {
  id: 'all' | ProjectCategory
  label: string
}

export interface ProjectsConfig {
  eyebrow: string
  titleLead: string
  titleAccent: string
  intro: string
  moreLabel: string
  filters: readonly ProjectFilter[]
  items: readonly Project[]
}

export interface JourneyChapter {
  id: string
  year: string
  kicker: string
  title: string
  body: string
  tags?: readonly string[]
  accent: string
  current?: boolean
}

export interface JourneyConfig {
  eyebrow: string
  titleLead: string
  titleAccent: string
  intro: string
  footNote: string
  chapters: readonly JourneyChapter[]
}

export interface EducationEntry {
  id: string
  period: string
  qualification: string
  place: string
  detail: string
  accent: string
}

export interface AboutConfig {
  eyebrow: string
  titleLead: string
  titleAccent: string
  teaserTitleLead: string
  teaserTitleAccent: string
  teaserCta: string
  educationEyebrow: string
  educationTitleLead: string
  educationTitleAccent: string
  education: readonly EducationEntry[]
  contactEyebrow: string
  contactTitleLead: string
  contactTitleAccent: string
  contactIntro: string
}

export interface PortfolioConfig {
  name: string
  shortName: string
  initials: string
  time: {
    city: string
    cityCode: string
    zoneLabel: string
    timeZone: string
  }
  navigation: readonly NavigationItem[]
  hero: {
    availability: string
    greeting: {
      lead: string
      name: string
    }
    connector: string
    roles: readonly string[]
    intro: string
    primaryCta: {
      label: string
      target: string
    }
    resume: {
      label: string
      url: string
    }
  }
  portrait: {
    src: string
    alt: string
    placeholderFile: string
  }
  facts: readonly string[]
  socials: {
    github: string
    linkedin: string
  }
  email: string
  pullCord: {
    clickSound: boolean
    storageKey: string
  }
  expertise: ExpertiseConfig
  projects: ProjectsConfig
  journey: JourneyConfig
  about: AboutConfig
}

export const portfolio: PortfolioConfig = {
  name: 'Abhishek S',
  shortName: 'Abhishek',
  initials: 'AS',
  time: {
    city: 'Bengaluru',
    cityCode: 'BLR',
    zoneLabel: 'IST',
    timeZone: 'Asia/Kolkata',
  },
  navigation: [
    { id: 'home', label: 'Home' },
    { id: 'about', label: 'About' },
    { id: 'doors', label: 'Doors' },
    { id: 'projects', label: 'Projects' },
    { id: 'story', label: 'My story' },
    { id: 'contact', label: 'Contact' },
  ],
  hero: {
    availability: 'Open to data internships & entry-level roles',
    greeting: {
      lead: 'Hi, I’m',
      name: 'Abhishek',
    },
    connector: 'I am a',
    roles: [
      'Data Analyst in the making',
      'Aspiring Data Scientist',
      'AI & Data Science Student',
      'Python Developer',
      'Problem Solver',
    ],
    intro:
      'MCA student in Bangalore, specialising in AI and Data Science. I build projects that turn data and algorithms into things people can use.',
    primaryCta: {
      label: 'Explore My Work',
      target: 'projects',
    },
    resume: {
      label: 'Download Resume',
      url: '/resume.pdf',
    },
  },
  portrait: {
    src: '/portrait.png',
    alt: 'Portrait of Abhishek S',
    placeholderFile: 'public/portrait.png',
  },
  facts: [
    'MCA · AI & Data Science',
    'Bangalore, India',
    'Python · SQL · Machine Learning',
  ],
  socials: {
    github: 'https://github.com/Abhi-109',
    linkedin: 'https://www.linkedin.com/in/abhishek-s-5b16b02b2',
  },
  email: 'abhimalnad9@gmail.com',
  pullCord: {
    clickSound: true,
    storageKey: 'as-room-theme',
  },
  expertise: {
    eyebrow: 'Expertise / Four doors',
    titleLead: 'Magic happens',
    titleAccent: 'behind the doors.',
    intro:
      'Four doors, one for each direction I’m building toward. Hover to preview a door, then open it to see the skills and projects behind it.',
    hint: 'Hover a door to preview · Click to open its page',
    hintCompact: 'Swipe to browse · Tap a door to preview',
    hintClose: 'Esc closes the preview',
    cardHint: 'Click to see related projects',
    cardOpenLabel: 'Open page',
    learningNote: 'Currently learning — skills I’m building now, not claimed expertise.',
    indexTitle: 'The doors, in plain text',
    indexNote: 'Every skill behind each door — no 3D required.',
    doors: [
      {
        id: 'data-analysis',
        title: 'Data Analysis',
        plate: 'DATA ANALYSIS',
        color: '#356B8A',
        side: 'left',
        skills: [
          'SQL',
          'Exploratory data analysis',
          'Pandas',
          'NumPy',
          'Data visualisation',
        ],
        summary:
          'SQL, exploratory data analysis, Pandas, NumPy and data visualisation — the tools I use to query, check and read a dataset until it gives a clear answer.',
      },
      {
        id: 'machine-learning-ai',
        title: 'Machine Learning & AI',
        plate: 'MACHINE LEARNING & AI',
        color: '#8B9E87',
        side: 'left',
        skills: [
          'Machine learning',
          'Statistics and probability',
          'NLP',
          'Semantic similarity',
        ],
        summary:
          'Machine learning, statistics and probability, NLP and semantic similarity — the ideas behind my work with text, embeddings and prediction.',
      },
      {
        id: 'programming-cs',
        title: 'Programming & CS',
        plate: 'PROGRAMMING & CS',
        color: '#746778',
        side: 'right',
        skills: [
          'Python',
          'Data structures and algorithms',
          'DBMS',
          'Computer networks',
          'Git and GitHub',
        ],
        summary:
          'Python, data structures and algorithms, DBMS, computer networks, and Git and GitHub — the foundations I use to build and ship working software.',
      },
      {
        id: 'currently-learning',
        title: 'Currently Learning',
        navLabel: 'Learning',
        plate: 'CURRENTLY LEARNING',
        color: '#B36C35',
        side: 'right',
        learning: true,
        skills: ['Cloud', 'Docker', 'ETL', 'Data pipelines'],
        summary: 'What I am learning right now: cloud, Docker, ETL and data pipelines.',
      },
    ],
  },
  projects: {
    eyebrow: 'Projects / Selected work',
    titleLead: 'Work that turns data',
    titleAccent: 'into something useful.',
    intro:
      'Four projects from 2026, each built around a real question. Open a case file to see the problem, the build and what came out.',
    moreLabel: 'More experiments on GitHub',
    filters: [
      { id: 'all', label: 'All work' },
      { id: 'data', label: 'Data analytics' },
      { id: 'ai', label: 'AI & ML' },
      { id: 'software', label: 'Software' },
    ],
    items: [
      {
        id: 'constellate',
        title: 'Constellate',
        category: 'ai',
        categoryLabel: 'AI & ML',
        period: 'Dec 2026',
        accent: '#8B9E87',
        cover: '/projects/constellate.jpg',
        coverAlt:
          'Constellate banner: stars and constellation lines on a night-sky background above the line “Map the night sky of research”.',
        tagline: 'A night-sky map of new AI research.',
        summary:
          'A daily pipeline reads new arXiv papers, turns them into embeddings and clusters them into topics — then draws the field as a star map you can explore.',
        problem:
          'Hundreds of machine-learning papers appear every day. Keyword search shows what matches your query, not which topics are heating up.',
        approach: [
          'Daily ingest pulls new papers from four arXiv categories, with rate limiting, retry-aware backoff and de-duplication by paper ID.',
          'Each paper becomes a 384-dimension vector with fastembed and is stored in Postgres with pgvector.',
          'UMAP and HDBSCAN group the vectors into topics. Each topic is scored by its weekly share of all papers, so “rising” means growing faster than arXiv itself.',
          'A Next.js star map adds topic panels, trend sparklines, ranked search and date or category filters. A weekly LLM digest goes out on Telegram.',
        ],
        outcome:
          'A daily pipeline and a Next.js star map with topic panels, trend sparklines, ranked search and filters — designed to run entirely on free tiers: GitHub Actions, Supabase, Vercel and a Gemini or Groq API.',
        stack: [
          'Python',
          'fastembed',
          'UMAP',
          'HDBSCAN',
          'Postgres + pgvector',
          'Next.js',
          'GitHub Actions',
        ],
        links: [
          {
            label: 'Source on GitHub',
            url: 'https://github.com/Abhi-109/constellate',
            kind: 'code',
          },
        ],
      },
      {
        id: 'codelens',
        title: 'CodeLens',
        category: 'software',
        categoryLabel: 'Software',
        period: 'Oct – Dec 2026',
        accent: '#746778',
        cover: '/projects/codelens.jpg',
        coverAlt:
          'CodeLens home page: a Python editor beside a values panel, with the heading “Watch your code come alive”.',
        tagline: 'Watch Python run, one step at a time.',
        summary:
          'A free, in-browser Python visualiser and tutor that replays every value, comparison, swap, call and return in plain English.',
        problem:
          'Beginners see code go in and answers come out. The steps in between stay invisible, and most visualisers speak in developer jargon.',
        approach: [
          'Python runs locally in the browser through Pyodide in a Web Worker. There is no account and no server.',
          'Every run is recorded as a trace. The screen replays values, lists, call stack and code path from that same record.',
          'Each step gets a plain-English sentence from the trace itself — not from AI — so the words cannot contradict the code.',
          'Focus view shows one editor and one stage. Studio view adds every canvas and the inspector.',
        ],
        outcome:
          'A live web app covered by 136 Python tests and 1,043 JavaScript tests. Every view agrees because every view reads the same recorded step.',
        stack: [
          'React 19',
          'Vite 8',
          'Pyodide',
          'Web Workers',
          'SVG',
          'Web Animations API',
        ],
        links: [
          { label: 'Open live app', url: 'https://codelens-mocha.vercel.app', kind: 'live' },
          { label: 'Source on GitHub', url: 'https://github.com/Abhi-109/codelens', kind: 'code' },
        ],
      },
      {
        id: 'olist-sql-analytics',
        title: 'Olist E-Commerce SQL Analytics',
        category: 'data',
        categoryLabel: 'Data analytics',
        period: 'Jan 2026',
        accent: '#356B8A',
        cover: '/projects/olist.svg',
        coverAlt:
          'Illustration of a SQL query beside a bar that shows the top 10% of customers bringing in about 40% of delivered-order revenue.',
        tagline: 'Finding where the revenue really comes from.',
        summary:
          'End-to-end SQL analysis of 100k+ marketplace orders — from schema design and data validation to customer and revenue insights.',
        problem:
          'A marketplace needs to know whether revenue depends on a small group of customers, products and sellers, and whether its data can be trusted.',
        approach: [
          'Designed a normalised MySQL schema for customers, orders, order items, products, sellers and payments, with keys and indexes.',
          'Validated 100k+ orders with orphan checks, null checks and timestamp consistency checks across tables.',
          'Wrote nine analytical queries using CTEs, subqueries and window functions.',
          'Measured customer retention, inactivity and churn risk, monthly revenue trends, seller concentration and installment payments.',
        ],
        outcome:
          'The top 10% of customers bring in about 40% of delivered-order revenue. That is a clear revenue-concentration risk, and a starting point for retention work.',
        stack: ['MySQL 8.4', 'SQL — CTEs, window functions', 'MySQL Workbench', 'Git'],
        links: [
          {
            label: 'Source on GitHub',
            url: 'https://github.com/Abhi-109/olist-sql-analytics',
            kind: 'code',
          },
        ],
      },
      {
        id: 'pulseheap',
        title: 'PulseHeap',
        category: 'software',
        categoryLabel: 'Software',
        period: 'Nov 2026',
        accent: '#B36C35',
        cover: '/projects/pulseheap.jpg',
        coverAlt:
          'PulseHeap app with ten demo patients: a waiting list, vitals summary and an animated binary heap tree.',
        tagline: 'An emergency queue you can see working.',
        summary:
          'A data-structures college project that keeps emergency-room patients in a hand-written min-heap and draws every comparison and swap as it happens.',
        problem:
          'An emergency room must treat the most urgent patient first. The queue logic is easy to describe, but harder to see while it reorders itself.',
        approach: [
          'Wrote a MinHeap class with no DOM code: insert, extract and tie-breaks.',
          'Built a drawing layer that turns the heap array into an animated SVG binary tree.',
          'Added step replay so each comparison and swap is visible as it happens.',
          'Kept the page free of libraries so it runs offline from a local file.',
        ],
        outcome:
          'A single-page demo with 22 heap assertions, a terminal dry run and a written SRS. There is no build step, server or library.',
        stack: ['JavaScript', 'HTML', 'CSS', 'SVG', 'Node.js'],
        links: [
          { label: 'Open live app', url: 'https://abhi-109.github.io/Pulse-Heap/', kind: 'live' },
          { label: 'Source on GitHub', url: 'https://github.com/Abhi-109/Pulse-Heap', kind: 'code' },
        ],
      },
    ],
  },
  journey: {
    eyebrow: 'Journey / The road so far',
    titleLead: 'Still early.',
    titleAccent: 'Still building.',
    intro:
      'From a BCA classroom in Mangalore to an MCA in Bangalore — a short record of how I got here, and what I am learning now.',
    footNote: 'Prefer the one-page version?',
    chapters: [
      {
        id: '2023',
        year: '2023',
        kicker: 'Foundation',
        title: 'The starting line',
        body: 'Began the BCA in Data Science and Big Data Analytics at Yenepoya Institute of Arts, Science, Commerce & Management in Mangalore.',
        tags: ['BCA', 'Data Science', 'Mangalore'],
        accent: '#356B8A',
      },
      {
        id: '2024',
        year: '2024',
        kicker: 'Practice',
        title: 'Notebooks first',
        body: 'Moved from class exercises to self-built notebooks, exploring code and small data sets in Python and Jupyter.',
        tags: ['Python', 'Jupyter'],
        accent: '#8B9E87',
      },
      {
        id: '2025',
        year: '2025',
        kicker: 'Range',
        title: 'From analysis to applications',
        body: 'Built a retail sales forecasting notebook, a resume-to-job matching experiment and a job portal front end. Each idea became a project with a user in mind.',
        tags: ['Forecasting', 'NLP', 'Front end'],
        accent: '#746778',
      },
      {
        id: '2026',
        year: '2026',
        kicker: 'Proof',
        title: 'Turning the degree into proof',
        body: 'Completed the BCA with a 9.45 / 10 CGPA. Wrote end-to-end SQL analytics on 100k+ orders, built supply-chain analyses, and shipped Constellate, CodeLens and PulseHeap.',
        tags: ['SQL', 'Power BI', 'AI', 'Shipping'],
        accent: '#B36C35',
      },
      {
        id: 'now',
        year: 'Now',
        kicker: 'Next',
        title: 'MCA · AI & Data Science',
        body: 'Studying for my MCA in Bangalore, with a focus on AI and Data Science. Looking for a data internship or entry-level role where I can keep learning and contributing.',
        tags: ['Bangalore', 'Open to work', 'Cloud', 'Docker', 'ETL'],
        accent: '#D49B61',
        current: true,
      },
    ],
  },
  about: {
    eyebrow: 'About / Beyond the doors',
    titleLead: 'The person',
    titleAccent: 'behind the doors.',
    teaserTitleLead: 'Curious about data.',
    teaserTitleAccent: 'Building in the open.',
    teaserCta: 'More about me',
    educationEyebrow: 'Education / Where I study',
    educationTitleLead: 'Where I study,',
    educationTitleAccent: 'and what I finished.',
    education: [
      {
        id: 'mca',
        period: 'Now',
        qualification: 'MCA · AI & Data Science',
        place: 'Bangalore, India',
        detail:
          'Studying for my MCA with a focus on AI and Data Science. Looking for a data internship or entry-level role where I can keep learning and contributing.',
        accent: '#D49B61',
      },
      {
        id: 'bca',
        period: '2023 – 2026',
        qualification: 'BCA · Data Science and Big Data Analytics',
        place: 'Yenepoya Institute of Arts, Science, Commerce & Management, Mangalore',
        detail: 'Completed in 2026 with a 9.45 / 10 CGPA.',
        accent: '#356B8A',
      },
    ],
    contactEyebrow: 'Contact / Say hello',
    contactTitleLead: 'Have a role, a project',
    contactTitleAccent: 'or a question?',
    contactIntro:
      'Email is the best way to reach me. I am open to data internships and entry-level roles.',
  },
}

export const socialLinks: readonly SocialLink[] = [
  { label: 'GitHub', url: portfolio.socials.github },
  { label: 'LinkedIn', url: portfolio.socials.linkedin },
].filter((link) => link.url.length > 0)
