import { db } from '../db/db';
import type { Ingredient } from '../db/db';
import { formatBRL } from '../lib/money';
import { baseUnitLabel } from '../db/db';
import { IngredientForm, type IngredientFormData } from '../components/IngredientForm';
import { Button, Card } from '../components/ui';
import { addIngredient } from '../db/db';

export function IngredientesPage({
  ingredients,
  onMutate,
}: {
  ingredients: Ingredient[];
  onMutate: () => void;
}) {
  async function handleAdd(data: IngredientFormData) {
    await addIngredient(data);
    onMutate();
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_1.2fr]">
      <Card>
        <h2 className="mb-1 font-display text-lg font-extrabold">Novo ingrediente</h2>
        <p className="mb-4 text-sm text-ink-soft">
          Cadastre o que você comprou, com o preço pago. O app converte tudo para gramas, ml ou
          unidades.
        </p>
        <IngredientForm onAdd={handleAdd} />
      </Card>
      <Card>
        <h2 className="mb-4 font-display text-lg font-extrabold">
          Sua biblioteca ({ingredients.length})
        </h2>
        {ingredients.length === 0 ? (
          <p className="text-sm text-ink-soft" data-estado="vazio">
            Nenhum ingrediente ainda. Cadastre o primeiro ao lado — ou toque em “Carregar exemplo”
            no topo para ver o app funcionando com brigadeiro gourmet.
          </p>
        ) : (
          <ul className="space-y-2">
            {ingredients.map((ingredient) => (
              <li
                key={ingredient.id}
                className="flex items-center justify-between gap-2 rounded-xl border border-line bg-paper px-3 py-2.5"
              >
                <div>
                  <p className="font-semibold text-ink">{ingredient.name}</p>
                  <p className="text-xs text-ink-soft">
                    {formatBRL(ingredient.priceCents)} por{' '}
                    {ingredient.purchaseQtyBase >= 1000
                      ? `${ingredient.purchaseQtyBase / 1000} ${ingredient.purchaseUnit}`
                      : `${ingredient.purchaseQtyBase} ${baseUnitLabel(ingredient.purchaseUnit)}`}
                  </p>
                </div>
                <Button
                  variant="danger"
                  onClick={async () => {
                    if (ingredient.id !== undefined) {
                      await db.ingredientes.delete(ingredient.id);
                      onMutate();
                    }
                  }}
                >
                  Excluir
                </Button>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
