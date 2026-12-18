# Preço Certo

[![CI](https://github.com/ManoelVictorD/preco-certo/actions/workflows/ci.yml/badge.svg)](https://github.com/ManoelVictorD/preco-certo/actions/workflows/ci.yml)
[![Pages](https://github.com/ManoelVictorD/preco-certo/actions/workflows/pages.yml/badge.svg)](https://github.com/ManoelVictorD/preco-certo/actions/workflows/pages.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-teal.svg)](LICENSE)

**O preço certo de cada porção — para quem vende comida de casa.**

> Use no ar: **https://manoelvictord.github.io/preco-certo/** · também instalável como app (PWA) no celular.

## A dor

Quem vende comida de casa — boleira, marmita, doces — precifica no achismo: soma o preço da compra na cabeça, chuta a margem e descobre no fim do mês que vendeu no prejuízo. O custo do ingrediente muda a cada compra, o rendimento por porção nunca entra na conta e a margem é um palpite.

O **Preço Certo** resolve isso em 3 passos: cadastre o que comprou (com o preço pago), monte a receita (com as quantidades por porção) e receba o custo exato por porção, o preço sugerido com a margem que você quer e o lucro de cada pedido. Tudo offline, em pt-BR, sem conta e sem pagar nada.

## O que a v1 faz

- **Biblioteca de ingredientes** — nome, unidade de compra (kg, L, un), preço pago e quantidade comprada. O app converte tudo para a unidade-base (g, ml, un): comprou 1 kg e usou 80 g, o custo é de 80 g.
- **Receitas** — ingredientes + quantidades por porção + custo fixo rateado (gás, energia, embalagem). O custo por porção aparece ao vivo, antes de salvar.
- **Precificação** — margem desejada (%) → preço sugerido, arredondado sempre **para cima** (você nunca vende abaixo da margem por causa de arredondamento). Simulação "e se eu vender a R$ X, quanto lucro?".
- **Pedidos** — cliente, itens e quantidades; lucro do pedido e lucro do dia.
- **Compartilhar no WhatsApp** — link `wa.me` com o preço, o custo e o lucro pré-preenchidos (sem API, sem conta).
- **PWA instalável e offline-first** — instale na tela inicial e use na cozinha sem internet. Todos os dados ficam no aparelho (IndexedDB); nada é enviado para servidor nenhum.

## Exemplo verificado à mão

Brigadeiro gourmet — 20 porções, custo fixo de R$ 3,00 (gás + embalagem):

| Ingrediente | Preço pago | Usado na receita | Custo na receita |
|---|---|---|---|
| Leite condensado | R$ 6,50 / 395 g | 395 g | R$ 6,50 |
| Chocolate em pó 50% | R$ 18,90 / 200 g | 40 g | R$ 3,78 |
| Manteiga sem sal | R$ 12,90 / 200 g | 20 g | R$ 1,29 |
| Granulado | R$ 9,90 / 500 g | 100 g | R$ 1,98 |
| **Total de ingredientes** | | | **R$ 13,55** |

Custo por porção = (R$ 13,55 + R$ 3,00) ÷ 20 = **R$ 0,83**.
Preço sugerido com margem de 30% = R$ 0,83 ÷ (1 − 0,30) = R$ 1,19 (arredondado para cima).
Lucro por porção = **R$ 0,36**. Um pedido de 10 unidades a R$ 1,50 lucra R$ 6,70.

Esse exemplo é o botão **"Carregar exemplo (brigadeiro)"** do app e está coberto por testes automatizados (`src/lib/__tests__/pricing.test.ts`).

## Como rodar em 5 minutos

```bash
git clone https://github.com/ManoelVictorD/preco-certo.git
cd preco-certo
npm install
npm run dev      # abre em http://localhost:5173
```

Outros comandos:

```bash
npm test         # 80 testes (Vitest + Testing Library)
npm run lint     # ESLint
npm run build    # typecheck + build de produção (gera o PWA em dist/)
```

Requer Node 20.19+ (CI usa Node 20).

## Stack

| Peça | Escolha | Por quê |
|---|---|---|
| Front-end | React 19 + TypeScript + Vite | Padrão do programa; tipagem pega erro de cálculo em compilação |
| Estilo | Tailwind CSS v4 | Utilitário; identidade navy `#0A1628` / teal `#00D4B8` / âmbar `#FFB020` |
| Dados locais | Dexie (IndexedDB) | Offline de verdade; dados no aparelho da usuária |
| Validação | Zod v4 | Esquemas compartilhados entre formulário e cálculo |
| PWA | vite-plugin-pwa | Manifest + service worker + ícones; `autoUpdate` |
| Testes | Vitest + Testing Library | Lógica de cálculo pura e testável sem navegador |
| Hospedagem | GitHub Pages | Grátis; site estático; CSP via `<meta>` |

## Regras de cálculo (as que protegem o bolso)

1. **Dinheiro em centavos inteiros, sempre.** Nenhum cálculo usa float para R$. Custos intermediários usam "mili-centavos" inteiros e o arredondamento só acontece no resultado final.
2. **Conversão explícita de unidade.** Toda quantidade é convertida para a unidade-base (g/ml/un) antes do cálculo.
3. **Preço sugerido arredondado para cima, nunca para baixo.**
4. **Cálculo em funções puras** (`src/lib/pricing.ts`, `src/lib/money.ts`) — testáveis sem navegador.

## Checklist manual (PWA)

1. Abra o site, toque em "Carregar exemplo (brigadeiro)" e vá à aba **Precificar** — o custo deve ser R$ 0,83 e o preço sugerido (30%) R$ 1,19.
2. Instale o app na tela inicial (menu do navegador → "Instalar app" / "Adicionar à tela inicial").
3. Ative o modo avião e recarregue: o app continua funcionando.
4. Crie uma receita, feche o app e reabra: os dados continuam lá.
5. Na aba Precificar, toque em "Compartilhar preço no WhatsApp" — o WhatsApp abre com o texto certo.

## Capturas de tela

_A adicionar após a primeira publicação no Pages._

## Fora da v1 (de propósito)

Multiusuário/login, controle de estoque, pagamento (Pix/cartão), rota de entrega, sincronização em nuvem, impressão de etiqueta. Ver o roadmap em [`docs/architecture.md`](docs/architecture.md).

## Segurança

- Nenhum dado sai do aparelho: sem servidor, sem analytics, sem rastreador.
- Validação Zod em toda entrada; React sem `dangerouslySetInnerHTML`; sem `eval`.
- CSP via `<meta>` no `index.html`.
- Dependabot + `npm audit` no CI; Gitleaks com varredura de histórico completo; Trivy nas dependências.
- Modelo de ameaça em [`docs/THREAT-MODEL.md`](docs/THREAT-MODEL.md). Para reportar uma vulnerabilidade, veja [`SECURITY.md`](SECURITY.md).
- **Canary token (A49):** tripwire de detecção — https://canarytokens.com/terms/stuff/fxr8jgkgsgcod0wccko8te17u/post.jsp — se alguém acessar essa URL, um alerta vai para o e-mail de monitoramento do mantenedor.
## Próximos passos / Roadmap (v2)

A v1 é a versão recomendada; as expansões abaixo já estão definidas e documentadas (sem promessa de prazo):

- **Exportar/importar backup (JSON)** — os dados vivem no navegador; sem backup, trocar de aparelho apaga tudo. Prioridade máxima.
- **Editar ingrediente/receita** (hoje só criar/excluir).
- **Foto da receita** (anexo local, sem upload).
- **Relatório do mês** — lucro por receita e por cliente, exportar CSV.
- **Testes e2e (Playwright)** — fluxo completo offline no CI.
- **Lembrete de reprecificar** — quando o preço de um ingrediente muda, as receitas que usam ele mostram o novo custo.

Detalhes em [`docs/architecture.md`](docs/architecture.md).

## Licença

MIT — veja [`LICENSE`](LICENSE).


Matriz de camadas de testes (baseline A65): [docs/MATRIZ-TESTES.md](docs/MATRIZ-TESTES.md).

## Como usar

```bash
npm ci --ignore-scripts
npm run dev
```

Testes: rode a suíte do repositório antes de qualquer mudança (comando no `package.json`/CI). Contribuição: veja `CONTRIBUTING.md`.
