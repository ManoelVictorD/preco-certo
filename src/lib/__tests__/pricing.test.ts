import { describe, expect, it } from 'vitest';
import {
  baseUnitOf,
  baseUnitsPerPurchaseUnit,
  buildWhatsAppLink,
  costPerServingCents,
  costPerServingMilliCents,
  itemCostMilliCents,
  marginOnPricePercent,
  orderTotals,
  profitCents,
  simulatePrice,
  suggestedPriceCents,
  sumOrderProfits,
  toBaseQuantity,
  whatsappShareText,
  type RecipeItemInput,
} from '../pricing';

describe('conversão de unidade', () => {
  it('1 kg = 1000 g', () => {
    expect(baseUnitsPerPurchaseUnit('kg')).toBe(1000);
    expect(baseUnitOf('kg')).toBe('g');
    expect(toBaseQuantity(1, 'kg')).toBe(1000);
  });

  it('1 L = 1000 ml', () => {
    expect(baseUnitsPerPurchaseUnit('L')).toBe(1000);
    expect(baseUnitOf('L')).toBe('ml');
    expect(toBaseQuantity(2.5, 'L')).toBe(2500);
  });

  it('unidade não converte', () => {
    expect(baseUnitsPerPurchaseUnit('un')).toBe(1);
    expect(baseUnitOf('un')).toBe('un');
    expect(toBaseQuantity(12, 'un')).toBe(12);
  });

  it('quantidade fracionada em kg vira gramas', () => {
    expect(toBaseQuantity(0.395, 'kg')).toBeCloseTo(395, 9);
  });

  it('quantidade negativa lança erro', () => {
    expect(() => toBaseQuantity(-1, 'kg')).toThrow(RangeError);
  });
});

describe('custo do item (itemCostMilliCents)', () => {
  it('comprou 1 kg por R$ 12,00 e usou 80 g -> R$ 0,96', () => {
    const cost = itemCostMilliCents({
      ingredient: { priceCents: 1200, purchaseQtyBase: 1000 },
      qtyUsedBase: 80,
    });
    expect(cost).toBe(96_000);
  });

  it('usou a embalagem inteira -> custo é o preço pago', () => {
    const cost = itemCostMilliCents({
      ingredient: { priceCents: 650, purchaseQtyBase: 395 },
      qtyUsedBase: 395,
    });
    expect(cost).toBe(650_000);
  });

  it('não usou nada -> custo zero', () => {
    const cost = itemCostMilliCents({
      ingredient: { priceCents: 1200, purchaseQtyBase: 1000 },
      qtyUsedBase: 0,
    });
    expect(cost).toBe(0);
  });

  it('quantidade comprada zero lança erro (divisão por zero)', () => {
    expect(() =>
      itemCostMilliCents({
        ingredient: { priceCents: 1200, purchaseQtyBase: 0 },
        qtyUsedBase: 80,
      }),
    ).toThrow(RangeError);
  });

  it('preço negativo lança erro', () => {
    expect(() =>
      itemCostMilliCents({
        ingredient: { priceCents: -1, purchaseQtyBase: 1000 },
        qtyUsedBase: 80,
      }),
    ).toThrow(RangeError);
  });

  it('quantidade usada negativa lança erro', () => {
    expect(() =>
      itemCostMilliCents({
        ingredient: { priceCents: 1200, purchaseQtyBase: 1000 },
        qtyUsedBase: -5,
      }),
    ).toThrow(RangeError);
  });
});

/** Brigadeiro gourmet (exemplo do README): custo por porção = R$ 0,83. */
function brigadeiroItems(): RecipeItemInput[] {
  return [
    { ingredient: { priceCents: 650, purchaseQtyBase: 395 }, qtyUsedBase: 395 },
    { ingredient: { priceCents: 1890, purchaseQtyBase: 200 }, qtyUsedBase: 40 },
    { ingredient: { priceCents: 1290, purchaseQtyBase: 200 }, qtyUsedBase: 20 },
    { ingredient: { priceCents: 990, purchaseQtyBase: 500 }, qtyUsedBase: 100 },
  ];
}

describe('custo por porção', () => {
  it('brigadeiro gourmet: R$ 0,83 por porção (20 porções, R$ 3,00 de custo fixo)', () => {
    // Itens: 650 + 378 + 129 + 198 = 1355 centavos; fixo 300; total 1655 / 20 = 82,75 -> 83.
    expect(costPerServingCents(brigadeiroItems(), 300, 20)).toBe(83);
    expect(costPerServingMilliCents(brigadeiroItems(), 300, 20)).toBe(82_750);
  });

  it('receita de 1 porção sem custo fixo: custo é a soma dos itens', () => {
    expect(
      costPerServingCents(
        [{ ingredient: { priceCents: 1000, purchaseQtyBase: 1000 }, qtyUsedBase: 250 }],
        0,
        1,
      ),
    ).toBe(250);
  });

  it('custo fixo é rateado pelo rendimento', () => {
    expect(costPerServingCents([], 1000, 10)).toBe(100);
    expect(costPerServingCents([], 1000, 4)).toBe(250);
  });

  it('rendimento zero lança erro', () => {
    expect(() => costPerServingCents(brigadeiroItems(), 300, 0)).toThrow(RangeError);
  });

  it('custo fixo negativo lança erro', () => {
    expect(() => costPerServingCents(brigadeiroItems(), -1, 20)).toThrow(RangeError);
  });

  it('valores grandes não estouram', () => {
    const cost = costPerServingCents(
      [{ ingredient: { priceCents: 9_999_999, purchaseQtyBase: 1000 }, qtyUsedBase: 1000 }],
      9_999_999,
      1,
    );
    expect(cost).toBe(19_999_998);
  });
});

describe('preço sugerido (suggestedPriceCents)', () => {
  it('custo R$ 0,83 com margem 30% -> R$ 1,19 (arredondado para cima)', () => {
    // 83 / 0,7 = 118,57... -> teto 119.
    expect(suggestedPriceCents(83, 30)).toBe(119);
  });

  it('margem 0% -> preço igual ao custo', () => {
    expect(suggestedPriceCents(500, 0)).toBe(500);
  });

  it('margem 50% -> preço é o dobro do custo', () => {
    expect(suggestedPriceCents(500, 50)).toBe(1000);
  });

  it('arredonda para cima, nunca para baixo', () => {
    // 100 / 0,9 = 111,11... -> 112, nunca 111.
    expect(suggestedPriceCents(100, 10)).toBe(112);
    // Preço exato não é inflado: 200 / 0,5 = 400 exato.
    expect(suggestedPriceCents(200, 50)).toBe(400);
  });

  it('custo zero -> preço zero', () => {
    expect(suggestedPriceCents(0, 30)).toBe(0);
  });

  it('margem 100% lança erro (divisão por zero)', () => {
    expect(() => suggestedPriceCents(100, 100)).toThrow(RangeError);
  });

  it('margem negativa lança erro', () => {
    expect(() => suggestedPriceCents(100, -5)).toThrow(RangeError);
  });

  it('margem fracionada funciona (32,5%)', () => {
    // 1000 / 0,675 = 1481,48... -> 1482.
    expect(suggestedPriceCents(1000, 32.5)).toBe(1482);
  });
});

describe('lucro e margem', () => {
  it('lucro é preço menos custo', () => {
    expect(profitCents(119, 83)).toBe(36);
  });

  it('prejuízo é lucro negativo', () => {
    expect(profitCents(50, 83)).toBe(-33);
  });

  it('margem sobre o preço: (119 - 83) / 119 = 30,25%', () => {
    expect(marginOnPricePercent(119, 83)).toBeCloseTo(30.25, 2);
  });

  it('preço zero -> margem zero (sem divisão por zero)', () => {
    expect(marginOnPricePercent(0, 83)).toBe(0);
  });
});

describe('simulação de preço', () => {
  it('vender a R$ 1,50 com custo R$ 0,83 dá lucro de R$ 0,67', () => {
    const sim = simulatePrice(83, 150);
    expect(sim.profitCents).toBe(67);
    expect(sim.isProfitable).toBe(true);
    expect(sim.marginPercent).toBeCloseTo(44.67, 2);
  });

  it('vender abaixo do custo não é lucrativo', () => {
    const sim = simulatePrice(83, 50);
    expect(sim.isProfitable).toBe(false);
    expect(sim.profitCents).toBe(-33);
  });

  it('preço negativo lança erro', () => {
    expect(() => simulatePrice(83, -1)).toThrow(RangeError);
  });
});

describe('totais do pedido', () => {
  it('pedido de 10 brigadeiros a R$ 1,50: lucro R$ 6,70', () => {
    const totals = orderTotals([
      { costPerServingCents: 83, quantity: 10, unitPriceCents: 150 },
    ]);
    expect(totals.revenueCents).toBe(1500);
    expect(totals.costCents).toBe(830);
    expect(totals.profitCents).toBe(670);
  });

  it('vários itens somam', () => {
    const totals = orderTotals([
      { costPerServingCents: 83, quantity: 10, unitPriceCents: 150 },
      { costPerServingCents: 200, quantity: 5, unitPriceCents: 300 },
    ]);
    expect(totals.revenueCents).toBe(3000);
    expect(totals.costCents).toBe(1830);
    expect(totals.profitCents).toBe(1170);
  });

  it('quantidade zero lança erro', () => {
    expect(() =>
      orderTotals([{ costPerServingCents: 83, quantity: 0, unitPriceCents: 150 }]),
    ).toThrow(RangeError);
  });

  it('lucro do dia soma os pedidos', () => {
    expect(
      sumOrderProfits([
        { costCents: 830, profitCents: 670, revenueCents: 1500 },
        { costCents: 400, profitCents: 200, revenueCents: 600 },
      ]),
    ).toBe(870);
  });
});

describe('compartilhar no WhatsApp', () => {
  it('o texto traz nome, preço, custo e lucro em R$', () => {
    const text = whatsappShareText('Brigadeiro gourmet', 83, 119, 30);
    expect(text).toContain('Brigadeiro gourmet');
    expect(text).toContain('R$\u00a01,19');
    expect(text).toContain('R$\u00a00,83');
    expect(text).toContain('R$\u00a00,36');
  });

  it('o link wa.me codifica o texto', () => {
    const link = buildWhatsAppLink('Olá, preço R$ 1,19');
    expect(link.startsWith('https://wa.me/?text=')).toBe(true);
    expect(link).toContain('Ol%C3%A1');
  });

  it('telefone opcional entra no link', () => {
    const link = buildWhatsAppLink('Oi', '+55 (11) 99999-0000');
    expect(link.startsWith('https://wa.me/5511999990000?text=')).toBe(true);
  });
});
