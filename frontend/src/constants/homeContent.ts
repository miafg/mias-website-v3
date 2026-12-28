import { ROUTES } from './routes';
import { SITE_DOMAIN } from './site';

export type CardTone = 'orange' | 'salmon' | 'yolk' | 'sage' | 'rice';

export interface ProjectCardContent {
  kind: string;
  title: string;
  description: string;
  tabTone: CardTone;
  statusLabel?: string;
  link?: { label: string; to: string };
}

export const HERO_CONTENT = {
  headline: "Hi, I'm Mia",
  introduction:
    "Engineer by day, baker by night. I've spent 10 years building scalable products end to end. Here are some of my personal projects trying out AI-powered ideas. Come bake with me!",
  photo: {
    source: '/images/mia-mountain-terrace.jpg',
    description: 'Mia smiling on a wooden terrace with snowy mountain peaks behind her',
  },
} as const;

export const WORK_SECTION_CONTENT = {
  heading: 'On the menu',
} as const;

export const PROJECT_CARDS: readonly ProjectCardContent[] = [
  {
    kind: 'Tool',
    title: 'Recipe cost calculator',
    description:
      'Paste any recipe, pull current Kroger prices, and see your break-even price per item.',
    tabTone: 'orange',
    statusLabel: 'Live',
    link: { label: 'Open the calculator', to: ROUTES.recipeCost },
  },
  {
    kind: 'Tool',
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
