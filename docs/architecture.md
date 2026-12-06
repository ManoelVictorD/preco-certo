# Arquitetura — Preço Certo

> Método em 4 passos (system-design-primer): contexto, containers,
> componentes, decisões/ADRs.

## 1. Contexto

| | |
|---|---|
| **Quem** | Quem vende comida de casa (boleira, marmita, doces) e precifica no achismo |
| **Dor** | Perde dinheiro a cada venda: custo de ingrediente, rendimento por porção e margem não entram na conta |
| **O quê** | Web app/PWA que calcula custo exato por porção, sugere preço com margem e acompanha o lucro dos pedidos |
| **Restrições** | Custo zero; sem conta; sem servidor; offline-first; pt-BR; dados só no aparelho |

O sistema tem um único ator (a vendedora) e nenhum sistema externo em
runtime, exceto o link `wa.me` (aberto no navegador, sem API) e o GitHub Pages
(hospedagem estática).

## 2. Containers

```
Vendedora (navegador / PWA instalado)
  └─ Preço Certo (SPA React + Vite, servida pelo GitHub Pages)
       ├─ Camada de cálculo (pura, sem UI): custo por porção, margem, lucro
       ├─ Camada de dados: Dexie (IndexedDB) — ingredientes, receitas, pedidos
       └─ Service worker (vite-plugin-pwa): cache do app shell + dados locais
Nenhum servidor. Nenhuma rede necessária após o primeiro carregamento.
```

- **Hospedagem:** GitHub Pages (estático, grátis). O deploy é feito por
  GitHub Actions (`.github/workflows/pages.yml`).
- **CI:** GitHub Actions (`.github/workflows/ci.yml`): lint + typecheck +
  testes + build + Gitleaks (histórico completo) + Trivy.
- **Dados:** IndexedDB via Dexie, 3 tabelas (`ingredientes`, `receitas`,
  `pedidos`). Sem migração de esquema na v1 (version 1).

## 3. Componentes

```
src/
├─ lib/
│  ├─ money.ts        # centavos inteiros, formatação BRL, parse de "12,34"
│  ├─ pricing.ts      # funções puras: custo por porção, margem, preço
│  │                   #   sugerido (teto), lucro, totais do pedido, wa.me
│  ├─ schemas.ts      # Zod v4: ingrediente, receita, pedido, margem
│  └─ recipeCost.ts   # ponte banco -> cálculo (resolve ingrediente por id)
├─ db/
│  └─ db.ts           # Dexie: tabelas, addIngredient, seedExampleIfEmpty
├─ components/
│  ├─ ui.tsx              # Card, Button, Field, Stat (design system mínimo)
│  ├─ IngredientForm.tsx  # cadastro de ingrediente (validação Zod)
│  ├─ RecipeForm.tsx      # cadastro de receita + custo ao vivo
│  ├─ MarginSimulator.tsx # margem -> preço sugerido + simulação + wa.me
│  └─ OrdersPanel.tsx     # novo pedido + lista + resumo do dia
├─ pages/ (Ingredientes, Receitas, Precificar, Pedidos)
└─ App.tsx (abas) + main.tsx + index.css (tokens navy/teal/âmbar)
```

Fluxo de dados: formulário → validação (Zod) → cálculo em centavos
(funções puras) → persistência Dexie → `useLiveQuery` re-renderiza. O
cálculo é função pura: mesmas entradas, mesma saída — testável sem navegador.

### Modelo de dados (Dexie)

- `ingredientes`: id, nome, unidadeCompra (`kg`|`L`|`un`), preço pago
  (`priceCents`, centavos), quantidade comprada em unidade-base
  (`purchaseQtyBase`: g/ml/un), criadoEm.
- `receitas`: id, nome, rendimento (`servings`), itens
  (`ingredientId`, `quantityUsedBase`), custo fixo (`fixedCostCents`).
- `pedidos`: id, cliente, itens (`recipeId`, `quantity`,
  `unitPriceCents`), observação, status (`aberto`|`entregue`), criadoEm.
- Derivado (não persistido): `custoPorPorcao = (Σ preço × quantidade usada
  / rendimento) + custoFixo / rendimento`; `preçoSugerido = custoPorPorcao
  / (1 − margem)`, arredondado para cima.

## 4. Decisões (ADRs)

| # | Decisão | Alternativas rejeitadas | Por quê |
|---|---|---|---|
| 1 | Dinheiro em centavos inteiros; mili-centavos nos intermediários | `number` em reais (float) | Float para R$ perde centavos; o erro cai no bolso da usuária |
| 2 | Unidade-base explícita (g/ml/un) em todo cálculo | Guardar "1 kg" e converter na hora de exibir | A conversão na modelagem elimina a classe inteira de erros "comprou kg, usou g" |
| 3 | Preço sugerido com teto (sempre para cima) | Arredondamento para o mais próximo | A margem desejada é um piso: arredondar para baixo venderia abaixo dela |
| 4 | Dexie/IndexedDB, tudo local | Backend + conta (Firebase/Supabase) | Custo zero, offline-first, LGPD por construção: nenhum dado sai do aparelho |
| 5 | Funções puras de cálculo, separadas da UI | Cálculo dentro dos componentes | Testável sem navegador; o teste cobre o dinheiro, não a tela |
| 6 | Zod v4 em toda entrada | Validação ad hoc nos formulários | Um esquema = validação + tipos; rejeita preço negativo, quantidade 0, texto gigante |
| 7 | Tailwind v4 + fontes auto-hospedadas (Fontsource) | Google Fonts em runtime | Offline-first e sem enviar dado a terceiro em runtime |
| 8 | CSP via `<meta>` | Cabeçalhos de segurança no servidor | GitHub Pages não aceita cabeçalho customizado |
| 9 | Sem testes e2e na v1 | Playwright no CI | Vitest cobre a lógica crítica; e2e é roadmap (ver abaixo) |
| 10 | Override `tinypool` → 2.2.0 (npm `overrides`) | Subir Vitest 3 → 4 (o npm 10.9 quebra o grafo de peers do Vitest 4 nesta VM) ou aceitar 2 CVEs críticos | O Vitest 3.2.4 traz `tinypool` 1.1.1, com 2 CVEs críticos de prototype pollution → RCE (CVE-2026-104848, CVE-2026-104849), sem correção na linha 1.x. O override força a linha 2.x corrigida; os 80 testes passam com ela. Reavaliar ao subir o Vitest para a v4+ |

## Próximos passos / Roadmap

### v2 (ordem sugerida)

1. **Exportar/importar backup (JSON)** — os dados vivem no navegador; sem
   backup, trocar de aparelho apaga tudo. Prioridade máxima.
2. **Editar ingrediente/receita** (hoje só criar/excluir).
3. **Foto da receita** (anexo local, sem upload).
4. **Relatório do mês** — lucro por receita e por cliente, exportar CSV.
5. **Testes e2e (Playwright)** — fluxo completo offline no CI.
6. **Lembrete de reprecificar** — quando o preço de um ingrediente muda, as
   receitas que usam ele mostram o novo custo.

### v3 (ideias, a validar com usuárias)

- Controle de estoque mínimo (aviso "o chocolate está acabando").
- Etiqueta de preço para imprimir (a partir da precificação).
- Modo "feira": precificar rápido vários itens em sequência.
- Sincronização opcional entre aparelhos (só com consentimento explícito;
  hoje é fora de escopo de propósito).
