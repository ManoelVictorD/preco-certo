# Resposta a incidente — preco-certo (baseline A26)

Plano curto para quando uma vulnerabilidade ou incidente for encontrado
neste repositório. O projeto é um PWA 100% local (sem servidor, sem conta,
sem dado enviado): os dados da usuária vivem só no IndexedDB do aparelho
dela. O plano é proporcional a esse escopo.

## 1. Quem age

- **Mantenedor:** Manoel Victor Duarte (victorduarterabelo@gmail.com).
- Reportes chegam por GitHub Security Advisory ou pelo e-mail acima
  (ver `SECURITY.md` — resposta em até 7 dias, correção em até 30 dias).

## 2. Como conter

| Situação | Contenção imediata |
|---|---|
| Segredo commitado por engano | Revogar/girar o segredo no provedor; remover do histórico com `git filter-repo` + force-push via API (nunca só `git revert`); Gitleaks + push protection bloqueiam a reentrada |
| Dependência vulnerável (HIGH/CRITICAL) | Travar a versão no lockfile ou subir para a corrigida; se não houver fix, registrar exceção no THREAT-MODEL (§ "Riscos aceitos") e monitorar o advisory |
| Erro de cálculo (preço errado) | Corrigir a função em `src/lib/` com teste de regressão que reproduz o caso; avisar na release que preços calculados na versão afetada devem ser conferidos |
| Deploy adulterado (Pages/Actions) | Revogar o deploy (novo push do `main` conhecido-bom); revisar os últimos commits e os runs do CI; girar o `GITHUB_TOKEN` se houver suspeita de vazamento |
| Dado da usuária exposto (ex.: texto de WhatsApp com custo) | Não há dado no servidor para vazar — o risco é o texto compartilhado pela própria usuária; orientar na release e, se for o caso, ajustar o texto padrão do compartilhamento |

## 3. Prazos

- **P0 (vazamento de segredo, RCE, preço errado em produção):** conter em até **24 h**.
- **P1 (HIGH/CRITICAL em dependência):** corrigir na próxima janela de trabalho.
- **P2 (demais):** próximo ciclo, com registro no THREAT-MODEL.

## 4. Como comunicar

- Usuárias do app: nota na release + atualização do README/THREAT-MODEL.
- Quem reportou: resposta no canal do reporte (Advisory/e-mail), com
  crédito se desejar, após a correção (divulgação coordenada — ver
  `SECURITY.md`).
- Sem dado de usuário no servidor (o app não envia nada), não há
  notificação de titular (LGPD) a fazer — a não ser que o incidente
  envolva o texto compartilhado pela própria usuária, caso em que a
  orientação vai na nota da release.

## 5. Como registrar

- Post-mortem curto no fim de `docs/THREAT-MODEL.md`: o que aconteceu,
  o que foi feito, o que mudou para não repetir. O CI tem que estar
  verde após a correção (A12) antes de qualquer declaração de resolvido.
