# Produto — Preço Certo

Preço certo por porção para quem vende comida de casa — custo exato, margem e preço sugerido, offline, em pt-BR. PWA.

## Persona
Quem sente a dor que este projeto resolve, no contexto de uso real
descrito no README. Sem persona inventada além do uso documentado.

## Métrica de sucesso
A tarefa principal conclui sem erro e sem vazamento: suíte verde,
console limpo, demonstração abrindo e fluxo principal executável de
ponta a ponta por um usuário novo seguindo o "Como usar".

## Critérios de aceite
- Fluxo principal funciona como documentado, com estados de erro claros.
- Nenhum dado sai do dispositivo/serviço sem necessidade declarada
  (ver PRIVACY.md quando aplicável).
- Acessível por teclado, com foco visível e movimento reduzido.
- Regressão coberta por teste automatizado no CI.

## ESP-01 Produto: práticas vigentes (passada de 27/12/2026)

Registro de produto sem número inventado: hipótese aparece como hipótese, sem amostra, usuário ou métrica afirmada. Medição é local quando existir, sem telemetria de terceiros.

### Feature toggles com ciclo de vida

Fonte: Hodgson e Fowler, Feature Toggles. Todo toggle admitido tem tipo, dono, prazo ou condição de remoção e teste nos dois estados; experimento só liga com hipótese e métrica de guarda registradas antes.

N/A nomeado: feature toggles de experimento ou lançamento não se aplicam porque a superfície é PWA local e offline, sem servidor, sem conta e sem variação por usuário, com dados só no aparelho em IndexedDB. Variação legítima aqui é a margem desejada e o custo fixo rateado, definidos pela própria pessoa à vista na conta, nunca experimento escondido sobre preço de comida. Se um dia houver servidor ou experimento, o toggle nasce com tipo, dono, remoção e teste nos dois estados, e nunca sobre o arredondamento para cima do preço sugerido.

### Árvore de oportunidade e solução (OST)

North Star (definição registrada, sem telemetria afirmada): porções precificadas com custo exato por porção e preço sugerido na margem desejada, a partir do preço pago no ingrediente e do rendimento da receita, sem vender abaixo da margem por arredondamento. Definição registrada sem telemetria coletada hoje; medição local quando existir, como hipótese de instrumentação futura, sem inventar dado.

Oportunidades a partir da dor real:
- quem vende comida de casa precifica no achismo e descobre o prejuízo no fim do mês
- custo do ingrediente muda a cada compra e a conta da cabeça não acompanha
- rendimento por porção nunca entra na conta do preço
- margem é palpite e o arredondamento come o lucro em silêncio

Soluções comparadas:

| Solução | Decisão | Motivo |
|---|---|---|
| ingrediente, receita e margem em três passos com custo ao vivo | adotada | custo por porção aparece antes de salvar, offline e sem conta |
| planilha de custo para preencher na mão | descartada | conversão de unidade e rendimento são o erro que o app remove |
| preço médio de mercado sugerido sem a compra da pessoa | descartada | custo real é o preço pago na compra dela |
| loja com pagamento e entrega dentro do app | descartada | precificar é o escopo, vender acontece no canal dela |

Hipótese e teste de suposição com limiar antes de construir: custo por porção ao vivo enquanto monta a receita faz a pessoa corrigir o preço antes de vender no prejuízo. Teste: receita fictícia de brigadeiro com compra declarada; limiar hipotético de nomear custo por porção e preço sugerido sem conta fora do app. Sem amostra coletada.

### Kano (hipótese, sem amostra)

Classificação hipotética nas classes obrigatória, desempenho, atrativa, indiferente e reversa, sem questionário aplicado e sem coeficiente inventado. Regra de decisão: obrigatória incompleta reprova lançamento; indiferente e reversa só permanecem ou são recusadas com a justificativa registrada.

| Funcionalidade | Classe Kano | Justificativa |
|---|---|---|
| conversão para unidade-base do que foi comprado e do que foi usado | obrigatória | comprou 1 kg e usou 80 g, o custo é de 80 g |
| preço sugerido arredondado sempre para cima | obrigatória | nunca vender abaixo da margem por arredondamento |
| custo por porção ao vivo antes de salvar a receita | desempenho | quanto mais cedo o custo aparece, mais cedo o preço corrige |
| custo fixo rateado de gás, energia e embalagem na receita | desempenho | custo escondido fora da conta vira prejuízo no fim do mês |
| simulação de lucro vendendo a um preço escolhido | atrativa | responde e se eu vender a tanto sem refazer a conta |
| lucro do pedido e lucro do dia | atrativa | fecha o dia com número, não com sensação |
| tema visual do app | indiferente | não muda custo nem margem; justificativa registrada |
| exportar a receita em imagem | indiferente | compartilhar no WhatsApp resolve; mantida só se custo baixo |
| sugerir preço abaixo do custo para vender mais | reversa | prejuízo disfarçado de estratégia; recusada |
| enviar custo e margem para servidor de terceiro | reversa | dado do negócio fica no aparelho; recusada |

### CD3: custo de atraso dividido pela duração

Custo de atraso por semana em ordem de grandeza declarada como estimativa de produto deste repo, unidade relativa própria, sem dado financeiro medido e sem padrão numérico reaproveitado de outro repo. Duração até resultado utilizável em semanas, também estimada. Fila ordenada da maior para a menor razão; dependência obrigatória e item de data fixa não são substituídos pela razão.

| Item candidato | Custo de atraso por semana (estimativa) | Duração até utilizável (semanas, estimativa) | CD3 |
|---|---:|---:|---:|
| aviso quando o ingrediente encarece e a receita sai da margem | 9 | 1 | 9,00 |
| lista de compras da semana a partir dos pedidos | 8 | 1,5 | 5,33 |
| exemplo trabalhado de marmita fictícia do cadastro ao pedido | 4,5 | 1 | 4,50 |
| comparação de margem entre receitas do cardápio | 6,5 | 1,5 | 4,33 |
| histórico de preço pago por ingrediente | 5 | 2 | 2,50 |

### Pré-mortem

Premissa: daqui a um ano o produto fracassou de forma espetacular e pública. Causas plausíveis específicas, cada uma convertida em mitigação, sinal de alerta precoce ou decisão registrada, com dono:

- Causa: preço do ingrediente muda e a receita antiga continua precificando. Resposta: sinal precoce: data da compra ao lado do custo; decisão: compra nova atualiza a receita com aviso; dono: mantenedor.
- Causa: custo fixo esquecido faz a margem parecer maior que a real. Resposta: mitigação: custo fixo rateado pedido na montagem da receita; dono: mantenedor.
- Causa: dados no aparelho se perdem na troca de celular. Resposta: decisão: exportação de backup entra antes de qualquer feature nova se o teste mostrar a perda; dono: mantenedor.
- Causa: unidade errada na compra infla ou murcha o custo por porção. Resposta: sinal precoce: conversão declarada na tela ao cadastrar; decisão: unidade nova entra com caso conferido; dono: mantenedor.
- Causa: lucro do dia é lido como dinheiro em caixa. Resposta: mitigação: lucro declarado como preço menos custo, sem prometer caixa; dono: mantenedor.

### Mapeamento de suposições

Cada crença classificada em desejabilidade, viabilidade ou factibilidade e posicionada por importância e evidência observável. O quadrante importante e sem evidência é testado primeiro pelo teste mais barato nomeado; opinião sem observação conta como ausência de evidência.

| Suposição | Tipo | Importância | Evidência | Teste mais barato do quadrante importante sem evidência | Decisão registrada |
|---|---|---|---|---|---|
| quem vende comida quer custo por porção e preço sugerido juntos | desejabilidade | alta | baixa | receita fictícia completa e observação do que é conferido primeiro | perseverar se custo e preço forem usados; pivotar a ordem se não forem |
| ingrediente, receita e pedido cobrem o mês de quem vende de casa | viabilidade | alta | média | mês fictício variado contra os três passos | passo novo só onde o mês travar |
| manutenção da conversão de unidades cabe sem esforço grande | factibilidade | média | média | cadastrar compra em unidade nova e registrar o atrito | pivotar o guia se a conversão travar |
| margem em percentual é entendida sem jargão | desejabilidade | alta | baixa | escolher a margem e repetir o que ela significa no preço | reescrever a explicação que travar |
| IndexedDB no aparelho basta para o volume declarado | viabilidade | média | baixa | biblioteca sintética grande buscada no aparelho | declarar o limite se travar, sem inventar uso real |
| PWA offline basta na cozinha sem internet | factibilidade | média | média | instalar e precificar sem rede do começo ao fim | perseverar se o fluxo fechar offline |

### Mapa de impacto

Objetivo mensurável no centro, atores que podem ajudar ou bloquear, impacto como mudança de comportamento observável, entregável ligado a impacto nomeado e suposição testável, sem entrega órfã. Fonte: Gojko Adzic, Impact Mapping. Replanejamento registrado quando o impacto for atingido ou a entrega não mover o comportamento.

Objetivo: porções precificadas com custo exato por porção e preço sugerido na margem desejada, a partir do preço pago no ingrediente e do rendimento da receita, sem vender abaixo da margem por arredondamento.

| Ator | Impacto (comportamento observável) | Entregável | Suposição testável |
|---|---|---|---|
| boleira e marmita de casa | precificam pela compra real e pelo rendimento, não pelo achismo | receita com custo ao vivo e margem | a receita fictícia fecha custo e preço sem conta externa |
| quem recebe pedido no WhatsApp | manda preço, custo e lucro pré-preenchidos sem API | link de compartilhamento pronto | a mensagem do exemplo sai sem edição travada |
| dona do negócio | fecha o dia sabendo o lucro dos pedidos | lucro do pedido e do dia | o dia fictício soma sem divergir da conta à mão |
| mantenedor | recusa atalho que venda abaixo da margem declarada | arredondamento para cima testado | o limite dito evita prejuízo silencioso |

### Teste de porta falsa

Fonte: Testing Business Ideas, seção Fake Door. Protocolo registrado antes de qualquer exposição, sem resultado inventado: a porta ainda não foi exposta, nenhum clique, pedido ou amostra é afirmado aqui.

- Funcionalidade candidata: controle de estoque de ingrediente, ainda não construído.
- Ponto de entrada e aviso honesto: ponto de entrada honesto na tela de ingredientes dizendo que o estoque está em estudo, com pedido de aviso opcional e sem prometer baixa automática nenhuma. O clique leva a aviso de que ainda não existe, sem cobrar por algo inexistente.
- Hipótese registrada antes: hipótese: quem precifica quer saber o que sobrou do ingrediente comprado.
- Limiar de decisão definido antes da exposição: limiar definido antes da exposição: construir só se pelo menos 1 em cada 4 sessões expostas pedir aviso na janela registrada, hipótese declarada sem tráfego medido hoje.
- Registro do resultado: campo a preencher ao fim da janela com expostos, cliques e pedidos de aviso contados localmente, decisão de construir ou não construir e data da decisão; enquanto a janela não rodar, o resultado é declarado como não executado.
- Retirada do artefato: a porta é retirada ao fim da janela registrada, qualquer que seja o resultado, e só volta como funcionalidade construída se o limiar prévio for atingido; dono da retirada: mantenedor.
