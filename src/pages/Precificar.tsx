import { useState } from 'react';
import type { Ingredient, Recipe } from '../db/db';
import { indexIngredients, recipeCostPerServing } from '../lib/recipeCost';
import { MarginSimulator } from '../components/MarginSimulator';
import { Card } from '../components/ui';

export function PrecificarPage({
  ingredients,
  recipes,
}: {
  ingredients: Ingredient[];
  recipes: Recipe[];
}) {
  const [selectedId, setSelectedId] = useState('');
  const byId = indexIngredients(ingredients);
  const recipe = recipes.find((r) => String(r.id) === selectedId);
  const cost = recipe ? recipeCostPerServing(recipe, byId) : null;

  return (
    <div className="space-y-6">
      <Card>
        <label className="block">
          <span className="mb-1 block text-sm font-semibold text-slate-200">
            Escolha a receita para precificar
          </span>
          <select
            className="w-full rounded-xl border border-slate-600 bg-slate-950 px-3 py-2.5 text-slate-100 focus:border-teal-400 focus:outline-none focus:ring-2 focus:ring-teal-400/40"
            value={selectedId}
            onChange={(event) => setSelectedId(event.target.value)}
          >
            <option value="">Escolha…</option>
            {recipes.map((r) => (
              <option key={r.id} value={String(r.id)}>
                {r.name}
              </option>
            ))}
          </select>
        </label>
      </Card>
      {recipe && cost !== null && <MarginSimulator recipe={recipe} costCents={cost} />}
      {recipe && cost === null && (
        <Card>
          <p className="text-sm text-amber-300">
            Não foi possível calcular o custo desta receita: um ingrediente dela não existe mais.
            Recrie a receita na aba Receitas.
          </p>
        </Card>
      )}
      {!recipe && recipes.length === 0 && (
        <Card>
          <p className="text-sm text-slate-300">
            Cadastre uma receita primeiro — ou toque em “Carregar exemplo” no topo para ver o app
            funcionando com brigadeiro gourmet.
          </p>
        </Card>
      )}
    </div>
  );
}
