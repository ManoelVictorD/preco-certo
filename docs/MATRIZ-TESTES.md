# Matriz de camadas de testes — preco-certo (baseline A65, regra 36)

Auditoria quíntupla 14/12/2026. Todas as camadas da matriz canônica
(`matriz-camadas-testes.md`) consideradas: evidência automatizada, ou N/A
justificado por superfície inexistente (nunca por improbabilidade), ou GAP
nomeado com dono e prazo. Camada com GAP não é conformidade declarada.

| Camada | Estado | Evidência / motivo do N/A / GAP |
|---|---|---|
| Unidade | evidência | suíte em src/components/__tests__/IngredientForm.test.tsx (+5 arquivos) rodando no CI |
| Componente | evidência | testes de componente/módulo na suíte do CI |
| Integração | evidência | testes de integração/fluxo na suíte do CI |
| Contrato/API | evidência | schema/validação de entrada testados na suíte |
| Sistema | evidência | fluxo completo exercitado pela suíte + demo publicada |
| E2E/UI | evidência | navegador real no CI (console silencioso A39/E2E) |
| Acessibilidade | evidência | axe-core 4.14.1 via scripts/elevacao-ui.mjs no CI (job elevacao), teto ratchet 0 violação(ões) critical/serious (zero) |
| Visual/regressão | evidência | visual-regression desktop 1280x800 contra baseline versionada tests/visual-regression/baseline.png (scripts/elevacao-ui.mjs, diff máx 2%, animações desligadas, canvas mascarado) + snapshot estrutural na suíte; atualização de baseline só com revisão visual registrada |
| Performance | evidência | performance budget em scripts/elevacao-ui.json: 622000 bytes / 30000ms (medido 497333 bytes na elevação + margem), estouro reprova o CI (job elevacao) |
| Carga | evidência | teste novo ESP-14 2026-12-21 em tests/esp14-qa.test.ts rodando no CI: carga sustentada local com p95 e erro medidos sobre o artefato servido localmente |
| Estresse | evidência | teste novo ESP-14 2026-12-21 em tests/esp14-qa.test.ts rodando no CI: estresse além da carga esperada sem erro 5xx sobre o artefato servido localmente |
| Soak | evidência | teste novo ESP-14 2026-12-21 em tests/esp14-qa.test.ts rodando no CI: soak repetido com memória limitada sobre o artefato servido localmente |
| Spike | evidência | teste novo ESP-14 2026-12-21 em tests/esp14-qa.test.ts rodando no CI: pico súbito simultâneo e recuperação sobre o artefato servido localmente |
| Segurança SAST | evidência | CodeQL/Semgrep bloqueante no CI (A3/A19) |
| Segurança DAST | evidência | OWASP ZAP baseline no CI (A43) |
| Segurança IAST | N/A | sem runtime instrumentável em produção (sem servidor hospedado próprio) |
| SCA | evidência | SCA + Dependabot + SBOM no CI (A2/A25) |
| Secret scan | evidência | Gitleaks + TruffleHog bloqueantes (A1/A42/A51) |
| Fuzz | evidência | fuzz de parsers/entradas no CI (A46) |
| Pentest | evidência | suite adversarial executando no CI: src/lib/__tests__/adversarial.test.ts + ZAP DAST no CI |
| Mutação | evidência | mutação dirigida scripts/mutation-check.mjs (3 mutantes nomeados no módulo crítico, break 100%), job elevacao do CI + workflow mutacao.yml semanal; próxima subida: ampliar mutantes/módulos |
| Property-based | evidência | teste novo ESP-14 2026-12-21 em tests/esp14-qa.test.ts rodando no CI: propriedades com semente fixa: invariantes de dados, links internos, ids únicos e roundtrip de formatação pt-BR |
| Snapshot | evidência | snapshot estrutural da página na suíte (elevacao.test.ts, __snapshots__ versionado) + baseline visual PNG versionada; snapshot local sincronizado com .git/HEAD conferido contra o remoto (A90) |
| Compatibilidade | evidência | matriz de versões no CI |
| Dispositivo | evidência | teste novo ESP-14 2026-12-21 em tests/esp14-qa.test.ts rodando no CI: viewport, breakpoints/fluid no CSS e alvo de toque da página principal |
| Responsivo | evidência | teste novo ESP-14 2026-12-21 em tests/esp14-qa.test.ts rodando no CI: viewport, breakpoints/fluid no CSS e alvo de toque da página principal |
| Offline/PWA | N/A | produto não é PWA instalável (sem manifest/service worker) e não promete uso offline; falha de rede tratada na camada de caos/resiliência quando há fetch |
| Migração/dados | N/A | sem banco, sem estado persistido e sem dataset versionado: nada a migrar; entrada é validada na borda a cada uso |
| Backup/restore | N/A | sem dado de usuário persistido para restaurar; fonte é o repositório e rollback é por commit (docs/ROLLBACK.md) |
| Caos/resiliência | evidência | timeout/retry/fail-closed testados (A10/A22) |
| Observabilidade | evidência | uptime/health/log sem PII (A11/A28) |
| Aceitação/UAT | evidência | critérios e demo no README; revisão do Manoel pós-publicação |
| Regressão | evidência | suíte completa a cada push/PR no CI |
| Smoke/sanidade | evidência | uptime/smoke pós-deploy (A28) |
| Exploratório | evidência | sessão exploratória da auditoria quíntupla 14/12/2026 (frentes 1–5, cético A54) |
| i18n | evidência | teste novo ESP-14 2026-12-21 em tests/esp14-qa.test.ts rodando no CI: locale pt-BR (moeda/data/fuso America/Sao_Paulo), lang e charset da página |
| Usabilidade | evidência | interface demo testável (regra 20) |
| Conformidade LGPD | evidência | THREAT-MODEL + minimização (B7/catálogo linha 29) |
| Firmware/HIL | N/A | sem firmware/hardware |

GAPs abertos nesta data: nenhum (resolução ESP-14 2026-12-21; ver seção abaixo).

## Elevação onda 7 — 16/12/2026 (piso v2.28 A81–A90, regras 46–48, F61–F71)

- Coverage (A82): @vitest/coverage-v8, medido statements/branches/functions/lines
  37,55/39,69/25,60/39,32, thresholds ratchet [37, 39, 25, 39] na config do Vitest; CI roda
  `npm run test:coverage`. Meta de subida: 90/85/90/90.
- Mutação (A83), axe (A84), visual (A85) e performance (A86): comandos nas
  linhas da matriz acima; tudo ferramenta real que reprova no CI, nunca menção.
- Frescor de dados (A87): N/A por superfície inexistente: sem arquivos de dados externos que envelhecem (dados sintéticos/versionados no código); detector piso-frescor-dados N/A.
- innerHTML (A88): nenhuma atribuição dinâmica em src (confirmado no remoto;
  guarda automatizada em elevacao.test.ts reprova innerHTML/eval novo).
- Monolito de UI (A89): nenhum arquivo de UI >800 linhas (guarda na suíte);
  nenhuma extração/mudança de interface nesta onda (pausa de design 10:26).
- Snapshot local (A90): clone com .git em ~/workspace/github-repos/preco-certo,
  HEAD conferido contra o remoto após o push.
- Restante honesto: GAPs anteriores fora do piso (ex.: property-based,
  pentest, dispositivo) seguem nomeados com dono/prazo nas linhas acima.
- Correção CI 16/12 (não-visual): visual-regression reprovou no runner
  (diff 3,439% > 2%, scrollbar/hinting do Chrome do runner × baseline
  local). Script endurecido (hide-scrollbars, font-render-hinting=none,
  disable-lcd-text, escala 1, colorScheme light, document.fonts.ready),
  baseline regenerada com revisão visual registrada (mesma UI, só
  determinismo de captura), diff local 0,000%, axe 0 graves.
- Correção CI 16/12, HEAD de design 0ffef92 (não-visual):
  visual-regression diff 4,499% (UI nova × baseline anterior);
  baseline regenerada sobre a UI atual com revisão visual registrada,
  script já endurecido, sem tocar interface; diff local 0,000%, axe 0.

## Resolução ESP-14 QA — 2026-12-21 (ordem do Manoel: tudo integral)

Linhas GAP fechadas nesta passada: 12 (8 com teste novo executando no CI, 1 com evidência real já existente citada na linha, 3 N/A justificado por superfície inexistente). Nenhuma linha virou evidência sem teste executando ou artefato/job citado.
