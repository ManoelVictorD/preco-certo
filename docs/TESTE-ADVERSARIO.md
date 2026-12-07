# Teste adversário — preco-certo (A21)

> Executado em 2026-12-07, antes do push da correção da baseline v2.3, como
> suíte automatizada em `src/lib/__tests__/adversarial.test.ts` (37 vetores)
> + verificação manual do fluxo de compartilhamento no WhatsApp.
> Nenhum vetor burlou uma defesa sem correção — os 37 passam.

## Superfície

O app não tem servidor, login, conta, nem exportação de arquivo. A
superfície é a entrada da usuária (formulários, validados com Zod) e o texto
de compartilhamento no WhatsApp (link `wa.me`). Não há CSV — injeção de
fórmula em planilha é N/A; o vetor equivalente (nome com `=`, `+`, `@`) vai
para o texto do WhatsApp, onde é só texto dentro de um link codificado.

## Vetores tentados e resultado

| # | Vetor | Alvo | Resultado |
|---|---|---|---|
| 1 | `NaN`, `Infinity`, `1e6`, `0x10`, `12,34,56`, `abc`, vazio | `parseBRLToCents` | ✅ BLOQUEADO — retorna `null` |
| 2 | Valor negativo (`-5,00`, `R$ -5,00`) | `parseBRLToCents` | ✅ BLOQUEADO — retorna `null` |
| 3 | Mais de 2 casas decimais (`12,345`, `0,001`) | `parseBRLToCents` | ✅ BLOQUEADO — retorna `null`, sem arredondar silenciosamente |
| 4 | Valor gigante (`999999999999999999999,99`) | `parseBRLToCents` + esquema | ⚠️ PARCIAL — o parser devolve número fora do inteiro seguro, mas o esquema Zod barra (`priceCents` > máximo) antes de chegar ao banco |
| 5 | Formatos brasileiros válidos (`12,34`, `R$ 1.234,56`) | `parseBRLToCents` | ✅ ACEITO — 1234 e 123456 centavos |
| 6 | `priceCents` -1, 1.5, `NaN`, `Infinity`, 10¹⁰ | `ingredientInputSchema` | ✅ BLOQUEADO — `safeParse` falso |
| 7 | `purchaseQuantity` -1, 0, `NaN`, 100.001 | `ingredientInputSchema` | ✅ BLOQUEADO |
| 8 | Nome com 81 caracteres | `ingredientInputSchema` | ✅ BLOQUEADO (80 aceito) |
| 9 | Nome `<script>alert(1)</script>` | `ingredientInputSchema` + renderização | ✅ BLOQUEADO (como execução) — passa na validação como texto, mas o React escapa na renderização; não há `dangerouslySetInnerHTML` no app |
| 10 | Margem 100%, -0,01%, `NaN` | `marginPercentSchema` | ✅ BLOQUEADO (99,99% aceito) |
| 11 | Rendimento 0, 0,5, 10.001, `NaN`; receita sem itens | `recipeInputSchema` | ✅ BLOQUEADO |
| 12 | Pedido sem item, quantidade 0/1,5, preço negativo | `orderInputSchema` | ✅ BLOQUEADO |
| 13 | Chave `__proto__` no JSON do ingrediente | `ingredientInputSchema` | ✅ BLOQUEADO — validação passa, `Object.prototype` não é poluído (Zod descarta chaves desconhecidas) |
| 14 | Margem 100% / -1 / `NaN` no preço sugerido | `suggestedPriceCents` | ✅ BLOQUEADO — `RangeError`; custo 0 retorna 0; margem 99,99% dá preço finito maior que o custo |
| 15 | Divisor zero, quantidade negativa, preço fracionário, `NaN` | `itemCostMilliCents` | ✅ BLOQUEADO — `RangeError` |
| 16 | Rendimento 0/fracionário, custo fixo negativo | `costPerServingCents` | ✅ BLOQUEADO — `RangeError` |
| 17 | Quantidade 0/fracionária, preço negativo no pedido | `orderTotals` | ✅ BLOQUEADO — `RangeError` |
| 18 | Pedido máximo (10.000 × R$ 99.999.999,99) | `orderTotals` | ✅ BLOQUEADO (como estouro) — receita R$ 999.999.999.900.000 continua em inteiro seguro |
| 19 | Preço abaixo do custo | `simulatePrice` | ✅ CORRETO — `isProfitable: false`, lucro −400, margem 0 com preço 0 |
| 20 | Centavos fracionários e infinito | `formatBRL`, `centsToReais`, `reaisToCents`, `ceilCents`, `profitCents` | ✅ BLOQUEADO — `TypeError`; lucro negativo formata (exibição, não erro) |
| 21 | Nome `=CMD|' /C calc'!A0` no compartilhamento | `whatsappShareText` + `buildWhatsAppLink` | ✅ BLOQUEADO — vira só texto; o link `wa.me` sai com `text=` codificado (`encodeURIComponent`), sem `&`/`?` cru que quebrasse o parâmetro |
| 22 | Telefone `+55 (11) 99999-9999` / `abc` | `buildWhatsAppLink` | ✅ CORRETO — só dígitos (`5511999999999`); sem dígito, link sem telefone |
| 23 | Receita com 10.000 itens | `costPerServingCents` | ✅ CORRETO — soma completa, resultado inteiro e finito |

## Risco residual conhecido

- **Vetor 4 (valor gigante):** `parseBRLToCents` devolve um número fora do
  inteiro seguro para entradas com mais de 15 dígitos. A defesa é o teto do
  esquema Zod (`priceCents` ≤ 9.999.999.999), que barra antes do banco — mas
  o parser, sozinho, não impõe o teto. Aceito: o parser é função interna e
  todo caminho de entrada passa pelo esquema. Gatilho de revisita: se
  `parseBRLToCents` for usado fora do esquema.
- **Itens da receita sem teto de quantidade:** o esquema exige ao menos 1
  item, mas não limita o máximo (o vetor 23 prova que 10.000 itens somem
  sem travar). Risco local e baixo: sem servidor, quem sofre é a própria
  usuária. Gatilho de revisita: lentidão percebida no formulário.

## Como reproduzir

```bash
npm test   # inclui src/lib/__tests__/adversarial.test.ts (37 vetores)
```
