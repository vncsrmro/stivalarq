export const contact = { email: 'contato@stivalarquitetura.com.br', phone: '+55 (19) 99210-9655', whatsapp: 'https://wa.me/5519992109655', instagram: 'https://www.instagram.com/arquitetostival/' };
// Edited loops. WebM preferred, MP4 fallback; mobile sources avoid the desktop download.
export type MediaSlot = { image: string; video: string; fallback: string; mobile: string; mobileFallback: string; poster: string };
export const media: Record<'hero' | 'interlude', MediaSlot> = {
  hero: { image: 'hero', video: '/videos/hero.webm', fallback: '/videos/hero.mp4', mobile: '/videos/hero-mobile.webm', mobileFallback: '/videos/hero-mobile.mp4', poster: '/videos/hero-poster.webp' },
  interlude: { image: 'enfermagem-2', video: '/videos/concept.webm', fallback: '/videos/concept.mp4', mobile: '/videos/concept-mobile.webm', mobileFallback: '/videos/concept-mobile.mp4', poster: '/videos/concept-poster.webp' },
};
export const services = [
  { title: 'Arquitetura para a saúde', detail: 'Da leitura das necessidades ao desenho dos espaços. Projetos para hospitais, clínicas, laboratórios e unidades de atendimento, com atenção aos fluxos e à experiência de quem utiliza cada ambiente.', tags: 'Planejamento espacial / Projeto arquitetônico', image: 'laboratorio-boxes-coleta', alt: 'Estudo dos boxes de coleta de laboratório com divisórias de vidro' },
  { title: 'Consultoria e adequações', detail: 'Um olhar especializado para avaliar espaços existentes, organizar demandas e orientar decisões de adequação ou expansão. Clareza técnica para definir os próximos passos do empreendimento.', tags: 'Diagnóstico / Adequação / Expansão', image: 'laboratorio-boxes-coleta', alt: 'Boxes de coleta com divisórias de vidro e iluminação zenital' },
  { title: 'BIM e gestão de projetos', detail: 'Modelagem e organização das informações para conectar as diferentes disciplinas. Uma visão integrada que apoia a comunicação entre as equipes e o acompanhamento das etapas de projeto.', tags: 'Modelagem / Compatibilização / Gestão', image: 'service-bim', alt: 'Render conceitual de modelo BIM hospitalar em tela de trabalho' },
  { title: 'Interiores que acolhem', detail: 'Luz, materialidade e proporção a serviço do cotidiano. Ambientes que consideram conforto, funcionalidade e manutenção sem perder a identidade de cada instituição.', tags: 'Interiores / Materialidade / Experiência', image: 'laboratorio-espera-infantil', alt: 'Espera infantil com mobiliário baixo e painel ilustrado' },
];

