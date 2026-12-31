# SLO e recuperação — Preço Certo

- **Objetivo:** demonstração/serviço disponível e íntegro; orçamento
  de erro mensal de 1% das verificações de uptime (quando há uptime).
- **Detecção:** workflow de uptime/console do CI; falha abre alerta e
  só fecha com recuperação verificada, nunca por silêncio.
- **Recuperação:** rollback pela release anterior (docs/ROLLBACK.md);
  dado local do usuário não é tocado pela recuperação.
- **Revisão:** SLO e orçamento revistos a cada rotação de especialistas.

## Alerta de queima multijanela, decisão de 2026-12-30

Prática N/A neste repositório por superfície inexistente, com decisão e
números em vez de alerta fingido. O aplicativo é PWA local, sem servidor do projeto: são 0 processos residentes e a conta de margem acontece no aparelho de quem vende. A página publicada é estática e a verificação horária mede publicação. Se um dia houver sincronização com servidor, o gatilho é declarar orçamento de erro e alerta multijanela antes de o primeiro dado sair do aparelho. Quando o gatilho
acontecer, o desenho é o do Google SRE Workbook, capítulo 5: queima
acima do limiar na janela longa e na curta ao mesmo tempo, janela curta
perto de um doze avos da longa, chamado imediato só para queima rápida
e tarefa para queima lenta, com precisão, cobertura e tempos de
detecção e rearme medidos.

## Quando chamar uma pessoa (ESP-20, 2026-12-31)

O Preço Certo guarda o custo no aparelho de quem precifica, então
chamar uma pessoa só cabe quando a página publicada não carrega ou
carrega calculando errado, com risco de a confeiteira vender abaixo do
custo no dia seguinte, e houver republicação ou correção ao alcance.
Exemplo que não carregou, aba lenta num aparelho antigo e pedido
apagado pela própria usuária não são plantão: são suporte em horário
normal, porque nenhuma ação de madrugada devolve o que já está no
aparelho dela.
