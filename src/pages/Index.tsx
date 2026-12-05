import { useCallback, useEffect, useRef, useState, type CSSProperties, type FormEvent } from 'react';
import { ArrowDown, ArrowDownRight, ArrowUpRight, Plus, Minus, X, Pause, Play } from 'lucide-react';
import { contact, media, services, type MediaSlot } from '@/data/stival';
import { ProjectTypePicker } from '@/components/ProjectTypePicker';
import { trackEvent, identifyUser } from '@/lib/himetrica';
import '@/styles/stival.css';
import '/public/form-controls.css';
import { ProjectShowcase } from '@/components/ProjectShowcase';

const logoLight = '/brand/logo-marfim.svg';
const logoDark = '/brand/logo-petroleo.svg';
const manifesto = 'Projetar para a saúde é compreender que cada espaço faz parte de uma vida.';
const clamp = (n: number, min = 0, max = 1) => Math.min(max, Math.max(min, n));

function Symbol({ className = '' }: { className?: string }) {
  return <svg className={className} viewBox="0 0 120 108" fill="currentColor" aria-hidden="true"><path d="M13 0H111C116 0 119 2 119 5C119 8 117 10 114 13C106 21 98 27 86 27H53A21 21 0 0 0 32 48V53C32 61 22 66 8 66A8 8 0 0 1 0 58V13A13 13 0 0 1 13 0ZM47 40H99A21 21 0 0 1 120 61V87A21 21 0 0 1 99 108H88C82 108 80 104 81 100C82 90 82 84 82 79A13 13 0 0 0 69 66H47C44 66 42 64 42 61V45C42 42 44 40 47 40ZM8 82C25 82 42 82 53 77C60 74 64 77 62 84C59 92 58 100 58 103C58 106 56 108 53 108H8A8 8 0 0 1 0 100V90A8 8 0 0 1 8 82Z" /></svg>;
}

function Picture({ name, alt = '', className = '', eager = false }: { name: string; alt?: string; className?: string; eager?: boolean }) {
  return <img className={className} src={`/media/${name}-1600.webp`} srcSet={`/media/${name}-800.webp 800w, /media/${name}-1600.webp 1600w${name === 'hero' ? ', /media/hero-2200.webp 2200w' : ''}`} sizes="(max-width: 700px) 100vw, 85vw" alt={alt} loading={eager ? 'eager' : 'lazy'} {...{ fetchpriority: eager ? 'high' : 'auto' }} decoding="async" />;
}

function Film({ slot, paused, className = '', onReady, onProgress }: { slot: MediaSlot; paused: boolean; className?: string; onReady?: () => void; onProgress?: (seconds: number) => void }) {
  const host = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const [failed, setFailed] = useState(false);
  const [near, setNear] = useState(slot === media.hero);
  const [visible, setVisible] = useState(slot === media.hero);
  const [playing, setPlaying] = useState(false);
  const [isMobile] = useState(() => typeof window !== 'undefined' && window.matchMedia('(max-width: 700px)').matches);
  const tryPlay = useCallback(() => {
    const el = video.current;
    if (!el) return;
    if (paused || !visible || document.hidden) {
      el.pause();
      return;
    }
    el.muted = true;
    el.defaultMuted = true;
    const p = el.play();
    if (p) {
      p.then(() => {
        setPlaying(true);
        onReady?.();
      }).catch((err: unknown) => {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        setPlaying(false);
        onReady?.();
      });
    }
  }, [paused, visible, onReady]);
  useEffect(() => {
    if (!host.current) return;
    const preload = new IntersectionObserver(entries => { if (entries[0].isIntersecting) setNear(true); }, { rootMargin: '300px' });
    const observer = new IntersectionObserver(entries => setVisible(entries[0].isIntersecting));
    preload.observe(host.current); observer.observe(host.current);
    return () => { preload.disconnect(); observer.disconnect(); };
  }, []);
  useEffect(() => {
    tryPlay();
    document.addEventListener('visibilitychange', tryPlay);
    return () => document.removeEventListener('visibilitychange', tryPlay);
  }, [tryPlay, near]);
  const primarySrc = isMobile ? slot.mobile : slot.video;
  const fallbackSrc = isMobile ? slot.mobileFallback : slot.fallback;
  return <div ref={host} className={`film ${className}`}>
    <img src={slot.poster} alt="" loading={slot === media.hero ? 'eager' : 'lazy'} onLoad={() => { if (paused) onReady?.(); }} onError={e => { e.currentTarget.onerror = null; e.currentTarget.src = `/media/${slot.image}-1600.webp`; onReady?.(); }} />
    {near && slot.video && !failed && <video ref={video} className={playing ? 'is-playing' : ''} muted loop playsInline preload={paused ? 'none' : 'auto'} autoPlay={!paused && visible} poster={slot.poster} onLoadedData={() => { onReady?.(); tryPlay(); }} onCanPlay={tryPlay} onTimeUpdate={e => { if (!playing && !e.currentTarget.paused) setPlaying(true); onProgress?.(e.currentTarget.currentTime); }} onPlaying={() => { setPlaying(true); onReady?.(); }} onError={e => { if (e.target === e.currentTarget) { setFailed(true); onReady?.(); } }} aria-hidden="true">
      <source src={primarySrc} type="video/webm" />
      <source src={fallbackSrc} type="video/mp4" />
    </video>}
  </div>;
}

function BrandLoader({ mediaReady, onReveal, reduced }: { mediaReady: boolean; onReveal: () => void; reduced: boolean }) {
  const [minimum, setMinimum] = useState(false);
  const [fontsReady, setFontsReady] = useState(false);
  const [exit, setExit] = useState(false);
  const [gone, setGone] = useState(false);
  useEffect(() => {
    let active = true;
    const min = window.setTimeout(() => setMinimum(true), 2400);
    const limit = window.setTimeout(() => setExit(true), 5000);
    document.fonts.ready.then(() => { if (active) setFontsReady(true); });
    return () => { active = false; clearTimeout(min); clearTimeout(limit); };
  }, [reduced]);
  useEffect(() => { if (minimum && fontsReady && mediaReady) setExit(true); }, [minimum, fontsReady, mediaReady]);
  useEffect(() => {
    if (!exit) return;
    onReveal();
    const timer = window.setTimeout(() => setGone(true), 1100);
    return () => clearTimeout(timer);
  }, [exit, onReveal, reduced]);
  useEffect(() => {
    if (gone) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = previous; };
  }, [gone]);
  if (gone) return null;
  return <div className={`brand-loader ${exit ? 'is-exiting' : ''}`} aria-label="Carregando Stival" role="status">
    <div className="loader-panel loader-panel-left" /><div className="loader-panel loader-panel-right" />
    <div className="loader-guide loader-guide-left" /><div className="loader-guide loader-guide-center" /><div className="loader-guide loader-guide-right" />
    <div className="loader-brand"><Symbol /><span>STIVAL</span><p>ARQUITETURA PARA A SAÚDE</p></div>
    <div className="loader-bottom"><span>ESPAÇO, PROPÓSITO E VIDA</span><button onClick={() => setExit(true)}>Entrar no site <ArrowUpRight size={14} /></button></div>
  </div>;
}

export default function Index() {
  const root = useRef<HTMLDivElement>(null);
  const menuDialog = useRef<HTMLDialogElement>(null);
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [service, setService] = useState<number | null>(0);
  const [systemReduced, setSystemReduced] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [motionOverride, setMotionOverride] = useState<boolean | null>(() => {
    try { const value = sessionStorage.getItem('stival-motion'); return value === null ? null : value === 'reduced'; } catch { return null; }
  });
  const [ready, setReady] = useState(false);
  const [heroReady, setHeroReady] = useState(false);
  const [conceptPhase, setConceptPhase] = useState(0);
  const onHeroReady = useCallback(() => setHeroReady(true), []);
  const revealSite = useCallback(() => setReady(true), []);
  const [contactLink, setContactLink] = useState('');
  const [contactChannel, setContactChannel] = useState<'email' | 'whatsapp'>('whatsapp');
  const [contactStatus, setContactStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  const [contactFeedback, setContactFeedback] = useState('');
  const [projectType, setProjectType] = useState('');
  const [typeError, setTypeError] = useState(false);
  const typeButton = useRef<HTMLButtonElement>(null);
  const reduced = motionOverride === true;
  const videoPaused = motionOverride === true;

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setSystemReduced(mq.matches);
    sync(); mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) { entry.target.classList.add('is-visible'); observer.unobserve(entry.target); }
    }), { threshold: .12 });
    el.querySelectorAll('[data-reveal]').forEach(item => observer.observe(item));
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    let frame = 0;
    const el = root.current;
    const manifestoEl = el?.querySelector<HTMLElement>('.manifesto');
    const interlude = el?.querySelector<HTMLElement>('.interlude');
    const onFrame = () => {
      frame = 0;
      if (!el) return;
      const h = window.innerHeight, y = window.scrollY;
      setScrolled(y > 60);
      el.style.setProperty('--hero-y', `${reduced ? 0 : Math.min(y * .26, h * .3)}px`);
      el.style.setProperty('--hero-scale', `${reduced ? 1 : 1.045 + Math.min(y / h, 1) * .055}`);
      if (manifestoEl) {
        const r = manifestoEl.getBoundingClientRect();
        el.style.setProperty('--read', `${reduced ? 1.4 : clamp((h * .85 - r.top) / (h * .64), 0, 1.4)}`);
      }
      if (interlude) {
        const r = interlude.getBoundingClientRect();
        el.style.setProperty('--interlude-y', `${reduced ? 0 : clamp((h - r.top) / (h + r.height)) * 90 - 45}px`);
      }
      el.style.setProperty('--page-progress', `${y / Math.max(document.documentElement.scrollHeight - h, 1)}`);
    };
    const request = () => { if (!frame) frame = requestAnimationFrame(onFrame); };
    window.addEventListener('scroll', request, { passive: true }); window.addEventListener('resize', request); request();
    return () => { window.removeEventListener('scroll', request); window.removeEventListener('resize', request); cancelAnimationFrame(frame); };
  }, [reduced]);
  useEffect(() => { if (menuOpen) menuDialog.current?.showModal(); else menuDialog.current?.close(); }, [menuOpen]);
  useEffect(() => {
    if (!menuOpen) return;
    const original = document.body.style.overflow; document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = original; };
  }, [menuOpen]);

  async function composeContact(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!projectType) { setTypeError(true); typeButton.current?.focus(); typeButton.current?.click(); return; }
    const form = e.currentTarget;
    const data = new FormData(form);
    const name = String(data.get('name')).trim();
    const email = String(data.get('email') || '').trim();
    const honey = String(data.get('_honey') || '').trim();
    const type = String(data.get('type') || projectType).trim();
    const messageText = String(data.get('message')).trim();

    if (contactChannel === 'email') {
      setContactStatus('sending');
      setContactFeedback('');
      try {
        const res = await fetch('https://api.web3forms.com/submit', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({
            access_key: '8308a51f-0877-43e9-8676-7e06ff8ed338',
            subject: `Novo contato pelo site — ${type}`,
            from_name: 'Site Stival Arquitetura',
            name,
            email,
            replyto: email,
            projeto: type,
            message: messageText,
            origem: 'Home (stivalarquitetura.com.br)',
            botcheck: honey,
          }),
        });
        const json = await res.json().catch(() => null);
        if (!res.ok || !json || json.success !== true) {
          throw new Error(json?.message || 'Falha no envio');
        }
        setContactStatus('sent');
        setContactFeedback('Mensagem enviada com sucesso para nossa equipe. Em breve responderemos no seu e-mail.');
        trackEvent('contact_email_sent', { project_type: type, message_length: messageText.length });
        form.reset();
        setProjectType('');
      } catch {
        setContactStatus('error');
        setContactFeedback(`Não foi possível enviar automaticamente agora. Você pode escrever para ${contact.email}.`);
      }
      return;
    }

    const message = `Olá, Gustavo! Sou ${name}.\nTenho interesse em ${type}.\n${messageText}`;
    setContactLink(`${contact.whatsapp}?text=${encodeURIComponent(message)}`);

    trackEvent('contact_form_prepared', {
      name,
      project_type: type,
      message_length: messageText.length,
    });

    if (name) {
      identifyUser({
        name,
        metadata: {
          interest: type,
          source: 'contact_form',
        },
      });
    }
  }


  return <div ref={root} className={`stival-site ${ready ? 'is-ready' : ''} ${reduced ? 'reduce-motion' : 'motion-enabled'}`}>
    <BrandLoader mediaReady={heroReady} onReveal={revealSite} reduced={reduced} />
    <div className="site-content" {...(!ready ? { inert: '' } : {})}>
    <a className="skip-link" href="#conteudo">Pular para o conteúdo</a>
    <header className={`site-header ${scrolled ? 'is-scrolled' : ''}`}>
      <a href="#inicio" aria-label="Stival — início" className="header-logo" onClick={() => trackEvent('nav_click', { target: 'inicio', label: 'logo' })}><img src={logoLight} alt="stival" width="436" height="108" /></a>
      <nav className="desktop-nav" aria-label="Navegação principal">
        <a href="#visao" onClick={() => trackEvent('nav_click', { target: 'visao', label: 'O olhar' })}>O olhar</a>
        <a href="#projetos" onClick={() => trackEvent('nav_click', { target: 'projetos', label: 'Projetos' })}>Projetos</a>
        <a href="#especialidade" onClick={() => trackEvent('nav_click', { target: 'especialidade', label: 'Especialidade' })}>Especialidade</a>
        <a href="#sobre" onClick={() => trackEvent('nav_click', { target: 'sobre', label: 'O arquiteto' })}>O arquiteto</a>
      </nav>
      <div className="header-actions">
        <a href="#contato" className="header-contact" onClick={() => trackEvent('cta_click', { location: 'header', label: 'Vamos conversar' })}>Vamos conversar <ArrowUpRight size={16} /></a>
        <button className="menu-button" onClick={() => { setMenuOpen(true); trackEvent('menu_toggle', { open: true }); }} aria-label="Abrir menu" aria-haspopup="dialog"><span /><span /></button>
      </div>
      <div className="reading-progress" />
    </header>
    <main id="conteudo">
      <section className="hero" id="inicio" aria-labelledby="hero-title">
        <Film slot={media.hero} paused={videoPaused} className="hero-film" onReady={onHeroReady} /><div className="hero-shade" />
        <div className="hero-topline"><span>ARQUITETURA PARA A SAÚDE</span><span>GUSTAVO STIVAL · BRASIL</span></div>
        <div className="hero-content">
          <p className="eyebrow hero-kicker"><span className="tiny-square" /> ESPAÇO, PROPÓSITO E VIDA</p>
          <h1 id="hero-title"><span className="line-mask"><span>Arquitetura que</span></span><span className="line-mask"><span>cuida de pessoas<span className="hero-period">.</span></span></span></h1>
          <div className="hero-bottom">
            <p>Precisão nas decisões.<br />Sensibilidade em cada espaço.</p>
            <a className="text-link light" href="#projetos" onClick={() => trackEvent('cta_click', { location: 'hero', label: 'Explore nossos projetos' })}>Explore nossos projetos <ArrowDownRight size={23} /></a>
          </div>
        </div>
        <div className="hero-foot">
          <a href="#visao" className="scroll-cue"><span className="scroll-line" /> ROLE PARA DESCOBRIR</a>
          <span className="image-caption">STIVAL · VISUALIZAÇÕES DE PROJETOS</span>
          <button className="motion-toggle" onClick={() => { const next = !videoPaused; setMotionOverride(next); try { sessionStorage.setItem('stival-motion', next ? 'reduced' : 'enabled'); } catch { /* Storage may be unavailable. */ } trackEvent('motion_toggle', { paused: next }); }} aria-pressed={videoPaused} aria-label={videoPaused ? 'Retomar vídeos e animações' : 'Pausar vídeos e animações'}>{videoPaused ? <Play size={14} /> : <Pause size={14} />}</button>
        </div>
      </section>
      <section className="manifesto section-pad" id="visao" aria-labelledby="manifesto-title">
        <div className="section-rail" data-reveal><span className="eyebrow">01 / NOSSO OLHAR</span><Symbol /><span className="eyebrow">A FORMA DO CUIDADO</span></div>
        <h2 id="manifesto-title" className="manifesto-text">{manifesto.split(' ').map((word, i, words) => <span key={i} className="manifesto-word" style={{ '--word': i / words.length } as CSSProperties}>{word} </span>)}</h2>
        <div className="manifesto-bottom" data-reveal><span className="small-index">(ST)</span><p>Conectamos arquitetura, operação e experiência humana. Um olhar especializado para transformar necessidades complexas em ambientes claros, funcionais e acolhedores.</p><a href="#especialidade" className="text-link" onClick={() => trackEvent('cta_click', { location: 'manifesto', label: 'Conheça a nossa atuação' })}>Conheça a nossa atuação <ArrowUpRight size={20} /></a></div>
      </section>
      <ProjectShowcase />
      <section className="spaces-editorial section-pad" aria-labelledby="spaces-title"><div className="spaces-heading"><div><p className="eyebrow">UM NOVO OLHAR PARA CADA AMBIENTE</p><h2 id="spaces-title">O cuidado mora<br />nos <em>detalhes.</em></h2></div><div><p>Da espera à coleta, espaços que acolhem diferentes momentos. Conheça os interiores e a organização de um laboratório de análises clínicas.</p><a className="text-link" href="/projetos/projeto-laboratorio-analises-clinicas/">Explorar o projeto completo</a></div></div><div className="spaces-mosaic"><figure className="spaces-main"><Picture name="service-interiores" alt="Recepção acolhedora de clínica com marcenaria em madeira, pedra clara e vegetação" /><span>Tempo de acolher<small>ESPERA E CONVIVÊNCIA</small></span></figure><figure><Picture name="laboratorio-espera-infantil" alt="Espera infantil com mesa baixa e painel ilustrado de montanhas" /><span>Na escala da infância<small>ACOLHIMENTO INFANTIL</small></span></figure><figure><Picture name="laboratorio-coleta-acolhimento" alt="Sala de coleta individual com poltrona e tons suaves" /><span>Um momento reservado<small>CONFORTO E APOIO</small></span></figure></div><div className="spaces-foot"><span>Estudo de projeto · Visualizações 3D</span><a href="/projetos/">Conheça todos os projetos</a></div></section>
      <section className="interlude" aria-labelledby="interlude-title"><Film slot={media.interlude} paused={videoPaused} onProgress={seconds => setConceptPhase(Math.min(3, Math.floor(seconds / 5)))} /><div className="interlude-shade" /><div className="interlude-copy" data-reveal><p className="eyebrow">TÉCNICA E SENSIBILIDADE, NO MESMO PROJETO.</p><h2 id="interlude-title">A escala é do projeto.<br />O olhar é humano.</h2><div className="interlude-action"><a className="circle-link" href="#especialidade" aria-label="Conheça a especialidade"><ArrowDown size={25} /></a><span>DA IDEIA AO ESPAÇO QUE CUIDA</span></div></div><div className="interlude-filmline" aria-hidden="true"><div className="interlude-phases">{['VISÃO', 'TRAÇO', 'MATÉRIA', 'ESPAÇO'].map((phase, index) => <span key={phase} className={conceptPhase === index ? 'is-current' : ''}><i />{String(index + 1).padStart(2, '0')} / {phase}</span>)}</div></div></section>
      <section className="expertise section-pad" id="especialidade" aria-labelledby="expertise-title"><div className="expertise-intro" data-reveal><p className="eyebrow">03 / ESPECIALIDADE</p><h2 id="expertise-title">Visão integrada.<br /><span>Decisões precisas.</span></h2><p>Do planejamento aos detalhes que fazem a diferença no cotidiano de um ambiente de saúde.</p></div><div className="expertise-layout"><div className="service-visual" data-reveal><Picture name={services[service ?? 0].image} alt={services[service ?? 0].alt} key={service ?? 0} /><span>IMAGEM CONCEITUAL · {services[service ?? 0].title.toUpperCase()}</span></div><div className="service-list">{services.map((item, i) => <div className={`service-row ${service === i ? 'is-open' : ''}`} key={item.title}><button aria-expanded={service === i} aria-controls={`service-${i}`} onClick={() => { const next = service === i ? null : i; if (next !== null) trackEvent('service_expanded', { service_index: i + 1, title: item.title }); setService(next); }}><span className="service-number">0{i + 1}</span><h3>{item.title}</h3>{service === i ? <Minus size={20} /> : <Plus size={20} />}</button><div id={`service-${i}`} className="service-detail" hidden={service !== i}><p>{item.detail}</p><span>{item.tags}</span>{i === 1 && <a className="text-link" href="/lta-vigilancia-sanitaria-em-americana/">Assessoria para LTA e Vigilância Sanitária</a>}</div></div>)}</div></div></section>
      <section className="practice-section section-pad" aria-labelledby="practice-title"><p className="eyebrow">PROJETO E OPERAÇÃO</p><h2 id="practice-title">Projetos para saúde que consideram<br />como o serviço vai funcionar.</h2><p>Antes de definir o layout, avaliamos como pacientes, equipes, materiais e amostras circulam. Isso ajuda a reduzir cruzamentos de fluxo, proteger a privacidade e antecipar adequações que podem atrasar a abertura ou interromper a operação.</p><div className="practice-grid"><article><h3>Hospitais e clínicas</h3><p>O projeto físico apoia a segurança do paciente e as rotinas da equipe. Quando a unidade adota um programa de acreditação, consideramos os requisitos aplicáveis à infraestrutura e aos fluxos.</p></article><article><h3>Laboratórios e postos de coleta</h3><p>Da coleta à expedição, organizamos o fluxo físico para dar suporte à identificação, à segregação e à rastreabilidade das amostras.</p></article><article><h3>Privacidade no espaço</h3><p>Consideramos a LGPD nas decisões de projeto que afetam a exposição de dados: posição de telas e balcões e restrição de acesso a áreas sensíveis.</p></article></div></section>
      <section className="about section-pad" id="sobre" aria-labelledby="about-title"><div className="about-photo" data-reveal><div className="about-photo-frame"><img src="/media/gustavo-atual-1200.webp" srcSet="/media/gustavo-atual-600.webp 600w, /media/gustavo-atual-1200.webp 1122w" sizes="(max-width: 600px) calc(100vw - 64px), 42vw" alt="Retrato atualizado de Gustavo Stival, arquiteto e urbanista" loading="lazy" width="1122" height="1402" /></div><div className="about-photo-footer"><span>GUSTAVO STIVAL<br />ARQUITETO E URBANISTA</span><Symbol /></div></div><div className="about-copy" data-reveal><p className="eyebrow">04 / QUEM ESTÁ À FRENTE</p><h2 id="about-title">Um olhar atento.<br />Uma visão de<br /><em>conjunto.</em></h2><p>À frente do escritório, Gustavo Stival tem mais de 12 anos de atuação em arquitetura e urbanismo e reúne essa trajetória à especialização em ambientes de saúde.</p><p>Da complexidade de um hospital à experiência de uma clínica, cada projeto parte da escuta e de uma compreensão cuidadosa de quem vai ocupar o espaço.</p><p>No Hospital Unimed Americana, Gustavo foi o responsável técnico pelo projeto de reforma e adaptação com LTA deferido em novembro de 2026: 7.406,24 m².</p><a className="text-link" href="/lta-vigilancia-sanitaria-em-americana/#experiencia">Conheça o case de LTA</a><a className="text-link" href="#contato" onClick={() => trackEvent('cta_click', { location: 'about', label: 'Converse com o Gustavo' })}>Converse com o Gustavo <ArrowUpRight size={20} /></a></div></section>
      <section className="lta-regions section-pad" aria-labelledby="regions-title"><p className="eyebrow">ONDE ATENDEMOS</p><h2 id="regions-title">Assessoria para LTA em São Paulo.</h2><p>Com sede em Americana, a Stival atende projetos em diferentes municípios. Conheça as orientações locais e converse sobre o seu imóvel.</p><div><a href="/lta-vigilancia-sanitaria-em-americana/">LTA em Americana</a><a href="/lta-vigilancia-sanitaria-em-campinas/">LTA em Campinas</a><a href="/lta-vigilancia-sanitaria-em-sao-paulo/">LTA em São Paulo</a><a href="/lta-vigilancia-sanitaria-em-jundiai/">LTA em Jundiaí</a><a href="/lta-vigilancia-sanitaria-em-sorocaba/">LTA em Sorocaba</a></div></section>
      <section className="contact-section section-pad" id="contato" aria-labelledby="contact-title"><div className="contact-top" data-reveal><p className="eyebrow">05 / VAMOS CONSTRUIR O PRÓXIMO PASSO</p><Symbol /></div><div className="contact-grid"><div data-reveal><h2 id="contact-title">Seu próximo<br />projeto começa<br />com uma <em>conversa.</em></h2><a className="contact-email" href={`mailto:${contact.email}`} onClick={() => trackEvent('contact_link_click', { channel: 'email', email: contact.email, location: 'contact_section' })}>{contact.email} <ArrowUpRight size={19} /></a><a className="contact-phone" href={contact.whatsapp} target="_blank" rel="noreferrer" onClick={() => trackEvent('contact_link_click', { channel: 'whatsapp_direct', phone: contact.phone, location: 'contact_section' })}>{contact.phone}</a></div><form className="contact-form" onSubmit={composeContact} onChange={() => { setContactLink(''); if (contactStatus !== 'idle') { setContactStatus('idle'); setContactFeedback(''); } }}><div className="channel-switch" role="group" aria-label="Canal de contato"><button type="button" aria-pressed={contactChannel === 'whatsapp'} onClick={() => { setContactChannel('whatsapp'); setContactLink(''); setContactStatus('idle'); setContactFeedback(''); trackEvent('contact_channel_switch', { channel: 'whatsapp', location: 'home_form' }); }}>WhatsApp</button><button type="button" aria-pressed={contactChannel === 'email'} onClick={() => { setContactChannel('email'); setContactLink(''); setContactStatus('idle'); setContactFeedback(''); trackEvent('contact_channel_switch', { channel: 'email', location: 'home_form' }); }}>E-mail</button></div><label htmlFor="contact-name">Como podemos chamar você?</label><input id="contact-name" name="name" placeholder="Seu nome" required maxLength={100} autoComplete="name" />{contactChannel === 'email' && <><label htmlFor="contact-email">Seu e-mail</label><input id="contact-email" name="email" type="email" placeholder="voce@empresa.com.br" required maxLength={150} autoComplete="email" /><input type="text" name="_honey" hidden tabIndex={-1} autoComplete="off" aria-hidden="true" /></>}<label htmlFor="contact-type">O que você está planejando?</label><ProjectTypePicker value={projectType} onChange={value => { setProjectType(value); setTypeError(false); setContactLink(''); }} invalid={typeError} buttonRef={typeButton} /><label htmlFor="contact-message">Conte um pouco sobre o projeto</label><textarea id="contact-message" name="message" placeholder="Local, necessidades, momento do projeto…" rows={2} maxLength={1500} required /><button className="submit-button" type="submit" disabled={contactStatus === 'sending'}>{contactChannel === 'email' ? (contactStatus === 'sending' ? 'Enviando…' : 'Enviar por e-mail') : 'Preparar conversa'} <ArrowUpRight size={20} /></button><p className="form-note">{contactChannel === 'email' ? `Enviamos sua mensagem diretamente para ${contact.email}.` : 'Sua mensagem será preparada para o WhatsApp. O envio é feito por você.'}</p>{contactChannel === 'email' && contactFeedback && <div className="contact-result" role="status"><p>{contactFeedback}</p>{contactStatus === 'error' && <a href={`mailto:${contact.email}`}>Escrever por e-mail <ArrowUpRight size={18} /></a>}</div>}{contactChannel === 'whatsapp' && contactLink && <div className="contact-result" role="status"><p>Mensagem pronta. Continue no WhatsApp para enviar.</p><a href={contactLink} target="_blank" rel="noreferrer" onClick={() => trackEvent('whatsapp_conversation_started', { project_type: projectType })}>Abrir conversa <ArrowUpRight size={18} /></a></div>}</form></div></section>
    </main>
    <footer className="site-footer" aria-label="Rodapé">
      <div className="footer-grid">
        <div className="footer-brand">
          <a className="footer-brandmark" href="#inicio" aria-label="Stival, voltar ao início" onClick={() => trackEvent('nav_click', { target: 'inicio', label: 'footer_logo' })}><img src={logoDark} alt="stival" width="436" height="108" /></a>
          <p>Arquitetura para a saúde.</p>
          <span>Precisão para projetar.<br />Visão para cuidar.</span>
        </div>
        <nav className="footer-column" aria-label="Navegação do rodapé">
          <h2>Explore</h2>
          <a href="#visao" onClick={() => trackEvent('nav_click', { target: 'visao', label: 'footer_visao' })}>Nosso olhar</a>
          <a href="/projetos/">Todos os projetos</a>
          <a href="#especialidade" onClick={() => trackEvent('nav_click', { target: 'especialidade', label: 'footer_especialidade' })}>Especialidade</a>
          <a href="/arquitetura-para-clinicas/">Arquitetura para clínicas e consultórios</a>
          <a href="#sobre" onClick={() => trackEvent('nav_click', { target: 'sobre', label: 'footer_sobre' })}>Gustavo Stival</a>
        </nav>
        <div className="footer-column footer-connect">
          <h2>Entre em contato</h2>
          <a href={`mailto:${contact.email}`} onClick={() => trackEvent('contact_link_click', { channel: 'email', email: contact.email, location: 'footer' })}>{contact.email}</a>
          <a href={contact.whatsapp} target="_blank" rel="noreferrer" onClick={() => trackEvent('contact_link_click', { channel: 'whatsapp_direct', phone: contact.phone, location: 'footer' })}>{contact.phone}</a>
          <a className="footer-social" href={contact.instagram} target="_blank" rel="noreferrer" onClick={() => trackEvent('social_link_click', { platform: 'instagram' })}>Instagram <ArrowUpRight size={14} /></a>
        </div>
      </div>
      <div className="footer-legal"><p>© {new Date().getFullYear()} Stival. Todos os direitos reservados. · Desenvolvido por <a href="https://romei.ro" target="_blank" rel="noreferrer">ROMEI.RO</a></p><a href="#inicio" onClick={() => trackEvent('nav_click', { target: 'inicio', label: 'back_to_top' })}>Voltar ao topo <ArrowUpRight size={15} /></a></div>
    </footer>
    <dialog ref={menuDialog} className="menu-dialog" onCancel={() => setMenuOpen(false)} onClick={e => { if (e.target === e.currentTarget) setMenuOpen(false); }} aria-labelledby="menu-title"><div className="menu-inner"><div className="menu-head"><img src={logoLight} alt="stival" width="180" /><button autoFocus onClick={() => setMenuOpen(false)} aria-label="Fechar menu"><X /></button></div><h2 id="menu-title" className="sr-only">Navegação</h2><nav aria-label="Menu expandido">{[['O olhar', '#visao'], ['Projetos', '#projetos'], ['Especialidade', '#especialidade'], ['O arquiteto', '#sobre'], ['Vamos conversar', '#contato']].map(([title, id], i) => <a key={id} href={id} onClick={() => { trackEvent('menu_nav_click', { target: id, label: title }); setMenuOpen(false); }}><span>0{i + 1}</span>{title}<ArrowUpRight /></a>)}</nav><a className="menu-email" href={`mailto:${contact.email}`} onClick={() => trackEvent('contact_link_click', { channel: 'email', location: 'menu' })}>{contact.email}</a></div></dialog>
    </div>
  </div>;
}
