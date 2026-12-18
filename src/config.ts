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
  color: string
  /** Which side of the row the door sits on. Its text panel opens on the opposite side. */
  side: DoorSide
  learning?: boolean
  skills: readonly string[]
}

export interface ExpertiseConfig {
  eyebrow: string
  titleLead: string
  titleAccent: string
  intro: string
  hint: string
  hintCompact: string
  hintClose: string
  learningNote: string
  indexTitle: string
  indexNote: string
  doors: readonly ExpertiseDoor[]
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
  pullCord: {
    clickSound: boolean
    storageKey: string
  }
  expertise: ExpertiseConfig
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
    { id: 'expertise', label: 'Expertise' },
    { id: 'projects', label: 'Projects' },
    { id: 'journey', label: 'Journey' },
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
  pullCord: {
    clickSound: true,
    storageKey: 'as-room-theme',
  },
  expertise: {
    eyebrow: 'Expertise / Four doors',
    titleLead: 'Magic happens',
    titleAccent: 'behind the doors.',
    intro:
      'Four doors, one for each direction I’m building toward. Hover, select, and look inside.',
    hint: 'Hover to inspect · Select a door to open',
    hintCompact: 'Swipe to browse · Tap to open',
    hintClose: 'Esc or Close to step back',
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
      },
      {
        id: 'currently-learning',
        title: 'Currently Learning',
        plate: 'CURRENTLY LEARNING',
        color: '#B36C35',
        side: 'right',
        learning: true,
        skills: ['Cloud', 'Docker', 'ETL and data pipelines'],
      },
    ],
  },
}

export const socialLinks: readonly SocialLink[] = [
  { label: 'GitHub', url: portfolio.socials.github },
  { label: 'LinkedIn', url: portfolio.socials.linkedin },
].filter((link) => link.url.length > 0)
