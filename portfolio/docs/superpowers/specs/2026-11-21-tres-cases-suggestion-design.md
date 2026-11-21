# Três cases: Suggestion, do Figma ao React — design

Data: 21 nov 2026 · Status: **aguardando aprovação do Breno** · Fonte: `Case-3_Design-system-e-IA.pdf` (caminho A, escolhido pelo Breno)

## Intenção e porquê
Substituir os projetos de exemplo do portfólio por três cases ligados por um único padrão, **"sugestão automática com confirmação humana"**, mostrado em dois produtos conceituais e extraído para um design system pequeno e real. Mercado-alvo: Product Designer mid-level na Europa, com prova de design systems, prototipação em código e uso declarado de IA (evidências do PDF: relatório Maňák 2026, pesquisa Figma 2026, vagas Ebury/Lodgify/Mercadona).

Os 3 cases:
1. **Case 1 — ferramenta financeira (desktop 1440, responsivo até 1024).** Operação de contas a pagar resolve faturas sem pedido de compra correspondente. O sistema sugere o pedido mais provável; a pessoa aceita, edita ou descarta. Tela-chave D4: detalhe da exceção.
2. **Case 2 — checkout (mobile 390, responsivo até desktop).** Etapa de endereço em que o sistema sugere a correção de um endereço digitado (ex.: código postal que não bate com a cidade). Tela-chave M2. Ações: usar sugestão / manter o meu.
3. **Case 3 — "One pattern, two products".** Design system com biblioteca Figma (13 páginas), tokens Figma→JSON→CSS, 10 componentes React+TypeScript com Storybook, padrão Suggestion (6 regras, variantes inline/card, 7 estados), demos C1 e C2 (as telas D4 e M2), acessibilidade testada, pseudo-localização e página de case.

## Metas
- Tudo roda localmente e é verificável: `npm run build`, testes, axe, Storybook.
- Os Cases 1 e 2 são construídos **com** os componentes do Case 3 (a ordem de escrita segue o PDF: Case 2 → 1 → 3; a ordem de código é tokens → componentes → demos).
- Página de cada case em inglês, 800–1.100 palavras, 8–10 imagens, links ao vivo (estrutura da seção 11 do PDF para o Case 3; template existente do site para os Cases 1–2).
- Declaração específica de IA no Case 3 (o que Claude gerou, o que foi reescrito, bug introduzido e como foi pego, decisões do Breno).

## Não-metas e anti-metas
- Sem dados reais, sem cliente, sem alegar adoção, conversão ou conformidade WCAG total. "Sistema real para produtos conceituais" é o enquadramento.
- **Nada de números inventados:** teste com 5 pessoas, taxa de sucesso, VoiceOver/NVDA, feedback de devs ficam como **"a validar"** no case até o Breno executá-los. O relatório axe e os testes automáticos são reais porque eu os rodo.
- Não é biblioteca publicada em npm nem suíte completa; 10 componentes, sem mais.
- Nenhum commit, push, deploy ou publicação sem aprovação do Breno.

## Restrições
- Next.js neste repositório tem mudanças incompatíveis (AGENTS.md): consultar `node_modules/next/dist/docs/` antes de mexer em rotas.
- Repositório no exFAT (`core.fileMode false`); build pesado pode ser lento.
- Breno usa o computador: trabalho só por terminal/arquivos e Figma via API; sem controlar mouse/teclado nem abrir janelas à força.
- Memória do projeto diz para não reativar cases antigos (Taskroom, Relay etc.) e `/work` hoje mostra 4 exemplos com `noindex`.

## Abordagens consideradas
- **A (escolhida pelo Breno):** seguir o PDF literalmente; Cases 1 e 2 passam a ser ferramenta financeira e checkout. Custo: o trio anterior (Handover, First Payment, One Pattern de formulário) sai do plano e eu defino os briefs dos Cases 1–2 a partir do PDF.
- B: manter Handover/First Payment e adaptar o padrão. Descartada.
- C: híbrido. Descartada.

## Decisões de como construir (minhas, ajustáveis)
1. **Local do código:** nova pasta `portfolio/suggestion-ds/` (Vite + React + TS + Storybook, isolada do app Next), pronta para virar repositório público depois. Não toca `design-system/` nem `fieldops-ds/` existentes.
2. **Tokens:** fonte única `tokens/tokens.json` → script gera `tokens.css`. Primitivos + semânticos (`text/primary`, `surface/raised`, `border/focus`, `status/danger`…), escala 4px, 3–4 níveis de raio/borda/sombra, densidade compacta e confortável. Paleta alinhada ao portfólio (neutro Pedra + acento Terracotta) para as demos parecerem nativas. O mesmo JSON é empurrado para variables no Figma.
3. **Figma:** arquivo novo "Suggestion DS" criado via Figma MCP (variables + 13 páginas F1–F13, uma por componente F3–F12 e F13 do padrão). Na página do case digo exatamente em que direção os tokens fluíram e onde Figma e código divergiram.
4. **API do Suggestion:** um componente único com `variant="inline"|"card"` e estado explícito (`loading | suggested | lowConfidence | accepted | dismissed | error | none`). Rótulo fixo "Automatic suggestion". Aceitar gera toast com "Undo". Trade-off documentado contra dois componentes separados.
5. **Acessibilidade:** `@storybook/addon-a11y` + `vitest-axe`/jest-axe nos componentes; navegação por teclado como checklist manual; Dialog com foco preso/retorno; toast anunciado via `aria-live`; status nunca só por cor; alvos ≥24px (44px no mobile).
6. **i18n:** textos fora dos componentes; história de pseudo-localização (+30–40%) e exemplos EN/ES/FR/PT.
7. **Demos no portfólio:** C1 (D4) e C2 (M2) viram rotas leves em `/work/<slug>/demo` ou iframe do Storybook estático; decidir na etapa do plano conforme o tamanho do build. Dados em JSON, rotulados como exemplo.
8. **Páginas no site:** os 3 cases entram em `/work`; os 4 exemplos (Harbor, Waypoint, Atlas, Tessera) saem das listagens públicas para não competir com os cases reais (dados mantidos em arquivo, reversível). Páginas em inglês; rotas `/fr` ficam com aviso "case disponível em inglês" (minha escolha para conter escopo).
9. **Cases 1 e 2 (briefs que eu defino a partir do PDF):** Case 1 = 4 telas desktop (D1 fila de exceções, D2 filtros/lote, D3 fatura, D4 detalhe com Suggestion); Case 2 = 4 telas mobile (M1 carrinho, M2 endereço com Suggestion, M3 pagamento, M4 confirmação). Só D4 e M2 são código funcional; as demais entram como telas no Figma.

## Etapas (checkpoints de aprovação)
1. Tokens + 10 componentes + testes + Storybook (verificável por build).
2. Padrão Suggestion + demos C1/C2 + pseudo-localização.
3. Figma: variables e 13 páginas.
4. Páginas dos 3 cases no site + imagens (screenshots via Playwright headless, sem tocar na sua tela).
5. **Revisão sua** → só então commit/PR/publicação.

## O que fica para o executor
Nomes finais de componentes, detalhe visual dos estados, copy dos cases (rascunho por mim, tom editorial do site), geração das imagens. Itens que dependem de você: teste com 5 pessoas, VoiceOver/NVDA, feedback de devs, aprovação do texto de "IA no processo".
