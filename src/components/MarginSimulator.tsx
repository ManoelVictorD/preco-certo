import { useMemo, useState } from 'react';
import type { Recipe } from '../db/db';
import { formatBRL, parseBRLToCents } from '../lib/money';
import { buildWhatsAppLink, marginOnPricePercent, profitCents, simulatePrice, suggestedPriceCents, whatsappShareText } from '../lib/pricing';
import { marginPercentSchema } from '../lib/schemas';
import { Field, inputClassName } from './ui';

/**
 * Precificação: margem desejada -> preço sugerido (sempre para cima) +
 * simulação "e se eu vender a R$ X?" + compartilhar no WhatsApp.
 */
export function MarginSimulator({
  recipe,
  costCents,
}: {
  recipe: Recipe;
  costCents: number;
}) {
  const [margin, setMargin] = useState('30');
  const [sellPrice, setSellPrice] = useState('');

  const marginValue = Number(margin.replace(',', '.'));
  const marginValid = marginPercentSchema.safeParse(marginValue).success;
  const suggested = useMemo(() => {
    if (!marginValid) return null;
    try {
      return suggestedPriceCents(costCents, marginValue);
    } catch {
      return null;
    }
  }, [costCents, marginValue, marginValid]);

  const sellPriceCents = parseBRLToCents(sellPrice);
  const simulation =
    sellPriceCents !== null ? simulatePrice(costCents, sellPriceCents) : null;

  const shareText =
    suggested !== null
      ? whatsappShareText(recipe.name, costCents, suggested, marginValue)
      : '';

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-line bg-paper p-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-ink-soft">
            Custo por porção
          </p>
          <p className="mt-1 font-display text-2xl font-extrabold tabular-nums text-ink">
            {formatBRL(costCents)}
          </p>
          <p className="mt-0.5 text-xs text-ink-soft">
            {recipe.name} · rende {recipe.servings} porções
          </p>
        </div>
        <div className="rounded-2xl border border-terra/40 bg-peach-soft p-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-terra-dark">
            Preço sugerido
          </p>
          <p className="mt-1 font-display text-2xl font-extrabold tabular-nums text-terra">
            {suggested !== null ? formatBRL(suggested) : '—'}
          </p>
          <p className="mt-0.5 text-xs text-ink-soft">
            {marginValid
              ? `Margem de ${marginValue}% sobre o preço · lucro de ${suggested !== null ? formatBRL(profitCents(suggested, costCents)) : '—'} por porção`
              : 'Informe uma margem válida (0 a 99,99%).'}
          </p>
        </div>
        <div className="rounded-2xl border border-line bg-paper p-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-ink-soft">
            Margem real do sugerido
          </p>
          <p className="mt-1 font-display text-2xl font-extrabold tabular-nums text-ink">
            {suggested !== null
              ? `${marginOnPricePercent(suggested, costCents).toFixed(1).replace('.', ',')}%`
              : '—'}
          </p>
          <p className="mt-0.5 text-xs text-ink-soft">O arredondamento para cima pode elevar a margem.</p>
        </div>
      </div>

      <Field
        label="Margem desejada (%)"
        hint="Percentual de lucro sobre o preço de venda. Ex.: 30% significa que de cada R$ 10,00 vendidos, R$ 3,00 são lucro."
        error={marginValid ? undefined : 'A margem precisa estar entre 0% e 99,99%.'}
      >
        <input
          className={inputClassName}
          value={margin}
          onChange={(event) => setMargin(event.target.value)}
          inputMode="decimal"
          aria-label="Margem desejada em porcentagem"
          autoComplete="off"
        />
      </Field>

      <Field
        label="Simulação: e se eu vender a R$…?"
        hint="Digite outro preço para ver o lucro e a margem dele."
      >
        <input
          className={inputClassName}
          value={sellPrice}
          onChange={(event) => setSellPrice(event.target.value)}
          placeholder="Ex.: 2,00"
          inputMode="decimal"
          autoComplete="off"
        />
      </Field>

      {simulation && (
        <div
          role="status"
          className={`rounded-xl p-4 text-sm ${
            simulation.isProfitable ? 'bg-herb-soft text-herb' : 'bg-[#FEF2F2] text-[#B91C1C]'
          }`}
        >
          Vendendo a <strong>{formatBRL(simulation.priceCents)}</strong>, o lucro é de{' '}
          <strong>{formatBRL(simulation.profitCents)}</strong> por porção (margem de{' '}
          {simulation.marginPercent.toFixed(1).replace('.', ',')}%).
          {!simulation.isProfitable && ' Atenção: esse preço dá prejuízo.'}
        </div>
      )}

      {suggested !== null && (
        <a
          href={buildWhatsAppLink(shareText)}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-herb px-4 py-2.5 text-sm font-bold text-white transition-colors hover:bg-[#365314] focus:outline-none focus-visible:ring-2 focus-visible:ring-terra"
        >
          Compartilhar preço no WhatsApp
        </a>
      )}
    </div>
  );
}
