# Três cases Suggestion — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Construir o design system Suggestion (Figma → tokens → 10 componentes React/TS → Storybook), as demos C1 (fatura, desktop) e C2 (endereço, mobile) e as páginas dos 3 cases no portfólio, tudo local e sem publicar.

**Architecture:** Pacote isolado `portfolio/suggestion-ds/` (Vite + React + TS + Storybook + Vitest) com `tokens/tokens.json` como fonte única. O site Next lê um módulo de dados novo `src/lib/portfolioCases3.js` e reaproveita `CaseContent`/`WorkContent`. Telas D4 e M2 existem no DS (`src/demo/`) e são expostas no site como rota de demo ou iframe do Storybook estático.

**Tech Stack:** React 19, TypeScript, Vite, Storybook (addon-a11y), Vitest + Testing Library + vitest-axe, Next 16 (site existente), Playwright (screenshots headless), Figma MCP.

**Spec:** `docs/superpowers/specs/2026-11-21-tres-cases-suggestion-design.md` (fonte do produto: `~/Descargas/Case-3_Design-system-e-IA.pdf`)

## Global Constraints
- Nada de commit em `main`, push, PR, deploy ou publicação sem aprovação do Breno; trabalhar na branch local `feat/suggestion-cases`. Onde o skill pediria "commit", o plano usa **checkpoint** (`git status` limpo de erros, sem commit) até o Breno liberar.
- Não usar mouse/teclado do usuário nem abrir janelas; Playwright só headless; Figma só via MCP.
- Next.js deste repo tem mudanças incompatíveis: antes de mexer em rotas ler `node_modules/next/dist/docs/` (AGENTS.md).
- Repo em exFAT: `git config core.fileMode false`, `core.symlinks false`; `npm install` do DS pode ser lento.
- Rótulo fixo do padrão: **"Automatic suggestion"**. Estados: `loading | suggested | lowConfidence | accepted | dismissed | error | none`. Variantes: `inline | card`. Densidade: `compact | comfortable`.
- Escala de espaçamento 4px: 4, 8, 12, 16, 24, 32, 48, 64. Tipografia 6–7 tamanhos. 3–4 níveis de raio/borda/sombra.
- WCAG 2.1 AA (2.2 AA onde der): contraste texto ≥ 4,5:1 (grande ≥ 3:1), bordas/ícones de controle ≥ 3:1, alvos ≥ 24×24 (44×44 mobile), status nunca só por cor.
- Dados das demos fictícios, em JSON, rotulados como exemplo. Textos de UI fora dos componentes.
- Nenhum número de teste/usabilidade/leitor de tela inventado: usar o texto "To be validated" até o Breno executar. Relatório axe e testes automáticos devem ser reais.
- Páginas dos cases em inglês, 800–1.100 palavras (Case 3), 8–10 imagens; `/fr` mostra aviso "case available in English".

## Review Focus
- `Suggestion` sem alternativa clara → estado `none` renderiza como estado normal (sem alerta de erro). Teste na Task 4.
- Duplo clique em "Accept" aplica uma vez; "Undo" restaura o valor original exato. Task 4.
- Descartar e depois pedir nova sugestão não reaplica a descartada silenciosamente. Task 4.
- Textos +40% (pseudo-localização) e 320 px de largura não geram scroll horizontal nem corte de ação. Task 6.
- `Dialog`: Esc fecha, foco volta ao botão de origem, foco não escapa com Tab/Shift+Tab. Task 3.
- `prefers-reduced-motion` desliga transições de toast/skeleton. Task 3.
- Endereço sem código postal ou com acentos/ES-PT-FR (ç, ñ, é) não quebra a comparação original × sugerido. Task 5.

---

## File Structure
- `suggestion-ds/tokens/tokens.json` (fonte) · `scripts/build-tokens.mjs` → `src/tokens.css`
- `suggestion-ds/src/components/<Name>/<Name>.tsx|.css|.stories.tsx|.test.tsx` (10 componentes)
- `suggestion-ds/src/patterns/Suggestion/` (tipos, hook `useSuggestion`, componente)
- `suggestion-ds/src/demo/InvoiceMatch.tsx`, `AddressStep.tsx`, `data/*.json`
- `suggestion-ds/src/i18n/{en,es,fr,pt}.json`, `pseudo.ts`
- `suggestion-ds/docs/` (a11y-report.json, manual-checklist.md, validation-protocol.md, ia-notes.md) · `suggestion-ds/README.md`
- Site: `src/lib/portfolioCases3.js`, edições em `src/lib/exampleProjects.js`, `WorkContent.jsx`, `HomeContent.jsx`, rotas `src/app/(en)/work/[slug]`, `src/app/fr/work/[slug]`, `public/images/cases/`

---

### Task 1: Scaffold do DS e pipeline de tokens
**Files:** Create `suggestion-ds/{package.json,tsconfig.json,vite.config.ts,.storybook/*,tokens/tokens.json,scripts/build-tokens.mjs,src/tokens.css,tests/tokens.test.ts}`
**Interfaces:** Produces `npm run tokens` (gera `src/tokens.css`), `npm test`, `npm run storybook`, `npm run build-storybook`; variáveis CSS `--color-text-primary`, `--color-surface-raised`, `--color-border-focus`, `--color-status-danger`, `--space-{1..8}`, `--radius-{sm,md,lg}`, `--shadow-{1,2,3}`, `--density-*`.
- [ ] Step 1: Teste `tokens.test.ts`: após `buildTokens(json)` existem as 5 variáveis acima e nenhum componente-token referencia primitivo (`--color-neutral-*`) fora de `tokens.css`; falha antes do script existir.
- [ ] Step 2: Rodar `npm test` → FAIL.
- [ ] Step 3: Implementar `buildTokens(json: TokensJson): string` em `scripts/build-tokens.mjs`; `tokens.json` com primitivos (neutros Pedra + acento Terracotta + vermelho/âmbar/verde) e semânticos light/dark; contrastes anotados em `$description`.
- [ ] Step 4: `npm test` → PASS; `npm run build-storybook` abre sem erro.
- [ ] Step 5: Checkpoint.

### Task 2: Button, TextField, Select, Checkbox/Radio
**Files:** `src/components/{Button,TextField,Select,Checkbox,Radio}/…` (tsx, css, stories, test)
**Interfaces:** `Button({variant:'primary'|'secondary'|'ghost'|'danger', loading?, ...ButtonHTMLAttributes})`; `TextField({label, help?, error?, prefix?, suffix?, ...InputHTMLAttributes})`; `Select({label, options:{value,label}[], error?, ...})`; `Checkbox({label, indeterminate?, error?})`; `Radio` idem. Todos aceitam `density`.
- [ ] Step 1: Para cada componente, testes: sem violações `axe`; label associado; erro via `aria-describedby`+`aria-invalid`; Button `loading` define `aria-busy` e bloqueia clique; Checkbox indeterminate expõe `aria-checked="mixed"`.
- [ ] Step 2: Rodar → FAIL. Step 3: Implementar com tokens semânticos apenas. Step 4: Rodar → PASS; histórias com todos os estados (hover/foco/disabled/loading/erro).
- [ ] Step 5: Checkpoint.

### Task 3: Badge, DataTable, InlineAlert+Toast, Dialog, EmptyState
**Interfaces:** `Badge({tone:'neutral'|'info'|'warning'|'danger'|'success', children})` (sempre com texto); `DataTable<T>({columns, rows, sortable?, selectable?, expandedRow?, loading?, empty?})`; `InlineAlert({tone, title?, children})`; `ToastProvider` + `useToast(): {show({tone,message,undo?:()=>void})}` com região `aria-live="polite"`; `Dialog({open, onClose, title, destructive?, children, returnFocusTo?})`; `EmptyState({title, description?, action?})`.
- [ ] Step 1: Testes: Dialog — Esc chama `onClose`, foco inicial dentro, Tab/Shift+Tab ciclam, foco volta ao elemento de origem; Toast — mensagem em `aria-live`, "Undo" chama callback, `prefers-reduced-motion` remove transição (media query mockada); DataTable — ordenação altera ordem e `aria-sort`, seleção em lote, vazia e carregando; todos sem violações axe.
- [ ] Step 2: FAIL. Step 3: Implementar (Dialog sobre `<dialog>` ou trap manual, escolher o que passa nos testes). Step 4: PASS + histórias.
- [ ] Step 5: Checkpoint.

### Task 4: Padrão Suggestion (componente 10)
**Files:** `src/patterns/Suggestion/{types.ts,useSuggestion.ts,Suggestion.tsx,Suggestion.css,Suggestion.stories.tsx,Suggestion.test.tsx}`
**Interfaces:** `type SuggestionState = 'loading'|'suggested'|'lowConfidence'|'accepted'|'dismissed'|'error'|'none'`; `Suggestion<T>({variant:'inline'|'card', state, suggestion?:{value:T; evidence:{label:string; original?:string; suggested?:string}[]; confidence:number}, onAccept(value:T), onEdit?(value:T), onDismiss(), onUndo(), onRetry?()})`; `useSuggestion<T>({fetcher:(signal)=>Promise<Result<T>>, original:T, minConfidence:number}) → {state, suggestion, accept, dismiss, undo, retry}`.
- [ ] Step 1: Testes (um por regra): (1) nunca aplica sozinha — `onAccept` só após clique; (2) evidência sempre visível quando `suggested`; (3) Dismiss e Accept têm o mesmo peso de foco/alvo; (4) após accept, `undo` restaura `original` exato; (5) `none` renderiza sem `role="alert"`; (6) texto "Automatic suggestion" presente em todos os estados exceto `none`. Mais Review Focus: duplo clique em Accept chama `onAccept` uma vez; dismiss→retry não reaplica descartada; `lowConfidence` mostra aviso e exige confirmação extra; axe limpo nos 7 estados × 2 variantes.
- [ ] Step 2: FAIL. Step 3: Implementar hook + componente (confiança < `minConfidence` → `lowConfidence`; sem candidato → `none`). Step 4: PASS; história com grade de todos estados/variantes/densidades.
- [ ] Step 5: Checkpoint.

### Task 5: Demos C1 (InvoiceMatch D4) e C2 (AddressStep M2)
**Files:** `src/demo/{InvoiceMatch.tsx,AddressStep.tsx,data/invoices.json,data/addresses.json}`, testes `*.test.tsx`
**Interfaces:** `InvoiceMatch({invoiceId:string})` usa `Suggestion` variante `card`, `DataTable`, `Badge`, `Dialog` (confirmar descarte), `Toast` com undo; `AddressStep({initial:Address})` usa `Suggestion` variante `inline`, `TextField`, `Select`, `Button`. `compareAddress(original:Address, suggested:Address): {field:keyof Address; original:string; suggested:string}[]`.
- [ ] Step 1: Testes: `compareAddress` destaca só campos que diferem e é estável com acentos (ç, ñ, é) e código postal ausente; InvoiceMatch D4 — sem sugestão (limite excedido) é estado normal e a pessoa escolhe manualmente; aceitar mostra toast com Undo; AddressStep — "Use suggestion"/"Keep mine" ambos disponíveis e preservam foco; viewport 390 sem scroll horizontal (teste de layout via Playwright na Task 10).
- [ ] Step 2: FAIL. Step 3: Implementar; dados JSON com aviso "Example data". Step 4: PASS; histórias "Demo/C1" e "Demo/C2".
- [ ] Step 5: Checkpoint.

### Task 6: i18n e pseudo-localização
**Interfaces:** `t(key:string, locale:'en'|'es'|'fr'|'pt'|'pseudo'): string`; `pseudoLocalize(text:string, expansion=0.35): string` (acentua vogais, envolve em `[ ]`, expande ~30–40%).
- [ ] Step 1: Teste: `pseudoLocalize('Accept')` ≥ 1,3× o comprimento, preserva placeholders `{name}`; todas as chaves de `en.json` existem em es/fr/pt.
- [ ] Step 2: FAIL. Step 3: Implementar; história "Pseudo-localization" com antes/depois dos demos; decorator de locale no Storybook.
- [ ] Step 4: PASS; capturar manualmente (Task 10) 320 px sem corte de ação.
- [ ] Step 5: Checkpoint.

### Task 7: Acessibilidade — relatório e checklist
**Files:** `scripts/a11y-report.mjs`, `docs/a11y-report.json`, `docs/manual-checklist.md`, `docs/validation-protocol.md`
- [ ] Step 1: Script roda axe sobre todas as histórias (Playwright headless contra `build-storybook`) e grava `{story, violations:[{id,impact,nodes}]}`.
- [ ] Step 2: Rodar; corrigir cada violação; rodar de novo e registrar números reais "encontrados / corrigidos" no JSON.
- [ ] Step 3: `manual-checklist.md`: teclado (itens marcáveis) e leitor de tela (VoiceOver/NVDA em 2 componentes) todos como `[ ] To be validated`; `validation-protocol.md`: roteiro do teste com 5 pessoas na demo C2 (entendem que é sugestão? conseguem recusar?) com tabela vazia de resultados.
- [ ] Step 4: Checkpoint.

### Task 8: Figma (variables + 13 páginas)
**Files:** `docs/figma-links.md`
- [ ] Step 1: Carregar skills `figma:figma-use` e `figma:figma-generate-library`; `create_new_file` "Suggestion DS" e `create_session`.
- [ ] Step 2: Criar variables a partir de `tokens.json` (primitivos, semânticos, densidade); páginas F1 Overview, F2 Foundations (contraste anotado), F3–F12 uma por componente (anatomia, variantes, estados, do/don't), F13 padrão Suggestion (6 regras, uso nos Cases 1 e 2, bordas).
- [ ] Step 3: Conferir com `get_metadata`/`get_screenshot` que há 13 páginas e que as variables batem com o JSON; registrar a URL e onde Figma e código divergiram em `docs/figma-links.md`.
- [ ] Step 4: Checkpoint.

### Task 9: Site — dados, rotas e listagens
**Files:** Create `src/lib/portfolioCases3.js`, `tests/unit/portfolioCases3.test.js`; Modify `src/lib/exampleProjects.js`, `src/components/site/WorkContent.jsx`, `HomeContent.jsx`, `src/app/(en)/work/[slug]/page.jsx`, `src/app/fr/work/[slug]/page.jsx`
**Interfaces:** `getPortfolioCases(lang): Case[]` e `getPortfolioCase(slug, lang): Case|undefined`; slugs `invoice-exceptions`, `address-correction`, `one-pattern-two-products`; `Case` tem a forma de `exampleProjects` (title, headline, sector, summary, snapshot, sections, cover) + `demoHref?`, `storybookHref?`, `githubHref?` e `status: 'concept'`. `EXAMPLE_SLUGS` deixa de aparecer nas listagens públicas (dados mantidos).
- [ ] Step 1: Ler `node_modules/next/dist/docs/` sobre `generateStaticParams`/metadata; escrever testes: 3 casos, slugs únicos, nenhum campo contém "TODO"/"Lorem"; `robots` index permitido apenas para os 3 cases; fr devolve aviso em inglês.
- [ ] Step 2: FAIL. Step 3: Implementar módulo e trocar a fonte de `WorkContent`/`HomeContent`/rotas; selo "Conceptual project" em vez de "Example project".
- [ ] Step 4: `npm run test:unit` e `npm run lint` PASS; `npm run build` PASS.
- [ ] Step 5: Checkpoint.

### Task 10: Conteúdo dos cases e imagens
**Files:** `src/lib/portfolioCases3.js` (textos), `public/images/cases/*.png`, `suggestion-ds/docs/ia-notes.md`, `scripts/capture-case-images.mjs`
- [ ] Step 1: Redigir os 3 textos em inglês (tom editorial do site): Cases 1–2 no template existente; Case 3 na estrutura da seção 11 do PDF (topo, resultado primeiro, problema de sistema, padrão, fundamentos, decisões 3–5, acessibilidade e idiomas, validação, reflexão). Números só dos relatórios reais; validação humana marcada "To be validated".
- [ ] Step 2: Seção "AI in the process" em `ia-notes.md` com o que de fato ocorreu nesta sessão (o que Claude gerou, o que foi reescrito, bugs introduzidos e pegos nos testes, decisões do Breno). Marcar como **rascunho para o Breno aprovar**.
- [ ] Step 3: Script Playwright headless captura 8–10 imagens (Suggestion desktop+mobile lado a lado, grade de estados, pipeline de tokens, pseudo-loc antes/depois, demos) em 1440 e 390; verificar sem scroll horizontal em 390 e 320.
- [ ] Step 4: `npm run test:a11y` do site e `npm run build` PASS.
- [ ] Step 5: Checkpoint.

### Task 11: README, revisão final e entrega para aprovação
**Files:** `suggestion-ds/README.md` (inglês: como rodar, decisões, limites)
- [ ] Step 1: README com pipeline Figma → JSON → CSS → componente, trade-offs (10 componentes, tokens semânticos, API única, CSS próprio, divergências Figma×código).
- [ ] Step 2: Rodar tudo: `npm test` e `npm run build-storybook` em `suggestion-ds`; `lint`, `test:unit`, `build` no site; servir local e capturar screenshots para o Breno.
- [ ] Step 3: Revisão final do diff (checar nenhuma afirmação de adoção/medição) e resumo para o Breno com o que falta ele executar: teste com 5 pessoas, VoiceOver/NVDA, texto de IA, aprovação para commit, repositório público, Vercel/Storybook.
- [ ] Step 4: **Parar e pedir aprovação** antes de qualquer commit, push ou deploy.

---
## Self-review
- Spec: tokens/Figma (T1, T8), 10 componentes (T2–T4), demos (T5), i18n (T6), a11y (T7), site/exemplos/fr (T9), páginas/imagens/IA (T10), README/publicação sob aprovação (T11). Cobertos.
- Tipos: `SuggestionState`, `Suggestion` props e `compareAddress` definidos em T4/T5 e usados apenas com essas assinaturas.
- Fora do escopo por aprovação: repositório público, Vercel e Storybook publicado (T11).
