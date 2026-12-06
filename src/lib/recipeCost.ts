/**
 * recipeCost.ts — ponte entre o modelo do banco e as funções puras de cálculo.
 */
import type { Ingredient, Recipe } from '../db/db';
import { costPerServingCents, type RecipeItemInput } from './pricing';

/** Custo por porção de uma receita, resolvendo os ingredientes pelo id. */
export function recipeCostPerServing(
  recipe: Recipe,
  ingredientsById: Map<number, Ingredient>,
): number | null {
  const items: RecipeItemInput[] = [];
  for (const item of recipe.items) {
    const ingredient = ingredientsById.get(item.ingredientId);
    if (!ingredient) return null; // Ingrediente apagado: custo desconhecido.
    items.push({
      ingredient: {
        priceCents: ingredient.priceCents,
        purchaseQtyBase: ingredient.purchaseQtyBase,
      },
      qtyUsedBase: item.quantityUsedBase,
    });
  }
  return costPerServingCents(items, recipe.fixedCostCents, recipe.servings);
}

/** Mapa id -> ingrediente, para lookup rápido. */
export function indexIngredients(ingredients: Ingredient[]): Map<number, Ingredient> {
  const map = new Map<number, Ingredient>();
  for (const ingredient of ingredients) {
    if (ingredient.id !== undefined) map.set(ingredient.id, ingredient);
  }
  return map;
}
