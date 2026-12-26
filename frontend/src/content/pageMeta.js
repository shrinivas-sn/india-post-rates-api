import { GUIDES } from './guidesData.js';
import { DESCRIPTION, SITE_NAME } from './site.js';

const PAGES = {
  '/': {
    title: `${SITE_NAME}: Parcel and Speed Post Charges as JSON`,
    description: DESCRIPTION,
  },
  '/docs': {
    title: `API Docs | ${SITE_NAME}`,
    description: 'Endpoints, parameters, distance classes, error codes and curl examples for India Post and Speed Post rates.',
  },
  '/playground': {
    title: `Postage Calculator and Playground | ${SITE_NAME}`,
    description: 'Work out an India Post or Speed Post charge by weight and distance or PIN codes, and see the JSON the API returns.',
  },
  '/guides': {
    title: `Guides | ${SITE_NAME}`,
    description: 'Speed Post charges by weight, pricing from PIN code to PIN code, and how parcel services differ.',
  },
  '/status': {
    title: `Sources and Coverage | ${SITE_NAME}`,
    description: 'The Gazette notifications behind each rate table, their dates, and what this API does not provide.',
  },
  '/about': {
    title: `About & Contact | ${SITE_NAME}`,
    description: 'Why India Post Rates API exists, where the rates come from, who built it, and how to report a problem.',
  },
  '/404': {
    title: `Page Not Found | ${SITE_NAME}`,
    description: 'The requested page does not exist on India Post Rates API.',
  },
};

export function metaForPath(route) {
  if (PAGES[route]) return PAGES[route];
  if (route.startsWith('/guides/')) {
    const id = route.slice('/guides/'.length);
    const guide = GUIDES.find((g) => g.id === id);
    if (guide) return { title: guide.pageTitle, description: guide.summary, guide };
  }
  return PAGES['/404'];
}
