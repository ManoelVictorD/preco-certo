// Testes antecipatórios (A109): metamórfico, golden e combinatorial.
import { describe, expect, it } from 'vitest';
import { suggestedPriceCents, toBaseQuantity } from '../pricing';

describe('antecipatório metamórfico: margem maior nunca reduz preço', () => {
  it('preço sugerido é monotônico na margem', () => {
    let anterior = 0;
    for (const margem of [0, 10, 30, 50, 70, 90, 99]) {
      const preco = suggestedPriceCents(500, margem);
      expect(preco).toBeGreaterThanOrEqual(anterior);
      anterior = preco;
    }
  });
});

describe('antecipatório golden: margem de 50% dobra o custo', () => {
  it('custo 500 com margem 50% sugere 1000', () => {
    expect(suggestedPriceCents(500, 50)).toBe(1000);
    expect(suggestedPriceCents(500, 0)).toBe(500);
  });
});

describe('antecipatório combinatorial: unidades de compra', () => {
  it.each([
    [1, 'kg', 1000],
    [0.395, 'kg', 395],
    [1, 'L', 1000],
    [0.5, 'L', 500],
    [12, 'un', 12],
  ] as const)('%s %s = %s na unidade-base', (qtd, unidade, esperado) => {
    expect(toBaseQuantity(qtd, unidade)).toBe(esperado);
  });
});
