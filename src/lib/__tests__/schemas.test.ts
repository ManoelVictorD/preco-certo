import { describe, expect, it } from 'vitest';
import {
  ingredientInputSchema,
  marginPercentSchema,
  orderInputSchema,
  recipeInputSchema,
} from '../schemas';

describe('ingredientInputSchema', () => {
  const valid = {
    name: 'Leite condensado',
    priceCents: 650,
    purchaseQuantity: 0.395,
    purchaseUnit: 'kg' as const,
  };

  it('aceita um ingrediente válido', () => {
    expect(ingredientInputSchema.safeParse(valid).success).toBe(true);
  });

  it('rejeita preço negativo', () => {
    expect(ingredientInputSchema.safeParse({ ...valid, priceCents: -1 }).success).toBe(false);
  });

  it('rejeita preço com centavos fracionados', () => {
    expect(ingredientInputSchema.safeParse({ ...valid, priceCents: 10.5 }).success).toBe(false);
  });

  it('rejeita quantidade zero', () => {
    expect(ingredientInputSchema.safeParse({ ...valid, purchaseQuantity: 0 }).success).toBe(false);
  });

  it('rejeita nome vazio', () => {
    expect(ingredientInputSchema.safeParse({ ...valid, name: '   ' }).success).toBe(false);
  });

  it('rejeita nome gigante (mais de 80 caracteres)', () => {
    expect(
      ingredientInputSchema.safeParse({ ...valid, name: 'x'.repeat(81) }).success,
    ).toBe(false);
  });

  it('rejeita unidade de compra inválida', () => {
    expect(
      ingredientInputSchema.safeParse({ ...valid, purchaseUnit: 'saca' }).success,
    ).toBe(false);
  });
});

describe('recipeInputSchema', () => {
  const valid = {
    fixedCostCents: 300,
    items: [{ ingredientId: '1', quantityUsedBase: 395 }],
    name: 'Brigadeiro gourmet',
    servings: 20,
  };

  it('aceita uma receita válida', () => {
    expect(recipeInputSchema.safeParse(valid).success).toBe(true);
  });

  it('rejeita receita sem ingredientes', () => {
    expect(recipeInputSchema.safeParse({ ...valid, items: [] }).success).toBe(false);
  });

  it('rejeita rendimento zero', () => {
    expect(recipeInputSchema.safeParse({ ...valid, servings: 0 }).success).toBe(false);
  });

  it('rejeita quantidade usada zero num item', () => {
    const items = [{ ingredientId: '1', quantityUsedBase: 0 }];
    expect(recipeInputSchema.safeParse({ ...valid, items }).success).toBe(false);
  });
});

describe('orderInputSchema', () => {
  const valid = {
    customer: 'Maria',
    items: [{ quantity: 10, recipeId: '1', unitPriceCents: 150 }],
    note: '',
  };

  it('aceita um pedido válido', () => {
    expect(orderInputSchema.safeParse(valid).success).toBe(true);
  });

  it('rejeita pedido sem itens', () => {
    expect(orderInputSchema.safeParse({ ...valid, items: [] }).success).toBe(false);
  });

  it('rejeita quantidade zero', () => {
    const items = [{ quantity: 0, recipeId: '1', unitPriceCents: 150 }];
    expect(orderInputSchema.safeParse({ ...valid, items }).success).toBe(false);
  });

  it('rejeita cliente sem nome', () => {
    expect(orderInputSchema.safeParse({ ...valid, customer: '' }).success).toBe(false);
  });
});

describe('marginPercentSchema', () => {
  it('aceita 0% e 99,99%', () => {
    expect(marginPercentSchema.safeParse(0).success).toBe(true);
    expect(marginPercentSchema.safeParse(99.99).success).toBe(true);
  });

  it('rejeita 100% e valores negativos', () => {
    expect(marginPercentSchema.safeParse(100).success).toBe(false);
    expect(marginPercentSchema.safeParse(-1).success).toBe(false);
  });
});
