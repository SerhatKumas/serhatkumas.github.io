import { motion } from 'framer-motion';
import { Menu, X } from 'lucide-react';
import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { useMotionPreference } from '../hooks/useMotionPreference';
import { pages } from '../seo';
import FadeIn from './FadeIn';

const NAV_LINKS = pages.slice(1).map(({ name, path }) => ({ label: name, to: path }));
const MOBILE_LINKS = [{ label: 'Home', to: '/' }, ...NAV_LINKS];
const DESKTOP = '(min-width: 768px)';

const linkBase =
  '-my-3 py-3 text-sm font-medium uppercase tracking-wider text-[#D7E2EA] transition-opacity duration-200 hover:opacity-70 md:text-base lg:text-[clamp(1.15rem,1.1vw,2.6rem)]';
const mobileLinkBase =
  'hero-heading block rounded-sm py-1 font-black uppercase leading-none tracking-tight focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white';
const mobileLinkSize = { fontSize: 'clamp(2.2rem, 11vw, 4rem)' };

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const menuId = useId();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const firstRef = useRef<HTMLButtonElement>(null);
  const lastRef = useRef<HTMLAnchorElement>(null);
  const desktopRef = useRef<HTMLDivElement>(null);
  const reduceMotion = useMotionPreference();

  useEffect(() => setOpen(false), [location]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!open || !dialog) return;

    const desktop = window.matchMedia(DESKTOP);
    if (desktop.matches) {
      setOpen(false);
      return;
    }

    const scrollStyle = document.body.style.overflow;
    const trigger = triggerRef.current;
    const desktopNav = desktopRef.current;
    const closeAtDesktop = () => {
      if (desktop.matches) setOpen(false);
    };

    dialog.showModal();
    firstRef.current?.focus({ preventScroll: true });
    document.body.style.overflow = 'hidden';
    desktop.addEventListener('change', closeAtDesktop);

    return () => {
      dialog.close();
      document.body.style.overflow = scrollStyle;
      desktop.removeEventListener('change', closeAtDesktop);

      if (desktop.matches) {
        const link = desktopNav?.querySelector<HTMLAnchorElement>('a[aria-current="page"]')
          ?? desktopNav?.querySelector<HTMLAnchorElement>('a');
        link?.focus({ preventScroll: true });
      } else if (trigger?.isConnected) {
        trigger.focus({ preventScroll: true });
      }
    };
  }, [open]);

  const loopFocus = (event: KeyboardEvent<HTMLDialogElement>) => {
    if (event.key !== 'Tab') return;

    const first = firstRef.current;
    const last = lastRef.current;
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last?.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first?.focus();
    }
  };

  return (
    <FadeIn
      as="nav"
      immediate
      delay={0}
      y={-20}
      aria-label="Main"
      className="relative z-30 flex items-center justify-end px-6 pt-6 md:px-10 md:pt-8"
    >
      <div ref={desktopRef} className="hidden w-full items-center justify-between md:flex">
        {NAV_LINKS.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            className={({ isActive }) => `${linkBase} ${isActive ? 'underline decoration-2 underline-offset-8' : ''}`}
          >
            {link.label}
          </NavLink>
        ))}
        <a href="#contact" className={linkBase}>
          Contact
        </a>
      </div>

      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Open menu"
        aria-haspopup="dialog"
        aria-controls={menuId}
        aria-expanded={open}
        className="-m-2 rounded-full p-3 text-[#D7E2EA] focus-visible:outline focus-visible:outline-2 focus-visible:outline-white md:hidden"
      >
        <Menu size={26} aria-hidden="true" />
      </button>

      <dialog
        ref={dialogRef}
        id={menuId}
        aria-label="Menu"
        aria-modal="true"
        onCancel={(event) => {
          event.preventDefault();
          setOpen(false);
        }}
        onKeyDown={loopFocus}
        className="fixed inset-0 m-0 hidden h-full max-h-none w-full max-w-none flex-col overflow-y-auto bg-[#0C0C0C] px-6 pb-10 pt-6 text-[#D7E2EA] open:flex"
      >
        <div className="flex items-center justify-end">
          <button
            ref={firstRef}
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Close menu"
            className="-m-2 rounded-full p-3 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
          >
            <X size={28} aria-hidden="true" />
          </button>
        </div>
        <ul className="mt-12 flex flex-col gap-2">
          {MOBILE_LINKS.map((link, i) => (
            <motion.li
              key={link.to}
              initial={false}
              animate={{ opacity: open || reduceMotion ? 1 : 0, y: open || reduceMotion ? 0 : 20 }}
              transition={{ delay: open && !reduceMotion ? 0.05 * i : 0 }}
            >
              <NavLink
                to={link.to}
                end
                onClick={() => setOpen(false)}
                className={({ isActive }) => `${mobileLinkBase} ${isActive ? '' : 'opacity-60'}`}
                style={mobileLinkSize}
              >
                {link.label}
              </NavLink>
            </motion.li>
          ))}
          <li>
            <Link
              ref={lastRef}
              to="#contact"
              onClick={() => setOpen(false)}
              className={`${mobileLinkBase} opacity-60`}
              style={mobileLinkSize}
            >
              Contact
            </Link>
          </li>
        </ul>
        <p className="mt-auto pt-10 text-xs font-light uppercase tracking-widest opacity-60">
          serhatkumas@outlook.com
        </p>
      </dialog>
    </FadeIn>
  );
}
