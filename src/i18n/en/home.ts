import type { Messages } from '../es';

export const home: Messages['home'] = {
  nav: {
    brand: 'DS/LAB — home',
    sections: 'Home sections',
    links: { laboratorios: 'Curriculum', metodo: 'Method' },
  },
  main: 'Curriculum and method',
  hero: {
    title: 'See the structure before you write the code.',
    body: 'Lists, stacks, trees and graphs that move step by step, with the theory next to every operation.',
    cta: 'Start the curriculum',
  },
  sections: {
    labs: {
      kicker: '01 / Curriculum',
      title: 'Topic map',
      lede: 'Seven topics in study order, from fundamentals to graphs. Each topic gathers its lessons and, when active, a free-form lab.',
    },
    method: {
      kicker: '02 / Method',
      title: 'How a topic is studied',
      lede: 'The same cycle in every lesson: read the idea, run it step by step and try it on your own.',
    },
  },
  selector: {
    group: 'Curriculum topics',
    modules: (n) => `${n} topics`,
    kicker: 'TOPIC',
    lessons: (n) => `${n} lessons`,
    features: 'GOALS',
    designNote: 'Topic in design: its lab is not implemented yet.',
    theoryNote: 'Theory topic: its lessons with a lab use another topic’s lab.',
    view: 'View topic',
    open: 'Open lab',
  },
  method: {
    steps: (n) => `${n} steps`,
    step: (i) => `Step ${i}`,
    items: [
      { title: 'Read', description: 'Each lesson explains the structure with text, code and tables, with the lab right beside it.' },
      { title: 'Run', description: 'The operation comes ready: you launch it and step through it on the structure.' },
      { title: 'Experiment', description: 'In the free lab you change variants, values and seeds, and check them against their representations.' },
    ],
  },
  footer: {
    brand: 'DSLAB · STRUCTURES LAB',
    summary: (topics, lessons, labs) => `${topics} TOPICS · ${lessons} LESSONS · ${labs} LABS`,
    newTab: (label) => `${label} (opens in a new tab)`,
    aboutKicker: '03 / About',
    aboutTitle: 'Made for learning',
    about:
      'A personal, free and open project for learning data structures by watching them move step by step. Made by a student, for students. No accounts, no ads, no tracking.',
    madeBy: (author) => `Made by ${author}`,
    contactKicker: 'Contact',
    contactLabel: 'Author contact',
    contact: { email: 'Email', github: 'GitHub', linkedin: 'LinkedIn', web: 'Web' },
  },
};
