import type { ComponentType } from 'react';
import { Outlet, Route, Routes } from 'react-router-dom';
import PageMetadata from './components/PageMetadata';
import ScrollManager from './components/ScrollManager';
import AboutPage from './pages/AboutPage';
import ExperiencePage from './pages/ExperiencePage';
import HomePage from './pages/HomePage';
import NotFoundPage from './pages/NotFoundPage';
import ProjectsPage from './pages/ProjectsPage';
import ServicesPage from './pages/ServicesPage';
import VenturesPage from './pages/VenturesPage';
import { pages, type Page } from './seo';
import ContactSection from './sections/ContactSection';

const pageComponents: Record<Page['path'], ComponentType> = {
  '/': HomePage,
  '/about/': AboutPage,
  '/experience/': ExperiencePage,
  '/projects/': ProjectsPage,
  '/services/': ServicesPage,
  '/ventures/': VenturesPage,
};

function Layout() {
  return (
    <main id="top" className="bg-[#0C0C0C]" style={{ overflowX: 'clip' }}>
      <Outlet />
      <ContactSection />
    </main>
  );
}

export default function App() {
  return (
    <>
      <PageMetadata />
      <ScrollManager />
      <Routes>
        <Route element={<Layout />}>
          {pages.map(({ path }) => <Route key={path} path={path} Component={pageComponents[path]} />)}
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </>
  );
}
