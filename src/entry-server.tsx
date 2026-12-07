import { createElement } from 'react';
import { renderToStaticMarkup, renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom/server.js';
import App from './App';
import { getSeo, type Page } from './seo';

export { pages, siteUrl } from './seo';

export function renderPage(page?: Page) {
  const { title, tags } = getSeo(page);
  const head = renderToStaticMarkup(
    <>
      <title>{title}</title>
      {tags.map(({ key, element, attributes, text }) =>
        createElement(element, {
          key,
          'data-seo': key,
          ...attributes,
          ...(text !== undefined && { dangerouslySetInnerHTML: { __html: text } }),
        }),
      )}
    </>,
  );
  const body = renderToString(
    <StaticRouter location={page?.path ?? '/404.html'}>
      <App />
    </StaticRouter>,
  );
  return { head, body };
}
