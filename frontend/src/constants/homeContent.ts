import { ROUTES } from './routes';
import { SITE_DOMAIN } from './site';

export type CardTone = 'orange' | 'salmon' | 'yolk' | 'sage' | 'rice';

export interface ProjectCardContent {
  title: string;
  description: string;
  tabTone: CardTone;
  link?: { label: string; to: string };
}

export const HERO_CONTENT = {
  headlineLines: ['Bonjour,', 'Je suis Mia'],
  introduction:
    "Engineer by day, baker by night. I've spent 10 years building scalable products end to end. Here are some of my personal projects trying out AI-powered ideas. Come bake with me!",
  photo: {
    source: '/images/mia-mountain-terrace.jpg',
    description: 'Mia smiling on a wooden terrace with snowy mountain peaks behind her',
  },
} as const;

export const WORK_SECTION_CONTENT = {
  accessibleLabel: 'Projects',
} as const;

export const PROJECT_CARDS: readonly ProjectCardContent[] = [
  {
    title: 'Recipe cost calculator',
    description:
      'Paste any recipe, pull current grocery prices, and see your break-even price per item.',
    tabTone: 'orange',
    link: { label: 'Open the calculator', to: ROUTES.recipeCost },
  },
  {
    title: 'Baking ingredient weights',
    description: 'How much a cup of flour, sugar or butter weighs, in grams and ounces.',
    tabTone: 'sage',
    link: { label: 'See the chart', to: ROUTES.ingredientWeights },
  },
];

export const CONTACT_CONTENT = {
  heading: 'Say hi 👋',
  revealEmailLabel: 'Get in touch',
  emailMailbox: 'hello',
  emailDomain: SITE_DOMAIN,
  profileLinks: [
    { label: 'LinkedIn', url: 'https://www.linkedin.com/in/mia-froehling-gallier/' },
    { label: 'GitHub', url: 'https://github.com/miafg' },
  ],
} as const;
