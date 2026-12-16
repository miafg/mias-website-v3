import { ROUTES } from './routes';
import { HOME_SECTION_IDS } from './site';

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
  tagLabel: 'Personal site · kitchen lab',
  headline: "Hi, I'm Mia",
  introduction: '[One or two sentences on what you do and what people will find here.]',
  primaryAction: { label: 'Price a recipe', to: ROUTES.recipeCost },
  secondaryAction: { label: 'Get in touch', to: `${ROUTES.home}#${HOME_SECTION_IDS.contact}` },
} as const;

export const ABOUT_ME_RECIPE_CARD = {
  title: 'Recipe: Mia',
  cardNumber: 'No. 00',
  quickFacts: [
    { label: 'Serves', value: '[who you help]' },
    { label: 'Prep', value: '[years]' },
  ],
  ingredients: [
    "1 cup [a skill you're known for]",
    '2 tbsp [something you love doing]',
    'A pinch of [a fun fact]',
  ],
  method: "Combine with [what you're working on now].",
} as const;

export const WORK_SECTION_CONTENT = {
  heading: 'On the menu',
  subheading: 'Small tools and projects, made with care.',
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
  {
    kind: 'Project',
    title: 'More cooking soon',
    description: '[Space for your next project or tool]',
    tabTone: 'rice',
  },
];

export const ABOUT_CONTENT = {
  heading: 'About',
  biography: '[A short bio — background, skills, what you care about.]',
  resumeUrl: null as string | null,
} as const;

export const CONTACT_CONTENT = {
  heading: 'Say hi',
  emailAddress: null as string | null,
  emailPlaceholder: '[your@email.com]',
  profileLinks: [] as readonly { label: string; url: string }[],
  profileLinksPlaceholder: '[LinkedIn] · [GitHub]',
} as const;
