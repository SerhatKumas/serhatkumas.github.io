import { profile } from './data/profile';
import { GITHUB_URL, projects } from './data/projects';
import { ventures } from './data/ventures';

export const siteUrl = 'https://serhatkumas.github.io';
const siteName = profile.name;
const previewImage = `${siteUrl}/portfolio-preview.jpg`;
const personId = `${siteUrl}/#serhat-kumas`;
const websiteId = `${siteUrl}/#website`;

export const pages = [
  {
    path: '/',
    name: 'Home',
    title: 'Serhat Kumas | Solutions Architect & AI Engineer',
    description: profile.description,
  },
  {
    path: '/about/',
    name: 'About',
    title: 'About Serhat Kumas | AI & Software Architecture',
    description: 'Meet Serhat Kumas, a solutions architect, computer science master’s student at Universität Passau and founder of GDG on Campus Passau.',
  },
  {
    path: '/services/',
    name: 'Services',
    title: 'AI Engineering & Software Consulting | Serhat Kumas',
    description: 'Explore AI architecture, multi-agent systems, cloud and backend engineering, business automation and drone videography services from Serhat Kumas.',
  },
  {
    path: '/projects/',
    name: 'Projects',
    title: 'Open-Source AI & Software Projects | Serhat Kumas',
    description: 'See open-source projects by Serhat Kumas, including an AI agent audit workspace, a Dialogflow chatbot API and a social media analytics API.',
  },
  {
    path: '/experience/',
    name: 'Experience',
    title: 'Solutions Architecture Experience | Serhat Kumas',
    description: 'Explore Serhat Kumas’s work at BSH Hausgeräte and beyond, covering AWS platforms, multi-agent AI systems, backend APIs and game development.',
  },
  {
    path: '/ventures/',
    name: 'Ventures',
    title: 'Gray Angle LLC & CodeWaft | Serhat Kumas',
    description: 'Discover Gray Angle LLC’s NFC business solutions and CodeWaft’s end-to-end website development, n8n workflows and business automation.',
  },
] as const;

export type Page = (typeof pages)[number];

export function findPage(pathname: string): Page | undefined {
  const path = pathname.toLowerCase().replace(/\/index\.html$/, '/').replace(/\/+$/, '') + '/';
  return pages.find((page) => page.path === path);
}

type SeoTag = {
  key: string;
  element: 'link' | 'meta' | 'script';
  attributes: Record<string, string>;
  text?: string;
};

function meta(name: string, content: string, attribute = 'name'): SeoTag {
  return { key: name, element: 'meta', attributes: { [attribute]: name, content } };
}

function structuredData(page: Page) {
  const url = siteUrl + page.path;
  const isProfile = page.path === '/about/';
  const isCollection = page.path === '/projects/' || page.path === '/ventures/';
  const breadcrumbId = `${url}#breadcrumb`;
  const collectionId = `${url}#items`;

  const graph: Record<string, unknown>[] = [
    {
      '@type': 'WebSite',
      '@id': websiteId,
      url: `${siteUrl}/`,
      name: siteName,
      alternateName: profile.alternateName,
      inLanguage: 'en',
      publisher: { '@id': personId },
    },
    {
      '@type': 'Person',
      '@id': personId,
      name: profile.name,
      alternateName: profile.alternateName,
      description: profile.description,
      url: `${siteUrl}/`,
      mainEntityOfPage: { '@id': `${siteUrl}/about/#webpage` },
      image: `${siteUrl}/serhat_avatar.png`,
      jobTitle: profile.role,
      knowsAbout: ['Multi-agent AI systems', 'Software architecture', 'Cloud engineering', 'Backend development'],
      sameAs: [GITHUB_URL, profile.linkedIn],
    },
    {
      '@type': isProfile ? 'ProfilePage' : isCollection ? 'CollectionPage' : 'WebPage',
      '@id': `${url}#webpage`,
      url,
      name: page.title,
      description: page.description,
      inLanguage: 'en',
      isPartOf: { '@id': websiteId },
      ...(page.path !== '/' && { breadcrumb: { '@id': breadcrumbId } }),
      ...(isProfile || page.path === '/' ? { mainEntity: { '@id': personId } } : {}),
      ...(isCollection && { mainEntity: { '@id': collectionId } }),
    },
  ];

  if (page.path !== '/') {
    graph.push({
      '@type': 'BreadcrumbList',
      '@id': breadcrumbId,
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: `${siteUrl}/` },
        { '@type': 'ListItem', position: 2, name: page.name, item: url },
      ],
    });
  }

  if (isCollection) {
    const items = page.path === '/projects/'
      ? projects.map((project) => ({
        '@type': 'SoftwareSourceCode',
        name: project.name,
        description: project.description,
        url: `${url}#${project.slug}`,
        codeRepository: project.repo,
      }))
      : ventures.map((venture) => ({
        '@type': 'Organization',
        '@id': `${url}#${venture.id}`,
        name: venture.name,
        description: venture.description,
        ...(venture.link && { url: venture.link }),
      }));

    graph.push({
      '@type': 'ItemList',
      '@id': collectionId,
      itemListElement: items.map((item, index) => ({ '@type': 'ListItem', position: index + 1, item })),
    });
  }

  return JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c');
}

export function getSeo(page?: Page): { title: string; tags: SeoTag[] } {
  if (!page) {
    return {
      title: 'Page not found | Serhat Kumas',
      tags: [meta('robots', 'noindex, follow')],
    };
  }

  const { title, description } = page;
  const url = siteUrl + page.path;
  const imageAlt = 'Serhat Kumas portfolio homepage with a 3D avatar';
  return {
    title,
    tags: [
      meta('description', description),
      { key: 'canonical', element: 'link', attributes: { rel: 'canonical', href: url } },
      meta('robots', 'index, follow, max-image-preview:large'),
      meta('og:type', page.path === '/about/' ? 'profile' : 'website', 'property'),
      meta('og:site_name', siteName, 'property'),
      ...(page.path === '/about/' ? [
        meta('profile:first_name', 'Serhat', 'property'),
        meta('profile:last_name', 'Kumas', 'property'),
      ] : []),
      meta('og:title', title, 'property'),
      meta('og:description', description, 'property'),
      meta('og:url', url, 'property'),
      meta('og:image', previewImage, 'property'),
      meta('og:image:type', 'image/jpeg', 'property'),
      meta('og:image:width', '1200', 'property'),
      meta('og:image:height', '558', 'property'),
      meta('og:image:alt', imageAlt, 'property'),
      meta('twitter:card', 'summary_large_image'),
      meta('twitter:title', title),
      meta('twitter:description', description),
      meta('twitter:image', previewImage),
      meta('twitter:image:alt', imageAlt),
      {
        key: 'structured-data',
        element: 'script',
        attributes: { type: 'application/ld+json' },
        text: structuredData(page),
      },
    ],
  };
}
