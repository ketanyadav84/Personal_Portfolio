// Single source of truth for page URLs and per-page SEO metadata.
// Used by the app (client-side navigation + head updates) and by
// scripts/prerender.mjs (static HTML for search engines and link previews).
import { BLOG_POSTS } from './data/blogData';
import { AI_PROJECTS } from './data/aiProjectsData';
import { PERSONAL_INFO } from './data/resumeData';

export const SITE_URL = 'https://www.ketan-yadav.com';
export const SITE_NAME = 'Ketan Yadav';
export const OG_IMAGE = `${SITE_URL}/og-image.jpg`;

export type TabId =
  | 'about'
  | 'capabilities'
  | 'experience'
  | 'simulator'
  | 'portfolio'
  | 'blog'
  | 'ai-hobby'
  | 'contact'
  | 'tools'
  | 'tool-elasticity'
  | 'tool-promo';

/** Tabs that belong to the "Free Tools" area (for nav highlighting). */
export const TOOL_TABS: TabId[] = ['tools', 'simulator', 'tool-elasticity', 'tool-promo'];

export const TAB_PATHS: Record<TabId, string> = {
  about: '/',
  capabilities: '/capabilities',
  experience: '/experience',
  simulator: '/rgm-simulator',
  portfolio: '/portfolio',
  blog: '/blog',
  'ai-hobby': '/ai-hobby',
  contact: '/contact',
  tools: '/tools',
  'tool-elasticity': '/tools/price-elasticity-calculator',
  'tool-promo': '/tools/promotion-roi-calculator',
};

export interface Route {
  tab: TabId;
  postSlug: string | null;
  /** Selected project tab on the AI Hobby page. */
  projectSlug?: string;
}

export function pathForTab(tab: string): string {
  return TAB_PATHS[tab as TabId] ?? '/';
}

export function pathForPost(slug: string): string {
  return `/blog/${slug}`;
}

export function pathForProject(slug: string): string {
  return `/ai-hobby/${slug}`;
}

export function parsePath(pathname: string): Route {
  const clean = (pathname.replace(/\/+$/, '').replace(/\.html$/, '') || '/').toLowerCase();
  const postMatch = clean.match(/^\/blog\/([a-z0-9-]+)$/);
  if (postMatch && BLOG_POSTS.some((p) => p.slug === postMatch[1])) {
    return { tab: 'blog', postSlug: postMatch[1] };
  }
  const project = AI_PROJECTS.find((p) => pathForProject(p.slug) === clean);
  if (project) return { tab: 'ai-hobby', postSlug: null, projectSlug: project.slug };
  const tab = (Object.keys(TAB_PATHS) as TabId[]).find((t) => TAB_PATHS[t] === clean);
  return { tab: tab ?? 'about', postSlug: null };
}

export function pathForRoute(route: Route): string {
  if (route.projectSlug) return pathForProject(route.projectSlug);
  return route.postSlug ? pathForPost(route.postSlug) : pathForTab(route.tab);
}

export interface PageMeta {
  path: string;
  title: string;
  description: string;
  type: 'website' | 'article' | 'profile';
  jsonLd: object[];
  article?: { published: string; section: string; tags: string[] };
}

const PERSON_SCHEMA = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  '@id': `${SITE_URL}/#person`,
  name: PERSONAL_INFO.name,
  url: SITE_URL,
  image: OG_IMAGE,
  jobTitle: 'Revenue Growth Management Leader',
  description:
    'Revenue Growth Management leader with 13+ years in pricing, promotion and price-pack analytics across global CPG, FMCG and QSR businesses.',
  address: { '@type': 'PostalAddress', addressLocality: 'Bengaluru', addressCountry: 'IN' },
  alumniOf: [
    { '@type': 'EducationalOrganization', name: 'Indian School of Business (ISB)' },
    { '@type': 'EducationalOrganization', name: 'ICFAI University' },
  ],
  sameAs: [PERSONAL_INFO.linkedIn],
  knowsAbout: [
    'Revenue Growth Management',
    'Price Elasticity Modeling',
    'Price Pack Architecture',
    'Trade Promotion Optimization',
    'Promotion ROI',
    'FMCG Commercial Strategy',
  ],
};

const WEBSITE_SCHEMA = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  '@id': `${SITE_URL}/#website`,
  url: SITE_URL,
  name: 'Ketan Yadav: Revenue Growth Management & Pricing Analytics',
  publisher: { '@id': `${SITE_URL}/#person` },
};

function breadcrumb(items: { name: string; path: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((it, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: it.name,
      item: `${SITE_URL}${it.path === '/' ? '' : it.path}`,
    })),
  };
}

const TAB_META: Record<TabId, { title: string; description: string; crumb: string }> = {
  about: {
    title: 'Ketan Yadav | Revenue Growth Management & Pricing Analytics Leader',
    description:
      'Ketan Yadav is a Revenue Growth Management leader with 13+ years in pricing, promotion and price-pack analytics for global CPG, FMCG and QSR brands.',
    crumb: 'Home',
  },
  capabilities: {
    title: 'RGM Capabilities: Pricing, Promotions & Price Pack Architecture | Ketan Yadav',
    description:
      'Core Revenue Growth Management capabilities: price elasticity modelling, promotion ROI, price pack architecture, mix management and commercial analytics delivery.',
    crumb: 'Capabilities',
  },
  experience: {
    title: 'Experience: RGM & Commercial Analytics at NielsenIQ, AB InBev, PepsiCo | Ketan Yadav',
    description:
      'Career history of Ketan Yadav across NielsenIQ, Tiger Analytics, AB InBev and PepsiCo, leading pricing, promotion and revenue management programmes.',
    crumb: 'Experience',
  },
  simulator: {
    title: 'Free RGM Price Elasticity Simulator | Ketan Yadav',
    description:
      'Free interactive Revenue Growth Management simulator: test price changes, elasticity and promotion scenarios and see the impact on volume, revenue and profit.',
    crumb: 'RGM Simulator',
  },
  portfolio: {
    title: 'RGM Case Studies & Portfolio | Ketan Yadav',
    description:
      'Selected Revenue Growth Management case studies: pricing, promotion optimisation and revenue management products delivered for global CPG brands.',
    crumb: 'Portfolio',
  },
  blog: {
    title: 'RGM & Pricing Analytics Blog: Elasticity, PPA, Trade Spend | Ketan Yadav',
    description:
      'Practical articles on Revenue Growth Management: price pack architecture, price elasticity, promotion ROI, trade spend and commercial analytics.',
    crumb: 'Blog',
  },
  'ai-hobby': {
    title: 'AI Hobby: AI Apps I Build for Fun | Ketan Yadav',
    description:
      'Personal AI projects by Ketan Yadav. Try working AI apps in your browser, each on its own tab.',
    crumb: 'AI Hobby',
  },
  tools: {
    title: 'Free Revenue Growth Management Calculators & Tools | Ketan Yadav',
    description:
      'Free RGM calculators for CPG and FMCG teams: price elasticity of demand, promotion ROI and a pricing simulator. No sign-up needed.',
    crumb: 'Free Tools',
  },
  'tool-elasticity': {
    title: 'Price Elasticity of Demand Calculator (Arc & Simple Formula) | Free Tool',
    description:
      'Free price elasticity calculator: enter price and volume before and after a change to get arc and simple elasticity, revenue and profit impact, and break-even volume.',
    crumb: 'Price Elasticity Calculator',
  },
  'tool-promo': {
    title: 'Promotion ROI Calculator for CPG & Trade Promotions | Free Tool',
    description:
      'Free trade promotion ROI calculator: incremental profit, ROI and break-even lift after subsidised baseline, cannibalisation and post-promotion dip.',
    crumb: 'Promotion ROI Calculator',
  },
  contact: {
    title: 'Contact Ketan Yadav | RGM Consulting, Workshops & Hiring',
    description:
      'Get in touch with Ketan Yadav about Revenue Growth Management consulting, pricing and promotion analytics, RGM workshops or leadership roles.',
    crumb: 'Contact',
  },
};

function isoDate(d: string): string {
  const t = Date.parse(`${d} 12:00 UTC`);
  return Number.isNaN(t) ? d : new Date(t).toISOString().slice(0, 10);
}

function clip(s: string, max = 160): string {
  if (s.length <= max) return s;
  return s.slice(0, s.lastIndexOf(' ', max - 1)).replace(/[,;:.\s]+$/, '') + '…';
}

export function metaForRoute(route: Route): PageMeta {
  if (route.postSlug) {
    const post = BLOG_POSTS.find((p) => p.slug === route.postSlug)!;
    const path = pathForPost(post.slug);
    const published = isoDate(post.date);
    return {
      path,
      title: `${post.title} | Ketan Yadav`,
      description: clip(post.summary),
      type: 'article',
      article: { published, section: post.category, tags: post.tags },
      jsonLd: [
        {
          '@context': 'https://schema.org',
          '@type': 'BlogPosting',
          headline: post.title,
          description: post.summary,
          datePublished: published,
          dateModified: published,
          articleSection: post.category,
          keywords: post.tags.join(', '),
          mainEntityOfPage: `${SITE_URL}${path}`,
          url: `${SITE_URL}${path}`,
          image: OG_IMAGE,
          author: { '@id': `${SITE_URL}/#person`, '@type': 'Person', name: PERSONAL_INFO.name, url: SITE_URL },
          publisher: { '@id': `${SITE_URL}/#person` },
        },
        PERSON_SCHEMA,
        breadcrumb([
          { name: 'Home', path: '/' },
          { name: 'Blog', path: '/blog' },
          { name: post.title, path },
        ]),
      ],
    };
  }
  const project = AI_PROJECTS.find((p) => p.slug === route.projectSlug);
  if (project) {
    const path = pathForProject(project.slug);
    return {
      path,
      title: `${project.title} | AI Hobby | Ketan Yadav`,
      description: clip(project.summary),
      type: 'website',
      jsonLd: [
        PERSON_SCHEMA,
        breadcrumb([
          { name: 'Home', path: '/' },
          { name: 'AI Hobby', path: '/ai-hobby' },
          { name: project.title, path },
        ]),
      ],
    };
  }
  const m = TAB_META[route.tab];
  const path = pathForTab(route.tab);
  const jsonLd: object[] = [PERSON_SCHEMA];
  if (route.tab === 'about') jsonLd.push(WEBSITE_SCHEMA);
  else if (route.tab === 'tool-elasticity' || route.tab === 'tool-promo') {
    jsonLd.push(
      breadcrumb([
        { name: 'Home', path: '/' },
        { name: 'Free Tools', path: '/tools' },
        { name: m.crumb, path },
      ]),
      {
        '@context': 'https://schema.org',
        '@type': 'WebApplication',
        name: m.crumb,
        url: `${SITE_URL}${path}`,
        description: m.description,
        applicationCategory: 'BusinessApplication',
        operatingSystem: 'Any (web browser)',
        isAccessibleForFree: true,
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
        author: { '@id': `${SITE_URL}/#person` },
      }
    );
  } else jsonLd.push(breadcrumb([{ name: 'Home', path: '/' }, { name: m.crumb, path }]));
  return {
    path,
    title: m.title,
    description: m.description,
    type: route.tab === 'about' ? 'profile' : 'website',
    jsonLd,
  };
}

/** Every indexable route, for prerendering and the sitemap. */
export function allRoutes(): Route[] {
  return [
    ...(Object.keys(TAB_PATHS) as TabId[]).map((tab) => ({ tab, postSlug: null })),
    ...BLOG_POSTS.map((p) => ({ tab: 'blog' as TabId, postSlug: p.slug })),
    ...AI_PROJECTS.map((p) => ({ tab: 'ai-hobby' as TabId, postSlug: null, projectSlug: p.slug })),
  ];
}

function esc(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

/** <head> tags for a page, as an HTML string (used at build time). */
export function headTags(meta: PageMeta): string {
  const url = `${SITE_URL}${meta.path === '/' ? '/' : meta.path}`;
  const tags = [
    `<title>${esc(meta.title)}</title>`,
    `<meta name="description" content="${esc(meta.description)}" />`,
    `<link rel="canonical" href="${url}" />`,
    `<meta name="robots" content="index, follow, max-image-preview:large" />`,
    `<meta property="og:site_name" content="${SITE_NAME}" />`,
    `<meta property="og:type" content="${meta.type}" />`,
    `<meta property="og:title" content="${esc(meta.title)}" />`,
    `<meta property="og:description" content="${esc(meta.description)}" />`,
    `<meta property="og:url" content="${url}" />`,
    `<meta property="og:image" content="${OG_IMAGE}" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta property="og:locale" content="en_US" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${esc(meta.title)}" />`,
    `<meta name="twitter:description" content="${esc(meta.description)}" />`,
    `<meta name="twitter:image" content="${OG_IMAGE}" />`,
  ];
  if (meta.article) {
    tags.push(`<meta property="article:published_time" content="${meta.article.published}" />`);
    tags.push(`<meta property="article:section" content="${esc(meta.article.section)}" />`);
    tags.push(`<meta property="article:author" content="${SITE_URL}/" />`);
    for (const t of meta.article.tags) tags.push(`<meta property="article:tag" content="${esc(t)}" />`);
  }
  tags.push(
    `<script type="application/ld+json" id="json-ld">${JSON.stringify(meta.jsonLd).replace(/</g, '\\u003c')}</script>`
  );
  return tags.join('\n    ');
}
