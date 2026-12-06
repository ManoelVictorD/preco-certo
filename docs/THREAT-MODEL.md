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
5. **@vitest/mocker — MEDIUM (GHSA-82fw-gwwq-j7x9 e GHSA-qxg6-89mg-rqv8).**
   Path Traversal / injeção de mock no vitest 3.2.6 (faixa >= 2.1.0,
   < 4.1.11); o fix exige vitest 4.1.12 (major). Aceito por enquanto: é
   devDependency (só roda nos testes, nunca no site nem no build de
   produção) e o audit bloqueante é só alta/crítica, então não trava o
   CI. Revisitar quando o vitest 4.x for avaliado.
6. **Advisories MEDIUM/LOW transitórios de dev (glob, minimatch).** Afetam
   só a toolchain de build/teste, nunca o bundle; os fixes exigem majors
   transitórios. Aceito: o audit bloqueante (high+) passa; acompanhamento
   pelo Dependabot.
