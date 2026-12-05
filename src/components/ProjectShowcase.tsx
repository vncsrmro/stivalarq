import { useRef, useState, type CSSProperties } from 'react';
import projectPages from '@/data/project-pages.json';
import { trackEvent } from '@/lib/himetrica';
import '@/styles/portfolio.css';

const categories = [['all', 'Todos'], ['clinicas', 'Clínicas'], ['laboratorio', 'Laboratórios'], ['coleta', 'Postos de coleta'], ['hospital', 'Hospitalar']] as const;

export function ProjectShowcase() {
  const [filter, setFilter] = useState('all');
  const [active, setActive] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const pointer = useRef<{ id: number; x: number; y: number } | null>(null);
  const swiped = useRef(false);
  const lastWheel = useRef(0);
  const selection = projectPages.filter(p => filter === 'all' || p.group === filter || (filter === 'coleta' && p.collection));
  const move = (step: number) => setActive(index => (index + step + selection.length) % selection.length);

  return <section className="portfolio-showcase" id="projetos" aria-labelledby="portfolio-title">
    <div className="portfolio-heading"><div><p className="eyebrow">PROJETOS SELECIONADOS</p><h2 id="portfolio-title">Espaços para cuidar.<br /><em>Histórias para conhecer.</em></h2></div><div><p>Explore os ambientes, as escolhas e os detalhes que dão forma a cada projeto.</p><a href="/projetos/" className="portfolio-index-link" onClick={() => trackEvent('cta_click', { location: 'home_portfolio', label: 'Ver portfólio completo' })}>Ver portfólio completo</a></div></div>
    <div className="portfolio-toolbar"><span>ESTUDOS DE PROJETO · VISUALIZAÇÕES 3D</span><div className="portfolio-filters" role="group" aria-label="Filtrar projetos">{categories.map(([key, label]) => <button key={key} aria-pressed={filter === key} onClick={() => { setFilter(key); setActive(0); trackEvent('portfolio_filter', { filter: key, location: 'home_portfolio' }); }}>{label}</button>)}</div></div>
    <div
      className={`portfolio-stage${isDragging ? ' is-dragging' : ''}`}
      role="region"
      aria-roledescription="carrossel"
      aria-label="Projetos selecionados"
      onKeyDown={event => {
        if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
          event.preventDefault();
          move(event.key === 'ArrowRight' ? 1 : -1);
        }
      }}
      onPointerDown={event => {
        if (event.button !== 0 && event.pointerType === 'mouse') return;
        pointer.current = { id: event.pointerId, x: event.clientX, y: event.clientY };
        swiped.current = false;
        setIsDragging(true);
      }}
      onPointerMove={event => {
        if (!pointer.current || pointer.current.id !== event.pointerId) return;
        const dx = event.clientX - pointer.current.x;
        const dy = event.clientY - pointer.current.y;
        if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) {
          swiped.current = true;
          move(dx < 0 ? 1 : -1);
          pointer.current = null;
          setIsDragging(false);
        }
      }}
      onPointerUp={() => { pointer.current = null; setIsDragging(false); }}
      onPointerCancel={() => { pointer.current = null; setIsDragging(false); }}
      onWheel={event => {
        if (Math.abs(event.deltaX) > Math.abs(event.deltaY) && Math.abs(event.deltaX) > 25) {
          event.preventDefault();
          const now = Date.now();
          if (now - lastWheel.current > 350) {
            lastWheel.current = now;
            move(event.deltaX > 0 ? 1 : -1);
          }
        }
      }}
    >
      {selection.map((project, index) => {
        let offset = index - active;
        if (offset > selection.length / 2) offset -= selection.length;
        if (offset < -selection.length / 2) offset += selection.length;
        const current = index === active;
        return <a
          key={project.slug}
          className={`portfolio-slide ${current ? 'is-current' : ''}`}
          href={`/projetos/${project.slug}/`}
          draggable={false}
          style={{ '--offset': offset, '--depth': Math.abs(offset) } as CSSProperties}
          tabIndex={current ? 0 : -1}
          aria-label={`Conhecer ${project.displayTitle}`}
          onClick={event => {
            if (swiped.current) {
              event.preventDefault();
              swiped.current = false;
              return;
            }
            if (!current) {
              event.preventDefault();
              setActive(index);
              return;
            }
            trackEvent('project_opened', { project_id: project.slug, location: 'home_portfolio' });
          }}
        >
          <div className="portfolio-art"><img src={`/media/${project.cover}-1600.webp`} srcSet={`/media/${project.cover}-800.webp 800w, /media/${project.cover}-1600.webp 1600w`} sizes="(max-width: 760px) 82vw, 64vw" alt={project.coverAlt} draggable={false} loading="lazy" decoding="async" width="1600" height="1000" /><span className="portfolio-view">Conhecer projeto</span></div>
          <div className="portfolio-caption"><div><h3>{project.displayTitle}</h3><p>{project.category}</p><p className="portfolio-context">{project.context}</p></div><span>{project.plan ? 'Interiores e planta humanizada' : 'Ambientes e detalhes'}</span></div>
        </a>;
      })}
    </div>
    <div className="portfolio-controls"><button aria-label="Projeto anterior" onClick={() => move(-1)} disabled={selection.length < 2}>Anterior</button><span aria-live="polite" aria-atomic="true">{active + 1} / {selection.length}<span className="sr-only"> · {selection[active].displayTitle}</span></span><button aria-label="Próximo projeto" onClick={() => move(1)} disabled={selection.length < 2}>Próximo</button></div>
    <div className="portfolio-foot"><span>Selecione um projeto para conhecer a história completa.</span><a href="/projetos/" onClick={() => trackEvent('cta_click', { location: 'home_portfolio_foot', label: 'Todos os projetos' })}>Todos os projetos</a></div>
  </section>;
}
