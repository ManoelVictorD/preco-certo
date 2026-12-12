/**
 * pricing.ts — cálculo de custo, margem e preço. Funções puras.
 *
 * Convenções:
 * - Dinheiro sempre em centavos inteiros (`number` inteiro).
 * - Toda quantidade de ingrediente é convertida para a unidade-base antes do
 *   cálculo: gramas (g) para sólidos, mililitros (ml) para líquidos e
 *   unidades (un) para itens contáveis. Quem comprou 1 kg e usou 80 g tem o
 *   custo de 80 g — nunca de 1 kg.
 * - Custos intermediários usam "mili-centavos" (1/1000 de centavo) inteiros
 *   para não perder fração ao somar vários itens; o arredondamento para
 *   centavos só acontece no resultado final.
 * - O preço sugerido é arredondado SEMPRE PARA CIMA (teto), nunca para
 *   baixo: a vendedora nunca vende abaixo da margem desejada por causa de
 *   arredondamento.
 */

import { formatBRL } from './money';

export type PurchaseUnit = 'kg' | 'L' | 'un';
export type BaseUnit = 'g' | 'ml' | 'un';

/** Quantos base-units há em 1 unidade de compra (kg -> 1000 g, L -> 1000 ml). */
export function baseUnitsPerPurchaseUnit(unit: PurchaseUnit): number {
  switch (unit) {
    case 'kg':
      return 1000;
    case 'L':
      return 1000;
    case 'un':
      return 1;
  }
}

/** Unidade-base correspondente à unidade de compra. */
export function baseUnitOf(unit: PurchaseUnit): BaseUnit {
  switch (unit) {
    case 'kg':
      return 'g';
    case 'L':
      return 'ml';
    case 'un':
      return 'un';
  }
}

/** Converte uma quantidade na unidade de compra para a unidade-base. */
export function toBaseQuantity(quantity: number, unit: PurchaseUnit): number {
  if (!Number.isFinite(quantity) || quantity < 0) {
    throw new RangeError('quantidade deve ser um número finito >= 0');
  }
  return quantity * baseUnitsPerPurchaseUnit(unit);
}

export interface PricedIngredient {
  /** Preço pago, em centavos inteiros. */
  priceCents: number;
  /** Quantidade comprada, já na unidade-base (g, ml ou un). */
  purchaseQtyBase: number;
}

export interface RecipeItemInput {
  ingredient: PricedIngredient;
  /** Quantidade usada na receita, na unidade-base (g, ml ou un). */
  qtyUsedBase: number;
}

/**
 * Custo de um item da receita em mili-centavos (inteiro).
 * Ex.: leite condensado R$ 6,00 a lata de 395 g; usou 395 g -> 600000 mili-centavos.
 */
export function itemCostMilliCents(item: RecipeItemInput): number {
  const { priceCents, purchaseQtyBase } = item.ingredient;
  if (!Number.isInteger(priceCents) || priceCents < 0) {
    throw new RangeError('priceCents deve ser um inteiro >= 0');
  }
  if (!Number.isFinite(purchaseQtyBase) || purchaseQtyBase <= 0) {
    throw new RangeError('purchaseQtyBase deve ser > 0');
  }
  if (!Number.isFinite(item.qtyUsedBase) || item.qtyUsedBase < 0) {
    throw new RangeError('qtyUsedBase deve ser >= 0');
  }
  const result = Math.round((priceCents * 1000 * item.qtyUsedBase) / purchaseQtyBase);
  if (!Number.isSafeInteger(result)) {
    throw new RangeError('custo do item acima do limite seguro');
  }
  return result;
}

/**
 * Custo de uma porção em mili-centavos (inteiro):
 * (soma dos itens da receita inteira + custo fixo) / rendimento.
 * A divisão pelo rendimento acontece uma única vez, no total — assim nenhum
 * item perde fração de centavo no caminho.
 */
export function costPerServingMilliCents(
  items: RecipeItemInput[],
  fixedCostCents: number,
  servings: number,
): number {
  if (!Number.isInteger(fixedCostCents) || fixedCostCents < 0) {
    throw new RangeError('fixedCostCents deve ser um inteiro >= 0');
  }
  if (!Number.isInteger(servings) || servings <= 0) {
    throw new RangeError('servings (rendimento) deve ser um inteiro > 0');
  }
  const itemsMilli = items.reduce((sum, item) => sum + itemCostMilliCents(item), 0);
  const totalMilli = itemsMilli + fixedCostCents * 1000;
  return Math.round(totalMilli / servings);
}

/** Custo de uma porção em centavos inteiros (arredondamento para o mais próximo). */
export function costPerServingCents(
  items: RecipeItemInput[],
  fixedCostCents: number,
  servings: number,
): number {
  return Math.round(costPerServingMilliCents(items, fixedCostCents, servings) / 1000);
}

/**
 * Preço sugerido em centavos inteiros, a partir do custo por porção e da
 * margem desejada (em % sobre o preço de venda).
 * Fórmula: preço = custo / (1 - margem). Arredondado SEMPRE PARA CIMA.
 * Margem 0% -> preço = custo. Margem >= 100% é impossível (divisão por zero).
 */
export function suggestedPriceCents(costCents: number, marginPercent: number): number {
  if (!Number.isInteger(costCents) || costCents < 0) {
    throw new RangeError('costCents deve ser um inteiro >= 0');
  }
  if (!Number.isFinite(marginPercent) || marginPercent < 0 || marginPercent > 99.99) {
    throw new RangeError('marginPercent deve estar entre 0 e 99,99');
  }
  if (costCents === 0) return 0;
  const marginBp = Math.round(marginPercent * 100); // pontos-base (30% -> 3000)
  const numerator = costCents * 10000;
  const denominator = 10000 - marginBp;
  // Divisão com teto, só com inteiros: ceil(a / b) = (a + b - 1) / b.
  return Math.floor((numerator + denominator - 1) / denominator);
}

/** Lucro em centavos inteiros: preço de venda menos custo. Pode ser negativo. */
export function profitCents(priceCents: number, costCents: number): number {
  if (!Number.isInteger(priceCents) || !Number.isInteger(costCents)) {
    throw new TypeError('profitCents espera centavos inteiros');
  }
  return priceCents - costCents;
}

/** Margem real sobre o preço de venda, em % (0 quando o preço é 0). */
export function marginOnPricePercent(priceCents: number, costCents: number): number {
  if (priceCents <= 0) return 0;
  return ((priceCents - costCents) / priceCents) * 100;
}

export interface PriceSimulation {
  priceCents: number;
  costCents: number;
  profitCents: number;
  marginPercent: number;
  isProfitable: boolean;
}

/** Simulação "e se eu vender a R$ X, quanto lucro?". */
export function simulatePrice(costCents: number, priceCents: number): PriceSimulation {
  if (!Number.isInteger(priceCents) || priceCents < 0) {
    throw new RangeError('priceCents deve ser um inteiro >= 0');
  }
  const profit = profitCents(priceCents, costCents);
  return {
    costCents,
    isProfitable: profit > 0,
    marginPercent: marginOnPricePercent(priceCents, costCents),
    priceCents,
    profitCents: profit,
  };
}

export interface OrderLineInput {
  costPerServingCents: number;
  unitPriceCents: number;
  quantity: number;
}

export interface OrderTotals {
  revenueCents: number;
  costCents: number;
  profitCents: number;
}

/** Totais de um pedido: receita, custo e lucro, em centavos inteiros. */
export function orderTotals(lines: OrderLineInput[]): OrderTotals {
  let revenueCents = 0;
  let costCents = 0;
  for (const line of lines) {
    if (!Number.isInteger(line.quantity) || line.quantity <= 0) {
      throw new RangeError('quantity deve ser um inteiro > 0');
    }
    if (!Number.isInteger(line.unitPriceCents) || line.unitPriceCents < 0) {
      throw new RangeError('unitPriceCents deve ser um inteiro >= 0');
    }
    if (!Number.isInteger(line.costPerServingCents) || line.costPerServingCents < 0) {
      throw new RangeError('costPerServingCents deve ser um inteiro >= 0');
    }
    revenueCents += line.unitPriceCents * line.quantity;
    costCents += line.costPerServingCents * line.quantity;
    if (!Number.isSafeInteger(revenueCents) || !Number.isSafeInteger(costCents)) {
      throw new RangeError('totais do pedido acima do limite seguro');
    }
  }
  return { costCents, profitCents: revenueCents - costCents, revenueCents };
}

/** Soma o lucro de vários pedidos (ex.: lucro do dia). */
export function sumOrderProfits(orders: OrderTotals[]): number {
  return orders.reduce((sum, order) => sum + order.profitCents, 0);
}

/** Texto pré-preenchido para compartilhar o preço no WhatsApp (sem API). */
export function whatsappShareText(
  recipeName: string,
  costCents: number,
  priceCents: number,
  marginPercent: number,
): string {
  const profit = profitCents(priceCents, costCents);
  return (
    `Olá! O preço do(a) ${recipeName} é ${formatBRL(priceCents)} por porção.\n` +
    `Custo por porção: ${formatBRL(costCents)} | ` +
    `Lucro por porção: ${formatBRL(profit)} (margem de ${marginPercent}% sobre o preço).\n` +
    `Preço calculado com o Preço Certo.`
  );
}

/** Monta o link wa.me com o texto pré-preenchido. Telefone opcional. */
export function buildWhatsAppLink(text: string, phone?: string): string {
  const base = phone ? `https://wa.me/${phone.replace(/\D/g, '')}` : 'https://wa.me/';
  return `${base}?text=${encodeURIComponent(text)}`;
}
