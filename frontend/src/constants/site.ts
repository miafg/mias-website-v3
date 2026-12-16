import { ROUTES } from './routes';

export const SITE_NAME = 'mia';
export const SITE_DOMAIN = 'miafroehlinggallier.com';

export const HOME_SECTION_IDS = {
  work: 'work',
  about: 'about',
  contact: 'contact',
} as const;

export const HEADER_SECTION_LINKS = [
  { label: 'Work', to: `${ROUTES.home}#${HOME_SECTION_IDS.work}` },
  { label: 'About', to: `${ROUTES.home}#${HOME_SECTION_IDS.about}` },
  { label: 'Contact', to: `${ROUTES.home}#${HOME_SECTION_IDS.contact}` },
] as const;

export const HEADER_CALL_TO_ACTION = {
  label: 'Recipe calculator',
  to: ROUTES.recipeCost,
} as const;

export const FOOTER_STRIPE_TONES = ['accent', 'orange', 'salmon', 'yolk', 'sage', 'rice'] as const;
