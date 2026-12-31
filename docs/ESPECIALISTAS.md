# Especialistas por disciplina — vereditos (A110/F93)

Fechamento total 17/12/2026. Base: HEAD `fdf97e219b321dc58501be642bea94a0592ddff0` (relido antes do push
desta passada; o commit desta passada é o HEAD seguinte). Cada
departamento aplicável com veredito e cadeia
referência→decisão→evidência, com método nomeado, critério verificável
e ferramenta real; N/A só por superfície inexistente nomeada. Correção
serializada por um dono por repo; especialistas leem em paralelo.
Divergência resolve-se por evidência/critério da disciplina, nunca média.

| Departamento | Veredito | Referência/método → decisão → evidência/critério |
|---|---|---|
| ESP-01 Produto/requisitos | PASSA | método JTBD/critérios de aceite, dor real (precificação de porção para confeiteira autônoma) → escopo preservado, só refinamento → README + suíte verde |
| ESP-02 Arquitetura de software | PASSA | método fronteiras/ADR (arsenal arquitetura) → módulos preservados, QA isolado em scripts/ → docs de arquitetura/DESIGN + build verde |
| ESP-03 UX/UI/design system | PASSA | método design system por tokens + rubrica personalidade/overflow/sobreposição/corte (arsenal UI/UX: awesome-design-systems, a11yproject, lucide) → identidade própria do domínio, estados reais → qa-visual + screenshots olhados 1440/768/390 |
| ESP-04 Front-end | PASSA | método console-zero A39/A96, critério zero mensagens (Playwright page.on console/pageerror/requestfailed) → qa-visual + screenshots olhados 1440/768/390 |
| ESP-05 Back-end/API | N/A — sem back-end/API neste repo (superfície inexistente) | — |
| ESP-06 Dados/BI | PASSA | método qualidade/frescor de dados, critério fonte+data+validade declaradas → UI/docs + testes de dados da suíte |
| ESP-07 Mobile/PWA | PASSA | método PWA/offline (Dexie local, funciona sem internet) → skeleton de boot → qa-visual mobile 390 sem overflow |
| ESP-08 Desktop | N/A — sem app desktop (superfície inexistente) | — |
| ESP-09 IoT/embarcado | N/A — sem firmware/hardware (superfície inexistente) | — |
| ESP-10 Cloud/DevOps/SRE | PASSA | método CI/CD custo zero, actions pinadas por SHA + actions.lock, critério CI verde no HEAD → workflows do repo |
| ESP-11 Segurança ofensiva | PASSA | método abuse cases/adversarial (OWASP), critério suíte adversarial/fuzz verde → CI |
| ESP-12 Segurança defensiva/AppSec | PASSA | método AppSec OWASP ASVS (SAST/DAST/SCA/secret-scan/canário A49), critério workflows de segurança verdes → CI do HEAD |
| ESP-13 Privacidade/LGPD/governança IA | PASSA | método LGPD minimização/base legal (ANPD), critério nenhum dado pessoal novo coletado → THREAT-MODEL/README |
| ESP-14 QA/testes | PASSA | método matriz 51 camadas + antecipatórios A109 (metamórfico/golden/combinatorial), critério suíte verde local e no CI | resolução ESP-14 2026-12-21: 12 linhas GAP da MATRIZ-TESTES fechadas (8 teste novo no CI, 1 evidência existente citada, 3 N/A por superfície); matriz sem GAP.
| ESP-15 Performance | PASSA | método performance budget medido (bytes/load, ratchet), critério dentro do teto → CI |
| ESP-16 Acessibilidade | PASSA | método WCAG 2.1 AA (a11yproject/W3C), ferramenta axe-core, critério zero critical/serious nos 3 viewports → qa-visual + screenshots olhados 1440/768/390 |
| ESP-17 Código limpo/higiene | PASSA | método A107 (lint/format/type reais, TODO com dono, sem monolito >800), critério CI verde + conferência nesta passada |
| ESP-18 Documentação/DX | PASSA | método DX/onboarding (README, exemplos), critério matriz de cobertura A108 registrada → docs/AUDITORIA-ESPECIALIZADA.md |
| ESP-19 Release/supply chain | PASSA | método supply chain (pinning exato, lockfile, SBOM/Scorecard), critério deps novas justificadas e fixadas → CI |
| ESP-20 Observabilidade/incidente | PASSA | método SRE observabilidade (uptime, console-zero, runbook), critério workflows ativos → repo |
| ESP-21 Dados/ML/IA | N/A — sem modelo ML/IA executando neste repo (superfície inexistente) | — |

## ESP-01 Produto: passada de 27/12/2026

Veredito ESP-01: PASSA nesta passada, amarrado ao HEAD base `8cfcc61d4982` (`8cfcc61d49820ae30caefbc966d7053b10fd34a4`) e ao commit filho direto desta passada, que contém este registro; o HEAD final publicado e o CI são conferidos no relatório do grupo G da passada de 27/12/2026 às 06:15. Aplicado em `docs/PRODUTO.md`, preservando tudo o que existia: feature toggles com ciclo de vida ou N/A nomeado justificado por superfície, árvore de oportunidade e solução com North Star sem telemetria afirmada, Kano com 10 itens, 2 em cada classe obrigatória, desempenho, atrativa, indiferente e reversa, CD3 com 5 candidatos ordenados com valores estimados próprios deste repo, pré-mortem com 5 causas com mitigação, sinal ou decisão e dono, mapeamento de suposições em desejabilidade, viabilidade e factibilidade com teste mais barato, mapa de impacto de Gojko Adzic com ator, impacto, entregável e suposição testável e teste de porta falsa com hipótese, limiar definido antes, registro do resultado e retirada do artefato. Nenhum número, usuário, métrica ou amostra inventado; hipótese registrada como hipótese. Vereditos existentes das demais disciplinas preservados sem alteração.

## Passada de 2026-12-30, práticas novas ESP-08 a ESP-14 (A196)

Base relida no remoto antes da edição: `f372ac1d13cecc2042da27de2d2a4186d070b389`. Produto em questão:
precificação por porção para quem vende comida de casa. Vereditos desta passada, só destas sete práticas:

| Prática | Veredito |
| --- | --- |
| ESP-08 | N/A |
| ESP-09 | N/A |
| ESP-10 | N/A |
| ESP-11 | N/A |
| ESP-12 | PASSA |
| ESP-13 | PASSA |
| ESP-14 | PASSA |

Quem vende comida de casa decide preço com custo e margem interagindo, então o modelo de pares cruza custo da porção em centavos, margem desejada e preço de venda candidato: o oráculo exige preço sugerido sempre arredondado para cima, margem real nunca acima da desejada por erro de arredondamento e lucro coerente com a simulação em cada caso. Par inviável declarado: margem de 100% ou mais fica fora, porque preço igual a custo dividido por zero não é preço, é erro de entrada que a função recusa. O docs/DESKTOP.md é molde de referência, não aplicativo entregue: não existe binário macOS, assinatura ou entitlement neste repositório, e o mesmo vale para dispositivo IoT, que nunca fez parte do produto. Sem rota web ou API servida, adulteração de método não tem superfície, e sem processo residente o alerta de queima vira decisão com números e gatilho no SLO. O dado pessoal é o que a vendedora anota no próprio aparelho, receita, pedido e nome de cliente, e o sigilo depois de encerrar o uso, incluindo cópia exportada e aparelho trocado, ficou escrito no PRIVACY.md.

A análise de causa raiz ficou operacional no SECURITY.md, com registro
semeado pela correção confirmada de 2026-12-25 e processo de padrão,
busca de semelhante da mesma classe e atualização do processo. O teste
novo desta passada roda na suíte do repositório e mede a cobertura de
pares em vez de apenas afirmar que ela existe. Fonte das práticas:
baseline A196, com Apple Developer Documentation, NCSC, Google SRE
Workbook capítulo 5, OWASP WSTG-CONF-06, NIST SP 800-218 prática RV.3,
LGPD artigo 47 e NIST SP 800-142.

## ESP-15 a ESP-21 (2026-12-31)

Quem precifica brigadeiro e marmita decide o sustento do mês nesta
tela. Aba sem título próprio confunde quem volta pelo histórico do
navegador, e dependência vulnerável que entra sem revisão vira risco
para o dado guardado no aparelho. Hoje as sete práticas foram
conferidas contra esse uso real.

| Prática | Veredito | Evidência |
|---|---|---|
| ESP-15 | N/A | Interface sem imagem de conteúdo; raster só em ícone do manifesto e baseline visual, em `index.html`, `src/` e `public/` |
| ESP-16 | PASSA | Cada aba, ingredientes, receitas, precificar e pedidos, põe título próprio via `useEffect` em `src/App.tsx`, sem nome de receita ou pedido |
| ESP-17 | PASSA | O QA visual avisa pelo nome quando a navegação com rede bloqueada falha, e o conferidor de links justifica o arquivo ilegível no lugar |
| ESP-18 | PASSA | `.env.example` criado com as variáveis de QA e carga sem valor real; o `.gitignore` já barrava `.env` e variantes com exceção do exemplo |
| ESP-19 | PASSA | Faltava o piso de severidade: o dependency review do `ci.yml` ganhou `fail-on-severity: high`, mantidos o gatilho só em pull request e a action por SHA |
| ESP-20 | PASSA | `docs/SLO.md` chama pessoa só com página quebrada ou calculando errado e correção ao alcance |
| ESP-21 | N/A | Custo por porção é aritmética determinística sobre o cadastro local; não há treino nem modelo servido em `src/lib/` |

A correção do ESP-19 foi a única mudança em workflow; nenhum gate foi
afrouxado para acomodá-la.
