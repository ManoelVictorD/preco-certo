import { db, type Order, type Recipe } from '../db/db';
import { indexIngredients, recipeCostPerServing } from '../lib/recipeCost';
import type { Ingredient } from '../db/db';
import { OrdersPanel, type OrderFormData } from '../components/OrdersPanel';

export function PedidosPage({
  ingredients,
  recipes,
  orders,
  onMutate,
}: {
  ingredients: Ingredient[];
  recipes: Recipe[];
  orders: Order[];
  onMutate: () => void;
}) {
  const byId = indexIngredients(ingredients);
  const costsByRecipe = new Map<number, number>();
  for (const recipe of recipes) {
    if (recipe.id === undefined) continue;
    const cost = recipeCostPerServing(recipe, byId);
    if (cost !== null) costsByRecipe.set(recipe.id, cost);
  }

  async function handleAdd(data: OrderFormData) {
    await db.pedidos.add({ ...data, createdAt: Date.now(), status: 'aberto' });
    onMutate();
  }

  return (
    <OrdersPanel
      recipes={recipes}
      costsByRecipe={costsByRecipe}
      orders={orders}
      onAdd={handleAdd}
      onToggleDelivered={async (order) => {
        if (order.id === undefined) return;
        await db.pedidos.update(order.id, {
          status: order.status === 'entregue' ? 'aberto' : 'entregue',
        });
        onMutate();
      }}
      onDelete={async (order) => {
        if (order.id === undefined) return;
        await db.pedidos.delete(order.id);
        onMutate();
      }}
    />
  );
}
