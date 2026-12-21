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

export interface DoorSkill {
  name: string
  /** One short, true line shown on the door page. */
  detail: string
}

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
  skills: readonly DoorSkill[]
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
  learningPracticeNote: string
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

export interface ProjectPreview {
  /** Real screenshot, a project banner, or a clearly labelled placeholder. */
  kind: 'screenshot' | 'banner' | 'placeholder'
  src?: string
  alt?: string
  /** Short label for the mockup bar or the placeholder tag. */
  label: string
  /** Extra line shown only on a placeholder. */
  note?: string
}

export interface ProjectProgress {
  built: readonly string[]
  planned: readonly string[]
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
  /** How the preview shows inside the browser mockup on a door page. */
  preview?: ProjectPreview
  /** Present only while the project is still being built. */
  inProgress?: ProjectProgress
}

/** A project shown on a door page. Featured projects map from `Project`; extra ones live here. */
export interface DoorProject {
  id: string
  title: string
  categoryLabel: string
  period: string
  accent: string
  summary: string
  outcome: string
  tags: readonly string[]
  links: readonly ProjectLink[]
  preview: ProjectPreview
  inProgress?: ProjectProgress
  /** True when a full case file exists at /projects/:id. */
  caseFile?: boolean
}

export interface Certification {
  id: string
  title: string
  issuer: string
  verifyUrl?: string
  /** Door ids where this certification is relevant. */
  doors: readonly string[]
  accent: string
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
  /** Projects that appear on door pages only (no home card or case file). */
  more: readonly DoorProject[]
}

export interface JourneyChapter {
  id: string
  /** Short label shown in the year indicator and as the chapter's big year. */
  year: string
  place: string
  kicker: string
  title: string
  body: string
  accent: string
  current?: boolean
}

export interface JourneyConfig {
  eyebrow: string
  titleLead: string
  titleAccent: string
  intro: string
  footNote: string
  /** Hint beside the year indicator in the travel scene. */
  scrollHint: string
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

export interface ClosingConfig {
  eyebrow: string
  titleLead: string
  titleAccent: string
  line: string
  emailLabel: string
}

export interface SiteFooterConfig {
  navLabel: string
  backToTop: string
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
  certifications: readonly Certification[]
  journey: JourneyConfig
  closing: ClosingConfig
  footer: SiteFooterConfig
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
    learningPracticeNote:
      'No progress bars here. These are the projects where the ideas above are already at work.',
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
          {
            name: 'SQL',
            detail: 'Joins, CTEs, subqueries and window functions on a normalised MySQL schema.',
          },
          {
            name: 'Exploratory data analysis',
            detail: 'Checking retention, churn risk, monthly revenue and seller concentration before drawing a conclusion.',
          },
          {
            name: 'Pandas',
            detail: 'Cleaning, reshaping and summarising data in Python notebooks.',
          },
          {
            name: 'NumPy',
            detail: 'Array maths and numerical work behind the Pandas analysis.',
          },
          {
            name: 'Data visualisation',
            detail: 'Power BI dashboards with DAX measures and KPI design for route and SLA analysis.',
          },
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
          {
            name: 'Machine learning',
            detail: 'Clustering research papers into topics with UMAP and HDBSCAN in Constellate.',
          },
          {
            name: 'Statistics and probability',
            detail: 'Trend scores that compare a topic\u2019s weekly share of all papers, not just a raw count.',
          },
          {
            name: 'NLP',
            detail: 'Turning paper titles and abstracts into 384-dimension embeddings with fastembed.',
          },
          {
            name: 'Semantic similarity',
            detail: 'Matching resumes to job descriptions with Sentence-BERT and cosine similarity.',
          },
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
          {
            name: 'Python',
            detail: 'Scripts and notebooks, plus the Python tracer in CodeLens that runs in the browser with Pyodide.',
          },
          {
            name: 'Data structures and algorithms',
            detail: 'A hand-written min-heap in PulseHeap, with every comparison and swap drawn as it happens.',
          },
          {
            name: 'DBMS',
            detail: 'A normalised MySQL schema for customers, orders, items, products, sellers and payments.',
          },
          {
            name: 'Computer networks',
            detail: 'The basics of how machines and services move data between each other.',
          },
          {
            name: 'Git and GitHub',
            detail: 'Every project lives in its own repo, and GitHub Actions runs the daily Constellate pipeline.',
          },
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
        skills: [
          {
            name: 'Cloud',
            detail: 'Free-tier hosting and services: GitHub Actions, Supabase, Vercel and Streamlit.',
          },
          {
            name: 'Docker',
            detail: 'Learning to package and run projects in containers.',
          },
          {
            name: 'ETL',
            detail: 'Extract, transform and load: the ingest, embed and store steps in the Constellate pipeline.',
          },
          {
            name: 'Data pipelines',
            detail: 'Scheduled jobs that fetch data, validate it and retry failures \u2014 practised in the daily arXiv ingest.',
          },
        ],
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
        preview: {
          kind: 'banner',
          src: '/projects/constellate.jpg',
          alt: 'Constellate banner: stars and constellation lines on a night-sky background above the line “Map the night sky of research”.',
          label: 'Project banner',
        },
        inProgress: {
          built: [
            'Daily arXiv ingest from four categories, de-duplicated by paper ID',
            '384-dimension embeddings in Postgres with pgvector; UMAP and HDBSCAN topics',
            'Next.js star map with topic panels, trend sparklines, search and filters',
          ],
          planned: [
            'Weekly LLM digest delivered on Telegram (stage 6)',
            'Final polish and end-to-end deploy check (stage 7)',
          ],
        },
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
        preview: {
          kind: 'screenshot',
          src: '/projects/codelens.jpg',
          alt: 'CodeLens home page: a Python editor beside a values panel, with the heading “Watch your code come alive”.',
          label: 'Screenshot of the live app',
        },
        inProgress: {
          built: [
            'Python runs in the browser through Pyodide in a Web Worker',
            'Every run replays values, comparisons, calls and returns in plain English',
            'Focus and Studio views with step-by-step controls',
          ],
          planned: [
            'Examples gallery, reference arrows and a recursion tree view',
            'Shareable links, listed as next steps on the roadmap',
          ],
        },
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
        preview: {
          kind: 'banner',
          src: '/projects/olist.svg',
          alt: 'Illustration of a SQL query beside a bar that shows the top 10% of customers bringing in about 40% of delivered-order revenue.',
          label: 'Project banner',
        },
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
        preview: {
          kind: 'screenshot',
          src: '/projects/pulseheap.jpg',
          alt: 'PulseHeap app with ten demo patients: a waiting list, vitals summary and an animated binary heap tree.',
          label: 'Screenshot of the live app',
        },
      },
    ],
    more: [
      {
        id: 'last-mile-route-deviation-analytics',
        title: 'Last-Mile Route Deviation Analytics',
        categoryLabel: 'Data analytics',
        period: 'Jan 2026',
        accent: '#356B8A',
        summary:
          'A multi-page Power BI dashboard that compares planned and actual last-mile delivery routes to find efficiency loss and operational risk.',
        outcome:
          'Defined distance deviation, SLA violation rate, efficiency buckets and driver-level performance KPIs with DAX measures, flagging high-risk routes and drivers for targeted improvement.',
        tags: ['Power BI', 'DAX', 'KPI design', 'Jupyter Notebook'],
        links: [
          {
            label: 'Source on GitHub',
            url: 'https://github.com/Abhi-109/last-mile-route-deviation-analytics',
            kind: 'code',
          },
        ],
        preview: {
          kind: 'placeholder',
          label: 'Dashboard screenshot pending',
          note: 'No screenshot yet. The Power BI report file (dashboard.pbix) ships in the GitHub repo.',
        },
      },
      {
        id: 'resume-job-matcher',
        title: 'Resume & Job Matcher',
        categoryLabel: 'AI & ML',
        period: 'Jul 2025',
        accent: '#8B9E87',
        summary:
          'A Streamlit app that reads a resume in PDF or DOCX and ranks the most relevant job descriptions with Sentence-BERT semantic similarity.',
        outcome:
          'Extracts text and keywords with PyMuPDF and python-docx, embeds resumes and job posts with sentence-transformers, and shows the top 5 matches with cosine similarity scores.',
        tags: ['Streamlit', 'Sentence-BERT', 'sentence-transformers', 'Pandas', 'scikit-learn', 'PyMuPDF'],
        links: [
          {
            label: 'Open live app',
            url: 'https://resumejobmatcher-byabhi-109.streamlit.app/',
            kind: 'live',
          },
          {
            label: 'Source on GitHub',
            url: 'https://github.com/Abhi-109/Resume_Job_matcher',
            kind: 'code',
          },
        ],
        preview: {
          kind: 'placeholder',
          label: 'App screenshot pending',
          note: 'No screenshot yet. The live app is on Streamlit Community Cloud and sleeps when idle.',
        },
      },
    ],
  },
  certifications: [
    {
      id: 'ibm-sql-for-data-science',
      title: 'SQL: A Practical Introduction for Querying Databases',
      issuer: 'IBM · Coursera',
      verifyUrl: 'https://coursera.org/verify/PX9UTMKFD65V',
      doors: ['data-analysis'],
      accent: '#356B8A',
    },
    {
      id: 'ibm-data-visualization-with-python',
      title: 'Data Visualization with Python: Hands-On Projects',
      issuer: 'IBM · Coursera',
      verifyUrl: 'https://coursera.org/verify/0X3FNJUQVY61',
      doors: ['data-analysis'],
      accent: '#8B9E87',
    },
    {
      id: 'tcs-ion-data-mining-analytics',
      title: 'Practical Approach to Data Mining & Analytics',
      issuer: 'TCS iON',
      doors: ['data-analysis', 'machine-learning-ai'],
      accent: '#B36C35',
    },
  ],
  journey: {
    eyebrow: 'My story / Time travel',
    titleLead: 'A short ride',
    titleAccent: 'through time.',
    intro:
      'Four stops from Hosanagara to what comes next. Scroll to move forward in time, or pick a year to jump there.',
    footNote: 'Prefer the one-page version?',
    scrollHint: 'Scroll to travel',
    chapters: [
      {
        id: 'hometown',
        year: 'Growing up',
        place: 'Hosanagara, Shivamogga',
        kicker: 'Hometown',
        title: 'Where it started',
        body: 'Grew up in Hosanagara, in the Shivamogga district of Karnataka — the place I call home.',
        accent: '#4fa8a0',
      },
      {
        id: 'bca',
        year: '2023–2026',
        place: 'Mangalore, India',
        kicker: 'BCA',
        title: 'Data Science and Big Data Analytics',
        body: 'Studied at Yenepoya Institute of Arts, Science, Commerce & Management. Completed the BCA with a 9.45 / 10 CGPA.',
        accent: '#c98a4b',
      },
      {
        id: 'mca',
        year: '2026 onwards',
        place: 'Bangalore, India',
        kicker: 'MCA',
        title: 'AI and Data Science',
        body: 'Studying for my MCA at Presidency University, with a focus on AI and Data Science.',
        accent: '#4fa8a0',
      },
      {
        id: 'next',
        year: 'Next',
        place: 'Internships & entry-level roles',
        kicker: 'Next stop',
        title: 'A data analyst / data scientist role',
        body: 'Looking for a data internship or entry-level role where I can keep learning and contributing.',
        accent: '#c98a4b',
        current: true,
      },
    ],
  },
  closing: {
    eyebrow: 'Contact / Next step',
    titleLead: 'Good data starts',
    titleAccent: 'with a hello.',
    line: 'I am looking for data analyst and data science opportunities where I can keep learning and contributing.',
    emailLabel: 'Email',
  },
  footer: {
    navLabel: 'Footer',
    backToTop: 'Back to top',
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
