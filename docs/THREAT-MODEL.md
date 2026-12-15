# Modelo de ameaça — Preço Certo

> Método: ativos → atacantes → controles. Revisar a cada mudança de escopo.

## Ativos (o que precisa de proteção)

| Ativo | Valor | Onde vive |
|---|---|---|
| Dados da usuária (ingredientes, receitas, pedidos, clientes) | Alto — é o negócio dela: custos, preços e clientes | IndexedDB do navegador, só no aparelho |
| Integridade do cálculo (custo, margem, preço sugerido) | Alto — um cálculo errado faz a usuária vender no prejuízo | `src/lib/pricing.ts` + `src/lib/money.ts` (funções puras, testadas) |
| Código e pipeline (repo, CI, Pages) | Médio — adulteração no deploy atinge todas as usuárias | GitHub (repo, Actions, Pages) |
| Disponibilidade offline | Médio — o app precisa funcionar na cozinha sem internet | Service worker + cache do app shell |

## O que NÃO existe aqui (e por quê isso é um controle)

Não há servidor, conta, login, senha, pagamento, nem dado enviado para
terceiros. Não há segredo no código, no log ou no histórico. Essa ausência é
deliberada: a maior parte das superfícies de ataque de um SaaS comum
simplesmente não existe neste projeto.

## Atacantes e cenários

| Atacante / cenário | Como atacaria | Probabilidade | Impacto |
|---|---|---|---|
| Extensão maliciosa ou XSS no navegador da usuária | Ler/alterar dados do IndexedDB | Baixa (exige comprometer o navegador) | Alto |
| Dependência comprometida (supply chain) | Código malicioso num pacote npm | Baixa–média | Alto |
| Erro de cálculo (não é ataque, é o maior risco real) | Arredondamento, conversão de unidade ou margem errada | Média (é onde projetos assim falham) | Alto (prejuízo por venda) |
| Adulteração do deploy (Pages/Actions) | Commit malicioso ou Action comprometida | Baixa | Alto |
| Perda de dados pela usuária | Limpar dados do navegador sem backup | Alta | Médio |
| Compartilhamento no WhatsApp | O texto do preço contém custo e lucro — se enviado ao cliente errado, expõe a margem | Média | Baixo–médio |
| iOS/Safari: limite de armazenamento | IndexedDB apagado pelo sistema sob pressão de espaço | Baixa–média | Médio |

## Controles

| Camada | Controle |
|---|---|
| Cálculo | Centavos inteiros (nunca float para R$); mili-centavos nos intermediários; preço sugerido com teto; 80 testes automatizados, incluindo o exemplo do brigadeiro verificado à mão |
| Entrada | Validação Zod em todo formulário (números ≥ 0, texto com limite); `inputMode` adequado; sem `eval`, sem `dangerouslySetInnerHTML` |
| Navegador | CSP via `<meta>` (`default-src 'self'`; tudo `'self'`); `Referrer-Policy: strict-origin-when-cross-origin` via `<meta>`; sem script/fonte/imagem de terceiros em runtime; o link `wa.me` é só navegação (não consta no `connect-src`) |
| Dependências | Lockfile versionado; Dependabot (npm + Actions); `npm audit` no CI; Trivy (HIGH/CRITICAL) no CI |
| Segredos | Nenhum segredo existe no projeto; Gitleaks com varredura de histórico completo no CI (bloqueante) |
| Pipeline | CI com checkout de profundidade total (para o Gitleaks); deploy do Pages só via workflow com permissão mínima (`contents: read`, `pages: write`, `id-token: write`); branch `main` protegida (status checks obrigatórios do CI — lint+testes+build, Gitleaks, Trivy, Semgrep, CodeQL — sem exigência de PR; force-push e deleção bloqueados) |
| Privacidade | Sem analytics, sem rastreador; fontes auto-hospedadas (sem Google Fonts em runtime); link `wa.me` só abre o WhatsApp — nada é enviado sem a usuária tocar |
| Dados | Backup/exportação é o item 1 do roadmap (hoje a mitigação é o aviso no README + SECURITY.md) |
| Acessibilidade | Labels em todos os inputs, contraste ≥ 4.5:1 (teal/âmbar sobre navy), navegação por teclado, `role="alert"`/`role="status"`, skip link, `prefers-reduced-motion` |

## Riscos aceitos (registrados, não ignorados)

1. **Sem backup na v1.** Limpar os dados do navegador apaga tudo. Mitigação:
   aviso no README/SECURITY.md; correção: exportar/importar JSON (roadmap v2).
2. **Texto do WhatsApp expõe custo e margem.** A usuária compartilha
   conscientemente; o texto mostra custo e lucro. Mitigação: o texto é
   visível antes de enviar (é o próprio WhatsApp); considerar na v2 um modo
   "só preço" sem o custo.
3. **iOS pode apagar o IndexedDB sob pressão de espaço.** Fora do controle
   do app. Mitigação: mesmo backup da v2.
4. **Trivy só cobre dependências conhecidas.** Zero-day em dependência não é
   detectado. Mitigação: Dependabot contínuo + poucas dependências diretas.
5. **@vitest/mocker — CORRIGIDO em 07/12/2026 (correção da baseline v2.3).**
   Path Traversal / injeção de mock (GHSA-82fw-gwwq-j7x9 e GHSA-qxg6-89mg-rqv8).
   O vitest subiu de 3.2.6 para 4.1.12 (fix ≥ 4.1.11/4.1.12) com
   `@vitest/coverage-v8` 4.1.12; 80 testes + lint + typecheck + build
   verificados localmente antes do envio. O vitest 5.1.2 foi avaliado e
   descartado: quebra o typecheck (`toBeInTheDocument` não tipado com
   `@testing-library/jest-dom` 6.9.1). Aguardar re-verificação do Dependabot
   após o push (alertas #1, #2 e #3 devem fechar).
6. **Advisories MEDIUM transitórios de dev (glob, minimatch) — abertos.**
   glob 11.1.0 (GHSA-c6wh-w8c3-cv3g) e minimatch 10.2.6 (GHSA-g3hv-75wg-m249
   e GHSA-c859-jr93-m5j4), via `vite-plugin-pwa` 1.2.0 → `workbox-build`
   7.4.1 (só a toolchain de build/teste, nunca o bundle). Os fixes exigem
   glob 14.0.6 e minimatch 11.0.8, que só chegam com um major do
   `workbox-build`/`vite-plugin-pwa` que ainda não existe. Aceito: o audit
   bloqueante (high+) passa; acompanhamento pelo Dependabot. Gatilho de
   revisita: major do `vite-plugin-pwa`/`workbox-build` que arraste os
   transitórios. Prazo máximo: 31/12/2026 (revisão mensal da baseline).
   (Inclui GHSA-3g3m-2fjr-6pw4, que o Dependabot não abriu como alerta; o
   Scorecard/OSV o lista.)

## Conformidade — baseline v2.1 (pente fino final 2026-12-06)

Verificação item a item (A1–A28 + §3) em 2026-12-06. Itens com
ressalva documentada abaixo; o restante passa sem ressalva.

- **Scorecard (A18):** workflow verde; checks abaixo de 10 em 06/12/2026:
  - Maintained 0 — repositório criado há menos de 90 dias; resolve sozinho com o tempo.
  - CodeReview 0 — 0 changesets aprovados por revisão; por decisão (A15: sem exigência de PR, para não quebrar push via API/bot).
  - Fuzzing 0 — N/A: site estático, sem alvo fuzzável (sem servidor nem parser de rede).
  - CIIBestPractices 0 — selo OpenSSF Best Practices não solicitado (P2, processo externo; avaliar depois).
  - PinnedDependencies 8 — `pip install semgrep` sem hash (o Scorecard exige hash); todas as Actions estão fixadas por SHA (A17). Melhoria P2: avaliar instalação do Semgrep com hash.
  - SAST 9 — 14 de 16 commits cobertos por SAST (commits anteriores à entrada do SAST); sobe sozinho com novos commits.
  - Vulnerabilities 4 — 6 advisories MEDIUM abertos (vitest/mocker, glob, minimatch), documentados em "Riscos aceitos" acima; sobe quando os majors forem avaliados.
- **SBOM (A25):** sem releases no GitHub — o deploy é o build do Pages
  a partir do lockfile versionado, que lista todas as dependências com
  versão e hash de integridade (é o inventário de componentes do artefato
  publicado). Sem artefato de release para anexar SBOM; motivo registrado.
- **Plano de incidente (A26):** ver `SECURITY.md`, seção "Resposta a
  incidente" (quem, conter, prazo, comunicar, registrar).
- **Domínio (A27):** N/A — o projeto não tem domínio próprio (publicado
  no subdomínio padrão do GitHub Pages).
- **Monitoramento (A28):** workflow `.github/workflows/uptime.yml`
  (diário, 07:00 BRT) verifica HTTP 200 do site publicado; falha do run
  notifica o dono do repositório. Alertas do GitHub (Dependabot, code
  scanning, secret scanning) ativos.
- **Padrões não-provedor + validity checks (A5):** tentativa de habilitar
  via API em 06/12/2026 retornou HTTP 200 sem alterar os status
  (continuam `disabled`) — não há padrão customizado definido, então não
  há o que verificar; reavaliar via interface do GitHub se um padrão
  customizado for criado.

## Correção — baseline v2.3 (2026-12-07)

- **A34 (`actions.lock`):** lockfile gerado + job `lockfile` no CI
  (`gh actions-lock --verify`); `zizmor` 1.33.1 no CI (job `zizmor`,
  action `zizmorcore/zizmor-action` v0.9.2 fixada por SHA) e local — 0
  achados após as correções (`persist-credentials: false` em todos os
  checkouts; permissões do Pages no nível do job).
- **A21 (teste adversário):** suíte em `src/lib/__tests__/adversarial.test.ts`
  (37 vetores) + `docs/TESTE-ADVERSARIO.md`, executada localmente.
- **A26 (plano de incidente):** `docs/INCIDENT-RESPONSE.md` criado.
- **A25 (SBOM):** job `sbom` no CI (`npm sbom`, CycloneDX, artefato
  `sbom-cyclonedx`).
- **Dependabot MEDIUM:** vitest 3.2.6 → 4.1.12 (alertas #1–#3, ver item 5
  de "Riscos aceitos"); glob/minimatch via `workbox-build` permanecem
  (ver item 6).
- **Scorecard (A18) — re-verificado 2026-12-07:** re-run do Scorecard
  (run 47821204719, 12:32 UTC) concluído com sucesso sobre o HEAD
  e2d602c3. Os alertas de 06/12/2026 NÃO eram detecção desatualizada —
  foram atualizados pelo novo scan e permanecem abertos com o motivo
  real: SAST 9 (14 de 16 commits cobertos por SAST — os 2 restantes são
  anteriores à entrada do SAST; sobe sozinho com novos commits),
  Vulnerabilities 6 (4 advisories MEDIUM: glob/minimatch, ver item 6 de
  "Riscos aceitos" — inclui o GHSA-3g3m-2fjr-6pw4, que o Dependabot não
  abriu como alerta), PinnedDependencies 9 (`pipx install semgrep`
  sem hash no `ci.yml:93`; todas as Actions estão fixadas por SHA —
  melhoria: instalar o Semgrep com hash fixo, via requirements com
  `--require-hashes` ou imagem Docker fixada por digest), Fuzzing 0,
  CIIBestPractices 0, Maintained 0 e CodeReview 0 (estruturais — ver
  seção v2.1 acima). Nenhum deles é bloqueante: o workflow do Scorecard
  está presente e verde (A18), e as causas estão documentadas aqui.
- **Dependabot:** ignorado o major do `eslint` (≥ 10) em
  `.github/dependabot.yml` — o `@typescript-eslint` 8.x não suporta o
  ESLint 10 (o PR #10 do Dependabot quebrava o Lint); revisitar quando
  sair o `@typescript-eslint` compatível.

## Canary token (A49)

- **Status: PLANTADA 11/12/2026.** URL: https://canarytokens.com/terms/stuff/fxr8jgkgsgcod0wccko8te17u/post.jsp — alerta para victorduarterabelo@gmail.com (tipo URL, nunca credencial).
- **Como foi plantada:** token do tipo URL gerado em canarytokens.org em 11/12/2026, com o memo `preco-certo-readme`; URL colada no README (seção Segurança) e registrada aqui.
- **Gatilho de revisita:** se o alerta não chegar num teste de disparo, revisar o token no canarytokens.org.
- **NUNCA plantar canary do tipo credencial** (chave falsa): ela tripularia o A1 (Gitleaks) e enfraqueceria a detecção de segredos reais.

- **A46 (fuzzing):** N/A registrado na auditoria integral de 13/12/2026 — PWA local offline; entrada é formulário validado por schema (Zod), sem parser de arquivo nem chamada de rede com dado do usuário. Se entrar parser de arquivo, descompactação ou API com dado externo, o fuzzing em CI vira obrigatório na mesma passada.

> Cópia histórica. Modelo canônico: [`../THREAT-MODEL.md`](../THREAT-MODEL.md) (15/12/2026).
