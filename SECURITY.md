# Política de segurança

## Reportar uma vulnerabilidade

**Não abra uma issue pública** para reportar uma vulnerabilidade de segurança.

Reporte de forma privada em [GitHub Security Advisories](https://github.com/ManoelVictorD/preco-certo/security/advisories/new)
("Report a vulnerability"). Descreva o problema, os passos para reproduzir e,
se possível, o impacto.

## O que acontece depois

1. Confirmamos o recebimento em até 5 dias úteis.
2. Investigamos, corrigimos e publicamos a correção com crédito a quem reportou
   (se desejar).
3. Divulgamos a correção no CHANGELOG e, quando aplicável, em um advisory do
   GitHub.

## Escopo

Este projeto é um PWA 100% local: não há servidor, conta, nem dado pessoal
trafegando. O escopo de segurança cobre o código do app, suas dependências e
o pipeline de CI (incluindo o deploy no GitHub Pages).

## Boas práticas para quem usa o app

- Os dados ficam no navegador do aparelho. Limpar os dados do navegador apaga
  ingredientes, receitas e pedidos — faça backup exportando suas receitas
  (recurso previsto no roadmap) antes de trocar de aparelho.
- O app nunca pede senha, Pix ou dado de pagamento: qualquer tela que peça isso
  não é o Preço Certo.

## Resposta a incidente

Se uma vulnerabilidade ou incidente for encontrado neste projeto:

1. **Quem age:** o mantenedor (Manoel Victor Duarte) — reporte privado
   conforme a seção acima; nada é divulgado antes da correção.
2. **Conter:** remover ou neutralizar a causa (reverter o commit, corrigir a
   dependência, invalidar o que houver); se houver segredo exposto, revogar
   e trocar imediatamente.
3. **Prazo:** vulnerabilidade crítica em até 24h; alta em até 7 dias;
   demais conforme a severidade (resposta ao reporte em até 5 dias úteis).
4. **Comunicar:** avisar quem usa o projeto (CHANGELOG/README/advisory do
   GitHub) quando houver impacto em quem usa.
5. **Registrar:** anotar o ocorrido e a correção no THREAT-MODEL
   (`docs/THREAT-MODEL.md`) — o que aconteceu, o que foi feito e o que
   impede que aconteça de novo.

## Análise de causa raiz de vulnerabilidade (SSDF RV.3), 2026-12-30

Registro vivo deste repositório. Toda vulnerabilidade confirmada entra
aqui com sintoma, causa raiz além do sintoma, correção, busca de
semelhante da mesma classe no restante do código e mudança de processo
quando a causa puder voltar. As causas são relidas em conjunto a cada
rotação de especialistas em busca de padrão, e padrão encontrado vira
trava mecânica ou item de checklist, nunca só recomendação.

Primeiro registro, confirmado em 2026-12-25 no commit
`3b69989`: verificadores do repositório abriam URL sem restringir
o esquema, alerta dynamic-urllib. Causa raiz: o código de verificação
confiava na URL de entrada e não tinha lista de esquemas permitidos,
porque nasceu como ferramenta interna e a fronteira de confiança não foi
nomeada. Correção: abridor restrito a HTTP e HTTPS. Busca de semelhante
nesta passada: varredura de abridores de URL e chamadas de rede em
scripts e src, sem outro abridor irrestrito encontrado. Processo
atualizado: verificador novo que busca rede declara esquemas permitidos
antes da primeira requisição.
