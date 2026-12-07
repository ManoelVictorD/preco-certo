/**
 * Teste adversário — preco-certo (A21).
 *
 * Entradas hostis, absurdas e malformadas contra as funções puras de cálculo,
 * conversão de moeda e validação. O sistema deve REJEITAR com erro estruturado
 * (ou `null` / `safeParse` com `success: false`) — nunca quebrar, nunca
 * produzir um preço errado silenciosamente e nunca executar nada.
 *
 * O app não tem servidor, login, nem exportação de arquivo: a superfície é
 * a entrada da usuária (formulários) e o texto de compartilhamento no
 * WhatsApp. Não há CSV — injeção de fórmula em planilha é N/A aqui; o
 * vetor equivalente (nome com `=`, `+`, `@`) vai para o texto do WhatsApp,
 * onde é só texto dentro de um link `wa.me` codificado.
 */
import { describe, expect, it } from 'vitest';
import {
  ceilCents,
  centsToReais,
  formatBRL,
  parseBRLToCents,
  reaisToCents,
} from '../money';
import {
  buildWhatsAppLink,
  costPerServingCents,
  itemCostMilliCents,
  orderTotals,
  profitCents,
  simulatePrice,
  suggestedPriceCents,
  whatsappShareText,
} from '../pricing';
import {
  ingredientInputSchema,
  marginPercentSchema,
  orderInputSchema,
  recipeInputSchema,
} from '../schemas';

const ingredientBase = {
  name: 'Leite condensado',
  priceCents: 600,
  purchaseQuantity: 0.395,
  purchaseUnit: 'kg' as const,
};

describe('parseBRLToCents — texto hostil não vira dinheiro', () => {
  it.each(['NaN', 'Infinity', '1e6', '0x10', '12,34,56', '12.34.56', 'abc', '', '   '])(
    'rejeita %p',
    (input) => {
      expect(parseBRLToCents(input)).toBeNull();
    },
  );

  it('rejeita valor negativo, mesmo com "R$" na frente', () => {
    expect(parseBRLToCents('-5,00')).toBeNull();
    expect(parseBRLToCents('R$ -5,00')).toBeNull();
    expect(parseBRLToCents('-R$ 5,00')).toBeNull();
  });

  it('rejeita mais de 2 casas decimais (não arredonda silenciosamente)', () => {
    expect(parseBRLToCents('12,345')).toBeNull();
    expect(parseBRLToCents('0,001')).toBeNull();
  });

  it('valor gigante é parseado, mas o esquema barra antes de chegar ao banco', () => {
    const cents = parseBRLToCents('999999999999999999999,99');
    expect(cents).not.toBeNull();
    // Acima do inteiro seguro: o preço não pode virar centavos confiáveis.
    expect(Number.isSafeInteger(cents)).toBe(false);
    expect(
      ingredientInputSchema.safeParse({ ...ingredientBase, priceCents: cents }).success,
    ).toBe(false);
  });

  it('aceita os formatos brasileiros válidos', () => {
    expect(parseBRLToCents('12,34')).toBe(1234);
    expect(parseBRLToCents('R$ 1.234,56')).toBe(123456);
    expect(parseBRLToCents('12.34')).toBe(1234);
    expect(parseBRLToCents('0')).toBe(0);
  });
});

describe('esquemas Zod — número fora da faixa não entra', () => {
  it.each([-1, 1.5, Number.NaN, Number.POSITIVE_INFINITY, 10_000_000_000])(
    'priceCents=%p é rejeitado',
    (priceCents) => {
      expect(
        ingredientInputSchema.safeParse({ ...ingredientBase, priceCents }).success,
      ).toBe(false);
    },
  );

  it.each([-1, 0, Number.NaN, 100_001])('purchaseQuantity=%p é rejeitada', (q) => {
    expect(
      ingredientInputSchema.safeParse({ ...ingredientBase, purchaseQuantity: q }).success,
    ).toBe(false);
  });

  it('nome com 81 caracteres é rejeitado; com 80, aceito', () => {
    const ok = ingredientInputSchema.safeParse({ ...ingredientBase, name: 'x'.repeat(80) });
    expect(ok.success).toBe(true);
    expect(
      ingredientInputSchema.safeParse({ ...ingredientBase, name: 'x'.repeat(81) }).success,
    ).toBe(false);
  });

  it('nome com marcação não executa nada: passa na validação e fica só texto', () => {
    const hostile = '<script>alert(1)</script>';
    const parsed = ingredientInputSchema.safeParse({ ...ingredientBase, name: hostile });
    expect(parsed.success).toBe(true);
    if (parsed.success) expect(parsed.data.name).toBe(hostile);
    // O React escapa na renderização; não há dangerouslySetInnerHTML no app.
  });

  it('margem 100% (divisão por zero no preço sugerido) é rejeitada', () => {
    expect(marginPercentSchema.safeParse(100).success).toBe(false);
    expect(marginPercentSchema.safeParse(-0.01).success).toBe(false);
    expect(marginPercentSchema.safeParse(Number.NaN).success).toBe(false);
    expect(marginPercentSchema.safeParse(99.99).success).toBe(true);
  });

  it('rendimento 0, fracionário ou acima do teto é rejeitado', () => {
    const base = {
      fixedCostCents: 0,
      items: [{ ingredientId: 'a', quantityUsedBase: 10 }],
      name: 'Brigadeiro',
      servings: 10,
    };
    for (const servings of [0, 0.5, 10_001, Number.NaN]) {
      expect(recipeInputSchema.safeParse({ ...base, servings }).success).toBe(false);
    }
    expect(recipeInputSchema.safeParse({ ...base, items: [] }).success).toBe(false);
  });

  it('pedido sem item, com quantidade 0 ou preço negativo é rejeitado', () => {
    const base = {
      customer: 'Maria',
      items: [{ quantity: 2, recipeId: 'r1', unitPriceCents: 500 }],
      note: '',
    };
    expect(orderInputSchema.safeParse({ ...base, items: [] }).success).toBe(false);
    expect(
      orderInputSchema.safeParse({
        ...base,
        items: [{ quantity: 0, recipeId: 'r1', unitPriceCents: 500 }],
      }).success,
    ).toBe(false);
    expect(
      orderInputSchema.safeParse({
        ...base,
        items: [{ quantity: 1.5, recipeId: 'r1', unitPriceCents: 500 }],
      }).success,
    ).toBe(false);
    expect(
      orderInputSchema.safeParse({
        ...base,
        items: [{ quantity: 1, recipeId: 'r1', unitPriceCents: -1 }],
      }).success,
    ).toBe(false);
  });
});

describe('prototype pollution — chave __proto__ não contamina o protótipo', () => {
  it('objeto com __proto__ passa na validação sem poluir Object.prototype', () => {
    const payload = JSON.parse(
      '{"name":"Açúcar","priceCents":300,"purchaseQuantity":1,"purchaseUnit":"kg","__proto__":{"poluido":true}}',
    );
    const parsed = ingredientInputSchema.safeParse(payload);
    expect(parsed.success).toBe(true);
    expect(({} as Record<string, unknown>)['poluido']).toBeUndefined();
    expect(Object.prototype.hasOwnProperty.call({}, 'poluido')).toBe(false);
  });
});

describe('funções de cálculo — valor hostil vira exceção, nunca preço errado', () => {
  it('preço sugerido rejeita margem fora de [0, 100)', () => {
    expect(() => suggestedPriceCents(1000, 100)).toThrow(RangeError);
    expect(() => suggestedPriceCents(1000, -1)).toThrow(RangeError);
    expect(() => suggestedPriceCents(1000, Number.NaN)).toThrow(RangeError);
    expect(suggestedPriceCents(0, 30)).toBe(0);
    // Margem 99,99% não explode: teto finito e maior que o custo.
    const quaseTudo = suggestedPriceCents(1000, 99.99);
    expect(Number.isFinite(quaseTudo)).toBe(true);
    expect(quaseTudo).toBeGreaterThan(1000);
  });

  it('custo do item rejeita divisor zero, quantidade negativa e preço fracionário', () => {
    const item = {
      ingredient: { priceCents: 600, purchaseQtyBase: 395 },
      qtyUsedBase: 100,
    };
    expect(
      () => itemCostMilliCents({ ...item, ingredient: { priceCents: 600, purchaseQtyBase: 0 } }),
    ).toThrow(RangeError);
    expect(() => itemCostMilliCents({ ...item, qtyUsedBase: -1 })).toThrow(RangeError);
    expect(
      () => itemCostMilliCents({ ...item, ingredient: { priceCents: 600.5, purchaseQtyBase: 395 } }),
    ).toThrow(RangeError);
    expect(() => itemCostMilliCents({ ...item, qtyUsedBase: Number.NaN })).toThrow(RangeError);
  });

  it('custo por porção rejeita rendimento 0 ou fracionário', () => {
    const items = [{ ingredient: { priceCents: 600, purchaseQtyBase: 395 }, qtyUsedBase: 100 }];
    expect(() => costPerServingCents(items, 0, 0)).toThrow(RangeError);
    expect(() => costPerServingCents(items, 0, 2.5)).toThrow(RangeError);
    expect(() => costPerServingCents(items, -1, 10)).toThrow(RangeError);
  });

  it('totais do pedido rejeitam quantidade 0/fracionária e preço negativo', () => {
    const line = { costPerServingCents: 200, quantity: 2, unitPriceCents: 500 };
    expect(() => orderTotals([{ ...line, quantity: 0 }])).toThrow(RangeError);
    expect(() => orderTotals([{ ...line, quantity: 1.5 }])).toThrow(RangeError);
    expect(() => orderTotals([{ ...line, unitPriceCents: -1 }])).toThrow(RangeError);
    // Pedido máximo permitido (10.000 × preço máximo) continua em inteiro seguro.
    const max = orderTotals([
      { costPerServingCents: 0, quantity: 10_000, unitPriceCents: 9_999_999_999 },
    ]);
    expect(Number.isSafeInteger(max.revenueCents)).toBe(true);
    expect(max.revenueCents).toBe(99_999_999_990_000);
  });

  it('simulação com preço abaixo do custo mostra prejuízo, nunca lucro invertido', () => {
    const sim = simulatePrice(500, 100);
    expect(sim.isProfitable).toBe(false);
    expect(sim.profitCents).toBe(-400);
    expect(simulatePrice(500, 0).marginPercent).toBe(0);
  });

  it('dinheiro em centavos rejeita fração e infinito', () => {
    expect(() => formatBRL(10.5)).toThrow(TypeError);
    expect(() => centsToReais(10.5)).toThrow(TypeError);
    expect(() => reaisToCents(Number.POSITIVE_INFINITY)).toThrow(TypeError);
    expect(() => reaisToCents(Number.NaN)).toThrow(TypeError);
    expect(() => ceilCents(Number.NaN)).toThrow(TypeError);
    expect(() => profitCents(100.5, 50)).toThrow(TypeError);
    // Lucro negativo formata (é exibição, não erro).
    expect(formatBRL(-1)).toContain('0,01');
  });
});

describe('compartilhamento no WhatsApp — texto hostil não quebra o link', () => {
  it('nome com fórmula de planilha vira só texto codificado no link', () => {
    const hostileName = "=CMD|' /C calc'!A0";
    const text = whatsappShareText(hostileName, 200, 500, 30);
    expect(text).toContain(hostileName);
    const link = buildWhatsAppLink(text);
    // Nada de `&` ou `?` cru que quebrasse o parâmetro `text=` do wa.me.
    const query = link.split('?text=')[1] ?? '';
    expect(query).not.toContain('&');
    expect(query).not.toContain('?');
    expect(decodeURIComponent(query)).toBe(text);
  });

  it('telefone com máscara, espaços e + vira só dígitos', () => {
    const link = buildWhatsAppLink('oi', '+55 (11) 99999-9999');
    expect(link).toBe('https://wa.me/5511999999999?text=oi');
    expect(buildWhatsAppLink('oi', 'abc')).toBe('https://wa.me/?text=oi');
  });
});

describe('volume — receita com muitos itens não trava o cálculo', () => {
  it('10.000 itens são somados e o resultado continua inteiro e finito', () => {
    const items = Array.from({ length: 10_000 }, () => ({
      ingredient: { priceCents: 100, purchaseQtyBase: 1000 },
      qtyUsedBase: 10,
    }));
    const cost = costPerServingCents(items, 0, 10);
    expect(Number.isSafeInteger(cost)).toBe(true);
    expect(cost).toBeGreaterThan(0);
  });
});
