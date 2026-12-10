import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { PORTFOLIO_2026 } from '../data/portfolio2026';
import { CATEGORY_EN } from '../data/projects';
import { WORK_FILTERS, WORK_ORDER } from '../data/projectPresentation';
import { useLang } from '../lib/i18n';
import type { Project } from '../types';
import { WorkGrid } from './ReferenceSections';

function ProjectPages({ projects, showAllLink }: { projects: Project[]; showAllLink: boolean }) {
  const { t, to } = useLang();
  const [page, setPage] = useState(0);
  const count = Math.ceil(projects.length / 3);
  const active = page % Math.max(count, 1);
  const visibleProjects = Array.from({ length: Math.min(3, projects.length) }, (_, index) => projects[(active * 3 + index) % projects.length]);
  const move = (direction: number) => setPage((active + direction + count) % count);
  return <div className="project-pages" role="region" aria-roledescription={t('karusel projekata', 'project carousel')} aria-label={t('Odabrani projekti', 'Selected projects')}>
    <div className="project-page" key={active} aria-live="off"><WorkGrid projects={visibleProjects} /></div>
    <div className="project-controls">
      {count > 1 && <div className="project-pagination">
        <button type="button" onClick={() => move(-1)} aria-label={t('Prethodna tri projekta', 'Previous three projects')}><ArrowLeft size={20} aria-hidden="true" /></button>
        <span className="project-page-count" aria-live="polite" aria-atomic="true">{active + 1} / {count}</span>
        <button type="button" onClick={() => move(1)} aria-label={t('Sljedeća tri projekta', 'Next three projects')}><ArrowRight size={20} aria-hidden="true" /></button>
      </div>}
      {showAllLink && <Link className="ref-pill project-all-link" to={to('/portfolio/')}>{t('Vidi sve projekte', 'View all projects')}</Link>}
    </div>
  </div>;
}

export default function ProjectShowcase({ home = false }: { home?: boolean }) {
  const { t, lang } = useLang();
  const [filter, setFilter] = useState(WORK_FILTERS[0]);
  const order = WORK_ORDER[filter] || [];
  const rank = (slug: string) => order.includes(slug) ? order.indexOf(slug) : order.length;
  // JOVS is visible only as an Event case study (the approved hero film stays unchanged).
  const projects = PORTFOLIO_2026.filter(project => {
    if (project.slug === 'jovs') return filter === 'Event';
    return filter === 'Sve' || project.categories.includes(filter);
  }).sort((a, b) => rank(a.slug) - rank(b.slug));
  const Heading = home ? 'h2' : 'h1';
  return <section className="ref-wrap project-showcase" id={home ? 'odabrani-radovi' : undefined}>
    <Heading className="project-showcase-title">{t('Naši radovi', 'Our work')}</Heading>
    <div className="project-filters" role="group" aria-label={t('Filtriraj radove', 'Filter projects')}>
      {WORK_FILTERS.map(category => <button type="button" key={category} aria-pressed={filter === category} onClick={() => setFilter(category)}>{category === 'Sve' ? t('Sve', 'All') : lang === 'en' ? (CATEGORY_EN[category] || category) : category}</button>)}
    </div>
    <ProjectPages key={filter} projects={projects} showAllLink={home} />
  </section>;
}
