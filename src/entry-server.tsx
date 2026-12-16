// Build-time only: renders a page of the app to static HTML (see scripts/prerender.mjs).
import { renderToString } from 'react-dom/server';
import App from './App';
import { allRoutes, headTags, metaForRoute, pathForRoute, SITE_URL } from './seo';

export { allRoutes, headTags, metaForRoute, pathForRoute, SITE_URL };

export function render(path: string): string {
  return renderToString(<App initialPath={path} />);
}
