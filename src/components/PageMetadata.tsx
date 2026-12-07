import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { findPage, getSeo } from '../seo';

export default function PageMetadata() {
  const { pathname } = useLocation();

  useEffect(() => {
    const { title, tags } = getSeo(findPage(pathname));
    document.title = title;

    const previous = new Map(
      Array.from(document.head.querySelectorAll<HTMLElement>('[data-seo]'), (node) => [node.dataset.seo, node]),
    );

    for (const { key, element, attributes, text } of tags) {
      const node = previous.get(key) ?? document.createElement(element);
      previous.delete(key);
      node.dataset.seo = key;
      for (const [name, value] of Object.entries(attributes)) {
        if (node.getAttribute(name) !== value) node.setAttribute(name, value);
      }
      if (text !== undefined && node.textContent !== text) node.textContent = text;
      if (!node.isConnected) document.head.append(node);
    }

    for (const node of previous.values()) node.remove();
  }, [pathname]);

  return null;
}
