import { useMemo, useState, type FormEvent } from 'react';
import type { Order, Recipe } from '../db/db';
import { formatBRL, parseBRLToCents } from '../lib/money';
import { orderTotals, suggestedPriceCents } from '../lib/pricing';
import { orderInputSchema } from '../lib/schemas';
import { Button, Card, Field, inputClassName, Stat } from './ui';

export interface OrderFormData {
  customer: string;
  items: { recipeId: number; quantity: number; unitPriceCents: number; recipeName?: string; costPerServingCents?: number }[];
  note: string;
}

/**
 * Pedidos: registra cliente + itens + quantidades, mostra o lucro do pedido
 * e o resumo do dia. O preço unitário padrão é o preço sugerido com 30% de
 * margem — a usuária pode ajustar.
 */
export function OrdersPanel({
  recipes,
  costsByRecipe,
  orders,
  onAdd,
  onToggleDelivered,
  onDelete,
}: {
  recipes: Recipe[];
  costsByRecipe: Map<number, number>;
  orders: Order[];
  onAdd: (data: OrderFormData) => void;
  onToggleDelivered: (order: Order) => void;
  onDelete: (order: Order) => void;
}) {
  const [customer, setCustomer] = useState('');
  const [recipeId, setRecipeId] = useState('');
  const [quantity, setQuantity] = useState('10');
  const [unitPrice, setUnitPrice] = useState('');
  const [note, setNote] = useState('');
  const [lines, setLines] = useState<OrderFormData['items']>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saved, setSaved] = useState(false);

  const selectedRecipe = recipes.find((r) => String(r.id) === recipeId);
  const selectedCost =
    selectedRecipe && selectedRecipe.id !== undefined
      ? costsByRecipe.get(selectedRecipe.id)
      : undefined;

  // Sugere o preço com 30% de margem quando a receita é escolhida.
  function handleRecipeChange(value: string) {
    setRecipeId(value);
    const recipe = recipes.find((r) => String(r.id) === value);
    if (recipe?.id !== undefined) {
      const cost = costsByRecipe.get(recipe.id);
      if (cost !== undefined) {
        setUnitPrice(formatBRL(suggestedPriceCents(cost, 30)).replace('R$\u00a0', ''));
      }
    }
  }

  function addLine() {
    const priceCents = parseBRLToCents(unitPrice);
    const qty = Number(quantity);
    if (!selectedRecipe?.id || priceCents === null || !Number.isInteger(qty) || qty <= 0) {
      setErrors({ line: 'Escolha uma receita, uma quantidade válida e um preço válido.' });
      return;
    }
    setErrors({});
    setLines((current) => [
      ...current,
      {
        quantity: qty,
        recipeId: selectedRecipe.id as number,
        unitPriceCents: priceCents,
        recipeName: selectedRecipe.name,
        costPerServingCents: costsByRecipe.get(selectedRecipe.id as number) ?? 0,
      },
    ]);
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setSaved(false);
    const parsed = orderInputSchema.safeParse({ customer, items: lines, note });
    if (!parsed.success) {
      const fieldErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? 'form');
        fieldErrors[key] = issue.message;
      }
      setErrors(fieldErrors);
      return;
    }
    setErrors({});
    onAdd({
      customer: parsed.data.customer,
      items: parsed.data.items.map((item, i) => ({
        quantity: item.quantity,
        recipeId: Number(item.recipeId),
        unitPriceCents: item.unitPriceCents,
        recipeName: lines[i]?.recipeName,
        costPerServingCents: lines[i]?.costPerServingCents,
      })),
      note: parsed.data.note,
    });
    setCustomer('');
    setNote('');
    setLines([]);
    setSaved(true);
  }

  const draftTotals = useMemo(() => {
    if (lines.length === 0) return null;
    try {
      return orderTotals(
        lines.map((line) => ({
          costPerServingCents: costsByRecipe.get(line.recipeId) ?? 0,
          quantity: line.quantity,
          unitPriceCents: line.unitPriceCents,
        })),
      );
    } catch {
      return null;
    }
  }, [lines, costsByRecipe]);

  const today = useMemo(() => {
    const start = new Date();
    start.setHours(0, 0, 0, 0);
    const todays = orders.filter((o) => o.createdAt >= start.getTime());
    let revenue = 0;
    let profit = 0;
    for (const order of todays) {
      const totals = orderTotals(
        order.items.map((item) => ({
          // Foto do ato da venda; pedido antigo sem foto usa o custo atual.
          costPerServingCents: item.costPerServingCents ?? costsByRecipe.get(item.recipeId) ?? 0,
          quantity: item.quantity,
          unitPriceCents: item.unitPriceCents,
        })),
      );
      revenue += totals.revenueCents;
      profit += totals.profitCents;
    }
    return { count: todays.length, profit, revenue };
  }, [orders, costsByRecipe]);

  if (recipes.length === 0) {
    return (
      <p className="text-sm text-ink-soft">
        Cadastre ao menos uma receita na aba <strong>Receitas</strong> antes de registrar pedidos.
      </p>
    );
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-3 gap-3">
        <Stat label="Pedidos hoje" value={String(today.count)} />
        <Stat label="Vendas hoje" value={formatBRL(today.revenue)} accent="herb" />
        <Stat
          label="Lucro hoje"
          value={formatBRL(today.profit)}
          accent={today.profit >= 0 ? 'herb' : 'red'}
        />
      </div>

      <Card>
        <h3 className="mb-4 font-display text-lg font-extrabold">Novo pedido</h3>
        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <Field label="Cliente" error={errors.customer}>
            <input
              className={inputClassName}
              value={customer}
              onChange={(event) => setCustomer(event.target.value)}
              placeholder="Ex.: Maria Silva"
              maxLength={80}
              autoComplete="off"
            />
          </Field>
          <div className="grid gap-3 sm:grid-cols-[1fr_90px_130px_auto]">
            <Field label="Receita">
              <select
                className={inputClassName}
                value={recipeId}
                onChange={(event) => handleRecipeChange(event.target.value)}
                aria-label="Receita"
              >
                <option value="">Escolha…</option>
                {recipes.map((recipe) => (
                  <option key={recipe.id} value={String(recipe.id)}>
                    {recipe.name}
                    {recipe.id !== undefined && costsByRecipe.get(recipe.id) !== undefined
                      ? ` (custo ${formatBRL(costsByRecipe.get(recipe.id) as number)})`
                      : ''}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Qtd.">
              <input
                className={inputClassName}
                value={quantity}
                onChange={(event) => setQuantity(event.target.value)}
                inputMode="numeric"
                aria-label="Quantidade"
                autoComplete="off"
              />
            </Field>
            <Field label="Preço unit. (R$)">
              <input
                className={inputClassName}
                value={unitPrice}
                onChange={(event) => setUnitPrice(event.target.value)}
                placeholder="Ex.: 1,50"
                inputMode="decimal"
                aria-label="Preço unitário em reais"
                autoComplete="off"
              />
            </Field>
            <div className="flex items-end">
              <Button variant="ghost" onClick={addLine}>
                + Item
              </Button>
            </div>
          </div>
          {selectedCost !== undefined && (
            <p className="text-xs text-ink-soft">
              Custo por porção: {formatBRL(selectedCost)} · preço sugerido (30%):{' '}
              {formatBRL(suggestedPriceCents(selectedCost, 30))}
            </p>
          )}
          {errors.line && (
            <p role="alert" className="text-xs font-semibold text-terra-dark">
              {errors.line}
            </p>
          )}
          {lines.length > 0 && (
            <ul className="space-y-1 text-sm">
              {lines.map((line, index) => {
                const recipe = recipes.find((r) => r.id === line.recipeId);
                return (
                  <li key={index} className="flex justify-between gap-2 rounded-lg border border-line bg-paper px-3 py-2">
                    <span>
                      {line.quantity}× {recipe?.name ?? 'Receita'} — {formatBRL(line.unitPriceCents)}{' '}
                      cada
                    </span>
                    <span className="font-semibold text-herb tabular-nums">
                      {formatBRL(line.unitPriceCents * line.quantity)}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
          {draftTotals && (
            <p role="status" className="rounded-xl bg-peach-soft p-3 text-sm">
              Lucro deste pedido: <strong className="text-herb tabular-nums">{formatBRL(draftTotals.profitCents)}</strong>{' '}
              (vendas {formatBRL(draftTotals.revenueCents)} − custos{' '}
              {formatBRL(draftTotals.costCents)})
            </p>
          )}
          <Field label="Observação (opcional)" error={errors.note}>
            <input
              className={inputClassName}
              value={note}
              onChange={(event) => setNote(event.target.value)}
              placeholder="Ex.: retirar às 18h"
              maxLength={200}
              autoComplete="off"
            />
          </Field>
          {errors.items && (
            <p role="alert" className="text-xs font-semibold text-terra-dark">
              {errors.items}
            </p>
          )}
          {saved && (
            <p role="status" className="text-sm font-semibold text-herb tabular-nums">
              Pedido registrado.
            </p>
          )}
          <Button type="submit" disabled={lines.length === 0}>
            Registrar pedido
          </Button>
        </form>
      </Card>

      <Card>
        <h3 className="mb-4 font-display text-lg font-extrabold">Pedidos</h3>
        {orders.length === 0 ? (
          <p className="text-sm text-ink-soft">Nenhum pedido ainda.</p>
        ) : (
          <ul className="space-y-3">
            {orders.map((order) => {
              const totals = orderTotals(
                order.items.map((item) => ({
                  costPerServingCents: costsByRecipe.get(item.recipeId) ?? 0,
                  quantity: item.quantity,
                  unitPriceCents: item.unitPriceCents,
                })),
              );
              return (
                <li
                  key={order.id}
                  className="rounded-xl border border-line bg-paper p-4"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <p className="font-semibold text-ink">
                        {order.customer}{' '}
                        <span className="text-xs font-normal text-ink-soft">
                          · {new Date(order.createdAt).toLocaleString('pt-BR')}
                        </span>
                      </p>
                      <p className="text-sm text-ink-soft">
                        {order.items
                          .map((item) => {
                            const recipe = recipes.find((r) => r.id === item.recipeId);
                            return `${item.quantity}× ${recipe?.name ?? 'Receita'}`;
                          })
                          .join(' · ')}
                      </p>
                      {order.note && <p className="text-xs text-ink-soft">Obs.: {order.note}</p>}
                    </div>
                    <div className="text-right">
                      <p className="font-display font-extrabold tabular-nums text-herb">
                        {formatBRL(totals.revenueCents)}
                      </p>
                      <p className="text-xs text-ink-soft">
                        lucro {formatBRL(totals.profitCents)}
                      </p>
                    </div>
                  </div>
                  <div className="mt-3 flex gap-2">
                    <Button
                      variant="ghost"
                      onClick={() => onToggleDelivered(order)}
                    >
                      {order.status === 'entregue' ? 'Marcar como aberto' : 'Marcar como entregue'}
                    </Button>
                    <Button variant="danger" onClick={() => onDelete(order)}>
                      Excluir
                    </Button>
                    <span className={`ml-auto self-center rounded-full px-3 py-1 text-xs font-semibold ${order.status === 'entregue' ? 'bg-herb-soft text-herb' : 'bg-peach-soft text-terra-dark'}`}>
                      {order.status === 'entregue' ? 'Entregue' : 'Aberto'}
                    </span>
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
