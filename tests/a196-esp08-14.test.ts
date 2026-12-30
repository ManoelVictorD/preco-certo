import { describe, expect, it } from "vitest";
import {
  marginOnPricePercent, profitCents, simulatePrice, suggestedPriceCents,
} from "../src/lib/pricing";


type CasoDePares<T extends Record<string, readonly unknown[]>> = {
  [K in keyof T]: T[K][number];
};

function casosDePares<T extends Record<string, readonly unknown[]>>(
  modelo: T,
  inviaveis: Set<string> = new Set(),
): { casos: CasoDePares<T>[]; cobertura: number; pares: number; produto: number } {
  const nomes = Object.keys(modelo) as (keyof T & string)[];
  let combinacoes: Record<string, unknown>[] = modelo[nomes[0]].map(
    (v) => ({ [nomes[0]]: v }),
  );
  for (const nome of nomes.slice(1)) {
    combinacoes = combinacoes.flatMap((c) =>
      modelo[nome].map((v) => ({ ...c, [nome]: v })),
    );
  }
  const chave = (a: string, va: unknown, b: string, vb: unknown) =>
    `${a}=${String(va)}|${b}=${String(vb)}`;
  const pares = new Set<string>();
  for (let i = 0; i < nomes.length; i += 1) {
    for (let j = i + 1; j < nomes.length; j += 1) {
      for (const va of modelo[nomes[i]]) {
        for (const vb of modelo[nomes[j]]) {
          const k = chave(nomes[i], va, nomes[j], vb);
          if (!inviaveis.has(k)) pares.add(k);
        }
      }
    }
  }
  const cobertos = new Set<string>();
  const casos: Record<string, unknown>[] = [];
  const paresDoCaso = (c: Record<string, unknown>): string[] => {
    const lista: string[] = [];
    for (let i = 0; i < nomes.length; i += 1) {
      for (let j = i + 1; j < nomes.length; j += 1) {
        lista.push(chave(nomes[i], c[nomes[i]], nomes[j], c[nomes[j]]));
      }
    }
    return lista;
  };
  while (cobertos.size < pares.size) {
    let melhor: Record<string, unknown> | null = null;
    let ganho = -1;
    for (const c of combinacoes) {
      const g = paresDoCaso(c).filter((k) => pares.has(k) && !cobertos.has(k)).length;
      if (g > ganho) { ganho = g; melhor = c; }
    }
    if (!melhor || ganho <= 0) break;
    casos.push(melhor);
    for (const k of paresDoCaso(melhor)) if (pares.has(k)) cobertos.add(k);
  }
  return {
    casos: casos as CasoDePares<T>[],
    cobertura: cobertos.size / pares.size,
    pares: pares.size,
    produto: combinacoes.length,
  };
}

describe("ESP-14 pares de custo, margem e preço de venda", () => {
  it("todos os pares viáveis com arredondamento sempre para cima", () => {
    const modelo = {
      custo: [0, 137, 2590],
      margem: [0, 30, 65],
      acrescimo: [0, 100, 900],
    };
    const { casos, cobertura, produto } = casosDePares(modelo);
    expect(cobertura).toBe(1);
    expect(casos.length).toBeLessThan(produto);
    for (const c of casos) {
      const sugerido = suggestedPriceCents(c.custo, c.margem);
      if (c.custo > 0 && c.margem > 0) {
        expect(marginOnPricePercent(sugerido, c.custo)).toBeGreaterThanOrEqual(c.margem - 0.01);
      }
      const venda = sugerido + c.acrescimo;
      const simulacao = simulatePrice(c.custo, venda);
      expect(simulacao.profitCents).toBe(profitCents(venda, c.custo));
      expect(simulacao.isProfitable).toBe(venda > c.custo);
    }
    expect(() => suggestedPriceCents(100, 100)).toThrow(RangeError);
  });
});
