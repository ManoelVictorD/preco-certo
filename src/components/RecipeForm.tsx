import { useMemo, useState, type FormEvent } from 'react';
import type { Ingredient } from '../db/db';
import { formatBRL, parseBRLToCents } from '../lib/money';
import { costPerServingCents, toBaseQuantity, type RecipeItemInput } from '../lib/pricing';
import { recipeInputSchema } from '../lib/schemas';
import { Button, Field, inputClassName } from './ui';

export interface RecipeFormData {
  name: string;
  servings: number;
  fixedCostCents: number;
  items: { ingredientId: number; quantityUsedBase: number }[];
}

interface DraftItem {
  key: number;
  ingredientId: string;
  quantity: string;
}

/**
 * Cadastro de receita: ingredientes + quantidade usada por receita inteira
 * (na unidade-base: g, ml ou un) + custo fixo + rendimento. O custo por
 * porção é mostrado ao vivo, antes de salvar.
 */
export function RecipeForm({
  ingredients,
  onAdd,
}: {
  ingredients: Ingredient[];
  onAdd: (data: RecipeFormData) => void;
}) {
  const [name, setName] = useState('');
  const [servings, setServings] = useState('20');
  const [fixedCost, setFixedCost] = useState('3,00');
  const [items, setItems] = useState<DraftItem[]>([{ ingredientId: '', key: 0, quantity: '' }]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saved, setSaved] = useState(false);

  const byId = useMemo(() => new Map(ingredients.map((i) => [i.id, i])), [ingredients]);

  const preview = useMemo(() => {
    const parsedServings = Number(servings);
    const fixedCents = parseBRLToCents(fixedCost);
    if (!Number.isInteger(parsedServings) || parsedServings <= 0 || fixedCents === null) {
      return null;
    }
    const priced: RecipeItemInput[] = [];
    for (const item of items) {
      const ingredient = byId.get(Number(item.ingredientId));
      const qty = Number(item.quantity.replace(',', '.'));
      if (!ingredient || !Number.isFinite(qty) || qty <= 0) return null;
      priced.push({
        ingredient: {
          priceCents: ingredient.priceCents,
          purchaseQtyBase: ingredient.purchaseQtyBase,
        },
        qtyUsedBase: qty,
      });
    }
    if (priced.length === 0) return null;
    try {
      return costPerServingCents(priced, fixedCents, parsedServings);
    } catch {
      return null;
    }
  }, [items, servings, fixedCost, byId]);

  function updateItem(key: number, patch: Partial<DraftItem>) {
    setItems((current) => current.map((item) => (item.key === key ? { ...item, ...patch } : item)));
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setSaved(false);
    const fixedCents = parseBRLToCents(fixedCost);
    const parsed = recipeInputSchema.safeParse({
      fixedCostCents: fixedCents ?? -1,
      items: items.map((item) => ({
        ingredientId: item.ingredientId,
        quantityUsedBase: Number(item.quantity.replace(',', '.')),
      })),
      name,
      servings: Number(servings),
    });
    if (!parsed.success) {
      const fieldErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? 'form');
        fieldErrors[key] = issue.message;
      }
      if (fixedCents === null) fieldErrors.fixedCostCents = 'Informe um valor válido, ex.: 3,00.';
      setErrors(fieldErrors);
      return;
    }
    setErrors({});
    onAdd({
      fixedCostCents: parsed.data.fixedCostCents,
      items: parsed.data.items.map((item) => ({
        ingredientId: Number(item.ingredientId),
        quantityUsedBase: item.quantityUsedBase,
      })),
      name: parsed.data.name,
      servings: parsed.data.servings,
    });
    setName('');
    setServings('20');
    setFixedCost('3,00');
    setItems([{ ingredientId: '', key: Date.now(), quantity: '' }]);
    setSaved(true);
  }

  if (ingredients.length === 0) {
    return (
      <p className="text-sm text-slate-300">
        Cadastre ao menos um ingrediente na aba <strong>Ingredientes</strong> antes de criar uma
        receita.
      </p>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      <Field label="Nome da receita" error={errors.name}>
        <input
          className={inputClassName}
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="Ex.: Brigadeiro gourmet"
          maxLength={80}
          autoComplete="off"
        />
      </Field>
      <div className="grid grid-cols-2 gap-4">
        <Field
          label="Rendimento (porções)"
          error={errors.servings}
          hint="Quantas porções a receita rende."
        >
          <input
            className={inputClassName}
            value={servings}
            onChange={(event) => setServings(event.target.value)}
            placeholder="Ex.: 20"
            inputMode="numeric"
            autoComplete="off"
          />
        </Field>
        <Field
          label="Custo fixo da receita (R$)"
          error={errors.fixedCostCents}
          hint="Gás, energia, embalagem — tudo que não é ingrediente."
        >
          <input
            className={inputClassName}
            value={fixedCost}
            onChange={(event) => setFixedCost(event.target.value)}
            placeholder="Ex.: 3,00"
            inputMode="decimal"
            autoComplete="off"
          />
        </Field>
      </div>

      <fieldset className="space-y-3">
        <legend className="text-sm font-semibold text-slate-200">Ingredientes da receita</legend>
        {items.map((item) => {
          const ingredient = byId.get(Number(item.ingredientId));
          const baseLabel = ingredient
            ? ingredient.purchaseUnit === 'kg'
              ? 'g'
              : ingredient.purchaseUnit === 'L'
                ? 'ml'
                : 'un'
            : 'g/ml/un';
          return (
            <div key={item.key} className="grid grid-cols-[1fr_130px_auto] items-end gap-2">
              <Field label="Ingrediente">
                <select
                  className={inputClassName}
                  value={item.ingredientId}
                  onChange={(event) => updateItem(item.key, { ingredientId: event.target.value })}
                  aria-label="Ingrediente"
                >
                  <option value="">Escolha…</option>
                  {ingredients.map((ing) => (
                    <option key={ing.id} value={String(ing.id)}>
                      {ing.name} ({formatBRL(ing.priceCents)} /{' '}
                      {ing.purchaseQtyBase >= 1000
                        ? `${ing.purchaseQtyBase / 1000} ${ing.purchaseUnit}`
                        : `${ing.purchaseQtyBase} ${baseLabel}`}
                      )
                    </option>
                  ))}
                </select>
              </Field>
              <Field label={`Quantidade (${baseLabel})`}>
                <input
                  className={inputClassName}
                  value={item.quantity}
                  onChange={(event) => updateItem(item.key, { quantity: event.target.value })}
                  placeholder="Ex.: 395"
                  inputMode="decimal"
                  autoComplete="off"
                  aria-label="Quantidade usada"
                />
              </Field>
              <Button
                variant="ghost"
                aria-label="Remover ingrediente"
                onClick={() => setItems((current) => current.filter((i) => i.key !== item.key))}
                disabled={items.length === 1}
              >
                ✕
              </Button>
            </div>
          );
        })}
        <Button
          variant="ghost"
          onClick={() =>
            setItems((current) => [...current, { ingredientId: '', key: Date.now(), quantity: '' }])
          }
        >
          + Adicionar ingrediente
        </Button>
        {errors.items && (
          <p role="alert" className="text-xs font-semibold text-amber-400">
            {errors.items}
          </p>
        )}
      </fieldset>

      {preview !== null && (
        <p role="status" className="rounded-xl bg-slate-950 p-3 text-sm text-slate-200">
          Custo por porção: <strong className="text-teal-300">{formatBRL(preview)}</strong> (com o
          custo fixo rateado)
        </p>
      )}
      {saved && (
        <p role="status" className="text-sm font-semibold text-teal-300">
          Receita salva.
        </p>
      )}
      <Button type="submit">Salvar receita</Button>
    </form>
  );
}

/** Quantidade usada em unidade-base, para referência (usado nos testes). */
export function draftToBase(quantity: string, purchaseUnit: 'kg' | 'L' | 'un'): number {
  return toBaseQuantity(Number(quantity.replace(',', '.')), purchaseUnit);
}
