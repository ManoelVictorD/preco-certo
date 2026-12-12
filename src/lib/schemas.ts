/**
 * schemas.ts — validação de toda entrada de formulário (Zod v4).
 *
 * Toda entrada da usuária passa por aqui antes de chegar ao cálculo ou ao
 * banco. Limites de tamanho evitam texto gigante; números negativos e zero
 * onde não fazem sentido são rejeitados.
 */
import { z } from 'zod';

export const MAX_NAME_LENGTH = 80;
export const MAX_TEXT_LENGTH = 200;

export const purchaseUnitSchema = z.enum(['kg', 'L', 'un']);
export type PurchaseUnitInput = z.infer<typeof purchaseUnitSchema>;

/** Quantidade na unidade de compra: > 0 e <= 100.000 (ex.: 100.000 g = 100 kg). */
const positiveQuantity = z
  .number({ error: 'Informe um número válido.' })
  .finite('Informe um número válido.')
  .positive('A quantidade precisa ser maior que zero.')
  .max(100_000, 'Quantidade muito grande (máximo 100.000).');

/** Preço em centavos inteiros: >= 0 e <= R$ 99.999.999,99. */
const priceCentsSchema = z
  .number({ error: 'Informe um valor válido.' })
  .int('O preço precisa ser um valor inteiro em centavos.')
  .min(0, 'O preço não pode ser negativo.')
  .max(9_999_999_999, 'Preço muito grande.');

const nameSchema = z
  .string({ error: 'Informe um nome.' })
  .trim()
  .min(1, 'O nome não pode ficar vazio.')
  .max(MAX_NAME_LENGTH, `O nome pode ter no máximo ${MAX_NAME_LENGTH} caracteres.`);

export const ingredientInputSchema = z.object({
  name: nameSchema,
  priceCents: priceCentsSchema,
  purchaseQuantity: positiveQuantity,
  purchaseUnit: purchaseUnitSchema,
});
export type IngredientInput = z.infer<typeof ingredientInputSchema>;

export const recipeItemInputSchema = z.object({
  ingredientId: z.string().min(1, 'Escolha um ingrediente.'),
  quantityUsedBase: z
    .number({ error: 'Informe a quantidade usada.' })
    .finite('Informe um número válido.')
    .positive('A quantidade usada precisa ser maior que zero.')
    .max(100_000, 'Quantidade muito grande (máximo 100.000).'),
});
export type RecipeItemInput = z.infer<typeof recipeItemInputSchema>;

export const recipeInputSchema = z.object({
  fixedCostCents: priceCentsSchema,
  items: z.array(recipeItemInputSchema).min(1, 'A receita precisa de ao menos 1 ingrediente.').max(100, 'A receita pode ter no máximo 100 ingredientes.'),
  name: nameSchema,
  servings: z
    .number({ error: 'Informe o rendimento.' })
    .int('O rendimento precisa ser um número inteiro de porções.')
    .min(1, 'O rendimento precisa ser ao menos 1 porção.')
    .max(10_000, 'Rendimento muito grande (máximo 10.000 porções).'),
});
export type RecipeInput = z.infer<typeof recipeInputSchema>;

export const orderItemInputSchema = z.object({
  quantity: z
    .number({ error: 'Informe a quantidade.' })
    .int('A quantidade precisa ser um número inteiro.')
    .min(1, 'A quantidade precisa ser ao menos 1.')
    .max(10_000, 'Quantidade muito grande (máximo 10.000).'),
  recipeId: z.string().min(1, 'Escolha uma receita.'),
  unitPriceCents: priceCentsSchema,
});
export type OrderItemInput = z.infer<typeof orderItemInputSchema>;

export const orderInputSchema = z.object({
  customer: z
    .string({ error: 'Informe o nome do cliente.' })
    .trim()
    .min(1, 'O nome do cliente não pode ficar vazio.')
    .max(MAX_NAME_LENGTH, `O nome pode ter no máximo ${MAX_NAME_LENGTH} caracteres.`),
  items: z.array(orderItemInputSchema).min(1, 'O pedido precisa de ao menos 1 item.').max(100, 'O pedido pode ter no máximo 100 itens.'),
  note: z.string().trim().max(MAX_TEXT_LENGTH).optional().default(''),
});
export type OrderInput = z.infer<typeof orderInputSchema>;

/** Margem desejada em %: de 0 (inclusive) a menos de 100. */
export const marginPercentSchema = z
  .number({ error: 'Informe a margem.' })
  .finite('Informe um número válido.')
  .min(0, 'A margem não pode ser negativa.')
  .max(99.99, 'A margem precisa ser menor que 100%.');
