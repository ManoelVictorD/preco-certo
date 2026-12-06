/**
 * money.ts — dinheiro em centavos inteiros, sempre.
 *
 * Regra da casa: nenhum cálculo em reais usa `number` com casas decimais.
 * Todo valor monetário circula como centavos inteiros (`number` inteiro) e só
 * vira texto na borda (formatação) ou vira número decimal para exibição.
 * Assim 0,1 + 0,2 nunca vira 0,30000000000000004 no bolso de ninguém.
 */

/** Formata centavos inteiros como moeda brasileira. Ex.: 1234 -> "R$ 12,34". */
export function formatBRL(cents: number): string {
  if (!Number.isInteger(cents)) {
    throw new TypeError('formatBRL espera centavos inteiros');
  }
  return new Intl.NumberFormat('pt-BR', {
    currency: 'BRL',
    style: 'currency',
  }).format(cents / 100);
}

/** Converte centavos inteiros em reais (apenas para exibição). */
export function centsToReais(cents: number): number {
  if (!Number.isInteger(cents)) {
    throw new TypeError('centsToReais espera centavos inteiros');
  }
  return cents / 100;
}

/**
 * Converte reais em centavos inteiros, arredondando meio centavo para cima.
 * A multiplicação em float pode representar 1,005 como 1,0049999..., por
 * isso o valor é normalizado para 9 casas decimais antes do arredondamento.
 * Para valores digitados pela usuária, prefira `parseBRLToCents` (exato).
 */
export function reaisToCents(reais: number): number {
  if (!Number.isFinite(reais)) {
    throw new TypeError('reaisToCents espera um número finito');
  }
  return Math.round(Number((reais * 100).toFixed(9)));
}

/**
 * Converte um texto digitado pela usuária ("12,34", "R$ 1.234,56", "12.34")
 * em centavos inteiros. Retorna `null` quando o texto não é um valor válido.
 * Aceita no máximo 2 casas decimais; valores negativos são rejeitados.
 */
export function parseBRLToCents(input: string): number | null {
  if (typeof input !== 'string') return null;
  let text = input.trim().replace(/^\s*R\$\s*/i, '').trim();
  if (text === '') return null;
  // Só dígitos, pontos, vírgula e sinal são permitidos.
  if (!/^[+-]?[\d.,\s]+$/.test(text)) return null;
  text = text.replace(/\s+/g, '');
  const hasComma = text.includes(',');
  const hasDot = text.includes('.');
  let normalized: string;
  if (hasComma && hasDot) {
    // Formato brasileiro: ponto = milhar, vírgula = decimal.
    normalized = text.replace(/\./g, '').replace(',', '.');
  } else if (hasComma) {
    normalized = text.replace(',', '.');
  } else {
    normalized = text;
  }
  // No máximo 2 casas decimais.
  if (!/^\d+(\.\d{1,2})?$/.test(normalized)) return null;
  const value = Number(normalized);
  if (!Number.isFinite(value) || value < 0) return null;
  return Math.round(value * 100);
}

/** Arredonda um valor em centavos para o centavo inteiro mais próximo (para cima). */
export function ceilCents(value: number): number {
  if (!Number.isFinite(value)) {
    throw new TypeError('ceilCents espera um número finito');
  }
  return Math.ceil(value);
}
