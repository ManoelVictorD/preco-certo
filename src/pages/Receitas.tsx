import { db, type Ingredient, type Recipe } from '../db/db';
import { formatBRL } from '../lib/money';
import { indexIngredients, recipeCostPerServing } from '../lib/recipeCost';
import { RecipeForm, type RecipeFormData } from '../components/RecipeForm';
import { Button, Card } from '../components/ui';

export function ReceitasPage({
  ingredients,
  recipes,
  onMutate,
}: {
  ingredients: Ingredient[];
  recipes: Recipe[];
  onMutate: () => void;
}) {
  const byId = indexIngredients(ingredients);

  async function handleAdd(data: RecipeFormData) {
    await db.receitas.add({ ...data, createdAt: Date.now() });
    onMutate();
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_1.2fr]">
      <Card>
        <h2 className="mb-1 font-display text-lg font-extrabold">Nova receita</h2>
        <p className="mb-4 text-sm text-ink-soft">
          Informe os ingredientes e as quantidades por receita inteira. O custo por porção aparece
          na hora.
        </p>
        <RecipeForm ingredients={ingredients} onAdd={handleAdd} />
      </Card>
      <Card>
        <h2 className="mb-4 font-display text-lg font-extrabold">Suas receitas ({recipes.length})</h2>
        {recipes.length === 0 ? (
          <p className="text-sm text-ink-soft">Nenhuma receita ainda.</p>
        ) : (
          <ul className="space-y-3">
            {recipes.map((recipe) => {
              const cost = recipeCostPerServing(recipe, byId);
              return (
                <li key={recipe.id} className="rounded-xl border border-line bg-paper p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-semibold text-ink">{recipe.name}</p>
                      <p className="text-xs text-ink-soft">
                        Rende {recipe.servings} porções · custo fixo{' '}
                        {formatBRL(recipe.fixedCostCents)}
                      </p>
                      <p className="mt-1 text-sm text-ink-soft">
                        {recipe.items
                          .map((item) => {
                            const ing = byId.get(item.ingredientId);
                            const unit = ing?.purchaseUnit === 'kg' ? 'g' : ing?.purchaseUnit === 'L' ? 'ml' : 'un';
                            return `${item.quantityUsedBase} ${unit} de ${ing?.name ?? 'ingrediente'}`;
                          })
                          .join(' · ')}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs uppercase tracking-wider text-ink-soft">Custo/porção</p>
                      <p className="font-display text-xl font-extrabold tabular-nums text-herb">
                        {cost !== null ? formatBRL(cost) : '—'}
                      </p>
                    </div>
                  </div>
                  <div className="mt-3">
                    <Button
                      variant="danger"
                      onClick={async () => {
                        if (recipe.id !== undefined) {
                          await db.receitas.delete(recipe.id);
                          onMutate();
                        }
                      }}
                    >
                      Excluir
                    </Button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </Card>
    </div>
  );
}
