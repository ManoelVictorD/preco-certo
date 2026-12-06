import { useState, type FormEvent } from 'react';
import { parseBRLToCents } from '../lib/money';
import { ingredientInputSchema, type PurchaseUnitInput } from '../lib/schemas';
import { Button, Field, inputClassName } from './ui';

export interface IngredientFormData {
  name: string;
  purchaseUnit: PurchaseUnitInput;
  purchaseQuantity: number;
  priceCents: number;
}

/**
 * Cadastro de ingrediente. A usuária digita o preço como vê na nota
 * ("6,50") e a quantidade na unidade em que comprou ("0,395 kg"); o
 * componente converte para centavos e unidade-base antes de entregar.
 */
export function IngredientForm({ onAdd }: { onAdd: (data: IngredientFormData) => void }) {
  const [name, setName] = useState('');
  const [purchaseUnit, setPurchaseUnit] = useState<PurchaseUnitInput>('kg');
  const [purchaseQuantity, setPurchaseQuantity] = useState('');
  const [price, setPrice] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saved, setSaved] = useState(false);

  const unitHint =
    purchaseUnit === 'kg'
      ? 'Ex.: 1 kg, 0,395 kg (lata de leite condensado)'
      : purchaseUnit === 'L'
        ? 'Ex.: 1 L, 0,5 L'
        : 'Ex.: 12 unidades, 30 unidades';

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setSaved(false);
    const priceCents = parseBRLToCents(price);
    const quantity = Number(purchaseQuantity.replace(',', '.'));
    const parsed = ingredientInputSchema.safeParse({
      name,
      priceCents: priceCents ?? -1,
      purchaseQuantity: Number.isFinite(quantity) ? quantity : -1,
      purchaseUnit,
    });
    if (!parsed.success) {
      const fieldErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? 'form');
        fieldErrors[key] = issue.message;
      }
      if (priceCents === null) fieldErrors.priceCents = 'Informe um valor válido, ex.: 6,50.';
      setErrors(fieldErrors);
      return;
    }
    setErrors({});
    onAdd(parsed.data);
    setName('');
    setPurchaseQuantity('');
    setPrice('');
    setSaved(true);
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      <Field label="Nome do ingrediente" error={errors.name}>
        <input
          className={inputClassName}
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="Ex.: Leite condensado"
          maxLength={80}
          autoComplete="off"
        />
      </Field>
      <div className="grid grid-cols-2 gap-4">
        <Field label="Unidade de compra" error={errors.purchaseUnit}>
          <select
            className={inputClassName}
            value={purchaseUnit}
            onChange={(event) => setPurchaseUnit(event.target.value as PurchaseUnitInput)}
          >
            <option value="kg">kg (quilo)</option>
            <option value="L">L (litro)</option>
            <option value="un">un (unidade)</option>
          </select>
        </Field>
        <Field label="Quantidade comprada" error={errors.purchaseQuantity} hint={unitHint}>
          <input
            className={inputClassName}
            value={purchaseQuantity}
            onChange={(event) => setPurchaseQuantity(event.target.value)}
            placeholder="Ex.: 1"
            inputMode="decimal"
            autoComplete="off"
          />
        </Field>
      </div>
      <Field label="Preço pago (R$)" error={errors.priceCents} hint="O valor da nota ou da etiqueta.">
        <input
          className={inputClassName}
          value={price}
          onChange={(event) => setPrice(event.target.value)}
          placeholder="Ex.: 6,50"
          inputMode="decimal"
          autoComplete="off"
        />
      </Field>
      {saved && (
        <p role="status" className="text-sm font-semibold text-teal-300">
          Ingrediente salvo.
        </p>
      )}
      <Button type="submit">Adicionar ingrediente</Button>
    </form>
  );
}
