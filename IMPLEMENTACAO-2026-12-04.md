# Correções do site e páginas locais de LTA — 04/12/2026

## Escopo implementado

- COR-001: o CSS de campos visíveis sobrescrevia `hidden` no antispam `_honey`, produzindo um campo de 46,5 px em produção. A regra compartilhada `form-controls.css` mantém controles internos ocultos na home e na página de clínicas. Foco dos controles legítimos preservado.
- COR-002: mais de 12 anos de atuação em arquitetura e urbanismo, sem atribuir todo o período à especialidade de saúde. Menções antigas de 11 e 15 anos corrigidas também nos componentes legados.
- COR-003: Consultoria e adequações usa a imagem existente `service-adequacoes`, diferente de Arquitetura para a saúde, com texto alternativo correspondente.
- COR-004: filtro Postos de coleta na home e no portfólio; dois estudos existentes classificados, sem inventar novos clientes.
- COR-005: os seis projetos receberam tipologia, contexto, escopo apresentado e soluções baseadas no material publicado. Contexto também aparece nos cards da home.
- COR-006: apresentação institucional ampliada com operação, fluxos, privacidade, laboratórios e consultoria regulatória. EIV aparece somente como escopo de consultoria aplicável. Nomes de programas de acreditação não foram adicionados, pois não foram fornecidos requisitos efetivamente aplicados. O usuário confirmou em 04/12/2026 que o laudo do Hospital Unimed Americana foi conferido e a divulgação autorizada: reforma e adaptação, LTA deferido em novembro de 2026, 7.406,24 m², Gustavo Stival como responsável técnico pelo projeto. Case incluído na home e nas páginas LTA, com distinção de localização nas outras cidades.
- COR-007: cinco páginas estáticas completas, fora do menu principal, com links na seção Onde atendemos, serviços, página de clínicas e páginas de projetos. Títulos, descrições, canonical, Open Graph, Service, BreadcrumbList, FAQPage e sitemap. O FAQ não pressupõe exibição de resultados enriquecidos pelo Google.

## Páginas

- `/lta-vigilancia-sanitaria-em-americana/`
- `/lta-vigilancia-sanitaria-em-campinas/`
- `/lta-vigilancia-sanitaria-em-sao-paulo/`
- `/lta-vigilancia-sanitaria-em-jundiai/`
- `/lta-vigilancia-sanitaria-em-sorocaba/`

Os conteúdos locais e links oficiais estão em `src/data/lta-cities.json`. Os geradores integram o build para manter HTML e sitemap sincronizados. Sede informada somente em Americana; atendimento nas demais cidades sem endereços fictícios. Sem garantia de deferimento, prazo ou posicionamento.

## Validação

- `npm run build`.
- TypeScript: projetos `tsconfig.app.json` e `tsconfig.node.json`.
- `node scripts/check-project-pages.mjs`: seis projetos, assets, links, canonical e JSON-LD.
- `node scripts/check-lta-pages.mjs`: cinco cidades, títulos distintos, sitemap, links internos, FAQ visível correspondente ao schema e mensagens de contato específicas por cidade.
- Navegador desktop e celular de 390 px: LTA, FAQ de São Paulo, filtro de postos de coleta, ausência de overflow, formulários home/clínicas e imagem de consultoria.
- Antispam após correção: `display:none`, altura zero. Seleção do tipo de projeto por teclado funcionando.
- Mensagem de WhatsApp preparada localmente, sem envio externo. Entrega real de e-mail não testada para evitar disparo de teste ao escritório.

## Indexação e acompanhamento

`robots.txt` permite rastreamento e anuncia o sitemap. As páginas entregam conteúdo HTML completo sem depender de JavaScript. O evento Himetrica `lta_contact_click` registra intenção de contato por canal e página, sem classificar clique como lead enviado.

Consulta ao conector Himetrica em 04/12/2026 retornou `connected:false` para Google Search Console no projeto Stivalarquitetura. O navegador abriu a página pública de apresentação, sem sessão na propriedade. Portanto, não foi possível enviar o sitemap pelo painel, inspecionar URLs ou confirmar indexação. Próximo passo: acessar a propriedade com conta autorizada, enviar `/sitemap.xml`, inspecionar as cinco URLs publicadas e acompanhar consultas, impressões, cliques e contatos. Indexação e posição não são garantidas pela implementação.

Publicação autorizada pelo usuário nas branches `main` dos remotes `origin` (stivalarq) e `production` (stivalarquitetura).
