import { ArrowUpRight } from 'lucide-react';
import { BRAND_GRADIENT } from '../constants';
import type { Venture } from '../data/ventures';

export default function VentureCard({ venture, heading: Heading = 'h3' }: { venture: Venture; heading?: 'h2' | 'h3' }) {
  const Icon = venture.icon;

  return (
    <article id={venture.id} className="flex h-full scroll-mt-8 flex-col gap-4 rounded-[30px] border-2 border-[#0C0C0C] bg-white p-6 sm:p-8">
      <span className="flex h-14 w-14 items-center justify-center rounded-full text-white" style={{ background: BRAND_GRADIENT }}>
        <Icon size={26} strokeWidth={1.5} aria-hidden="true" />
      </span>
      <div>
        <Heading className="text-2xl font-medium uppercase leading-tight sm:text-3xl">{venture.name}</Heading>
        {venture.role && <p className="mt-1 text-sm text-[#0C0C0C]/70">{venture.role}</p>}
      </div>
      <p className="font-medium">{venture.tagline}</p>
      <p className="font-light leading-relaxed text-[#0C0C0C]/75">{venture.description}</p>
      <ul className="flex flex-wrap gap-1.5" aria-label="Focus areas">
        {venture.tags.map((tag) => (
          <li key={tag} className="rounded-full border border-[#0C0C0C]/30 px-3 py-1 text-xs">
            {tag}
          </li>
        ))}
      </ul>
      <a
        href={venture.link ?? '#contact'}
        {...(venture.link ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
        className="mt-auto inline-flex w-fit items-center gap-2 py-2 text-sm font-medium underline underline-offset-4 hover:opacity-70"
      >
        {venture.link ? `Visit ${venture.name}` : `Ask about ${venture.name}`}
        <ArrowUpRight size={16} aria-hidden="true" />
      </a>
    </article>
  );
}
