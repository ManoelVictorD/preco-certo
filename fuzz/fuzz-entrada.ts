// fuzz-entrada.ts — fuzzing da entrada não confiável (A46, 14/12/2026).
//
// Entrada NÃO CONFIÁVEL: ingredientes, preços, receitas e pedidos que a
// usuária digita. Propriedades: safeParse nunca lança para QUALQUER
// valor JSON; valor aceito respeita os limites de src/lib/schemas.ts;
// parseBRLToCents nunca devolve negativo/não-inteiro; o cálculo de preço
// (pricing.ts) nunca devolve custo/preço negativo nem NaN para entradas
// dentro dos limites — margem < 100% sempre produz preço >= custo.
import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { parseBRLToCents } from '../src/lib/money';
import {
  costPerServingCents,
  orderTotals,
  suggestedPriceCents,
} from '../src/lib/pricing';
import {
  ingredientInputSchema,
  marginPercentSchema,
  orderInputSchema,
  recipeInputSchema,
} from '../src/lib/schemas';

const RUNS = Number(
  (globalThis as { process?: { env?: Record<string, string | undefined> } })
    .process?.env?.['FUZZ_RUNS'] ?? 1000,
);
const MAX_CENTS = 9_999_999_999;

const SCHEMAS = [
  ['ingredient', ingredientInputSchema],
  ['recipe', recipeInputSchema],
  ['order', orderInputSchema],
  ['margin', marginPercentSchema],
] as const;

describe('fuzzing da entrada (A46)', () => {
  for (const [name, schema] of SCHEMAS) {
    it(`safeParse de ${name} nunca lança exceção`, () => {
      fc.assert(
        fc.property(fc.jsonValue(), (raw) => {
          expect(typeof schema.safeParse(raw).success).toBe('boolean');
        }),
        { numRuns: RUNS },
      );
    });
  }

  it('ingrediente/receita aceitos respeitam os limites documentados', () => {
    fc.assert(
      fc.property(fc.jsonValue(), (raw) => {
        const ing = ingredientInputSchema.safeParse(raw);
        if (ing.success) {
          expect(Number.isInteger(ing.data.priceCents)).toBe(true);
          expect(ing.data.priceCents).toBeGreaterThanOrEqual(0);
          expect(ing.data.priceCents).toBeLessThanOrEqual(MAX_CENTS);
          expect(ing.data.purchaseQuantity).toBeGreaterThan(0);
          expect(ing.data.purchaseQuantity).toBeLessThanOrEqual(100_000);
        }
        const rec = recipeInputSchema.safeParse(raw);
        if (rec.success) {
          expect(rec.data.items.length).toBeGreaterThanOrEqual(1);
          expect(rec.data.items.length).toBeLessThanOrEqual(100);
          expect(rec.data.servings).toBeGreaterThanOrEqual(1);
          expect(rec.data.servings).toBeLessThanOrEqual(10_000);
        }
      }),
      { numRuns: RUNS },
    );
  });

  it('parseBRLToCents: qualquer texto -> null ou centavos inteiros >= 0', () => {
    fc.assert(
      fc.property(fc.string({ maxLength: 64 }), (text) => {
        const cents = parseBRLToCents(text);
        if (cents === null) return;
        expect(Number.isInteger(cents)).toBe(true);
        expect(cents).toBeGreaterThanOrEqual(0);
      }),
      { numRuns: RUNS },
    );
  });

  it('preço sugerido >= custo e finito para margem em [0, 99.99]', () => {
    fc.assert(
      fc.property(
        fc.integer({ max: 1_000_000_000, min: 0 }),
        fc.double({ max: 99.99, min: 0, noNaN: true }),
        (cost, margin) => {
          const price = suggestedPriceCents(cost, margin);
          expect(Number.isInteger(price)).toBe(true);
          expect(price).toBeGreaterThanOrEqual(cost);
        },
      ),
      { numRuns: RUNS },
    );
  });

  it('custo por porção e total do pedido nunca negativos nem NaN', () => {
    const item = fc.record({
      ingredient: fc.record({
        priceCents: fc.integer({ max: 1_000_000, min: 0 }),
        purchaseQtyBase: fc.double({ max: 100_000, min: 0.01, noNaN: true }),
      }),
      qtyUsedBase: fc.double({ max: 100_000, min: 0, noNaN: true }),
    });
    const line = fc.record({
      costPerServingCents: fc.integer({ max: 1_000_000, min: 0 }),
      quantity: fc.integer({ max: 10_000, min: 1 }),
      unitPriceCents: fc.integer({ max: 1_000_000, min: 0 }),
    });
    fc.assert(
      fc.property(
        fc.array(item, { maxLength: 100 }),
        fc.integer({ max: 1_000_000, min: 0 }),
        fc.integer({ max: 10_000, min: 1 }),
        fc.array(line, { maxLength: 100 }),
        (items, fixed, servings, lines) => {
          // Overflow acima do inteiro seguro é fail-closed (RangeError),
          // nunca custo errado silencioso — desfecho válido do fuzz.
          try {
            const perServing = costPerServingCents(items, fixed, servings);
            expect(Number.isInteger(perServing)).toBe(true);
            expect(perServing).toBeGreaterThanOrEqual(0);
          } catch (e) {
            expect(e).toBeInstanceOf(RangeError);
          }
          const totals = orderTotals(lines);
          // Receita/custo nunca negativos; lucro pode ser negativo
          // (venda abaixo do custo) mas sempre receita - custo, finito.
          expect(totals.revenueCents).toBeGreaterThanOrEqual(0);
          expect(totals.costCents).toBeGreaterThanOrEqual(0);
          expect(totals.profitCents).toBe(totals.revenueCents - totals.costCents);
          expect(Number.isSafeInteger(totals.profitCents)).toBe(true);
        },
      ),
      { numRuns: RUNS },
    );
  });
});
