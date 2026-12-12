/**
 * db.ts — persistência local com Dexie (IndexedDB).
 *
 * Tudo fica no aparelho da usuária: nenhum dado sai do navegador, não há
 * servidor nem conta. O PWA funciona offline porque os dados já estão aqui.
 */
import Dexie, { type EntityTable } from 'dexie';
import { baseUnitOf, toBaseQuantity, type PurchaseUnit } from '../lib/pricing';
import { z } from 'zod';

export interface Ingredient {
  id?: number;
  /** Nome do ingrediente, ex.: "Leite condensado". */
  name: string;
  /** Unidade em que foi comprado: kg, L ou un. */
  purchaseUnit: PurchaseUnit;
  /** Quantidade comprada, já convertida para a unidade-base (g, ml ou un). */
  purchaseQtyBase: number;
  /** Preço pago pela quantidade comprada, em centavos inteiros. */
  priceCents: number;
  createdAt: number;
}

export interface RecipeItem {
  ingredientId: number;
  /** Quantidade usada por receita inteira, na unidade-base (g, ml ou un). */
  quantityUsedBase: number;
}

export interface Recipe {
  id?: number;
  name: string;
  /** Quantas porções a receita rende. */
  servings: number;
  items: RecipeItem[];
  /** Custo fixo da receita inteira (gás, energia, embalagem), em centavos. */
  fixedCostCents: number;
  createdAt: number;
}

export interface OrderItem {
  recipeId: number;
  quantity: number;
  /** Preço cobrado por porção neste pedido, em centavos. */
  unitPriceCents: number;
  /** Foto no ato da venda: nome e custo por porção não mudam depois. */
  recipeName?: string;
  costPerServingCents?: number;
}

export interface Order {
  id?: number;
  customer: string;
  items: OrderItem[];
  note: string;
  /** 'aberto' = a entregar; 'entregue' = já entregue. */
  status: 'aberto' | 'entregue';
  createdAt: number;
}

class PrecoCertoDB extends Dexie {
  ingredientes!: EntityTable<Ingredient, 'id'>;
  receitas!: EntityTable<Recipe, 'id'>;
  pedidos!: EntityTable<Order, 'id'>;

  constructor() {
    super('preco-certo');
    this.version(1).stores({
      ingredientes: '++id, name, createdAt',
      pedidos: '++id, customer, status, createdAt',
      receitas: '++id, name, createdAt',
    });
  }
}

export const db = new PrecoCertoDB();

/** Adiciona um ingrediente convertendo a quantidade para a unidade-base. */
export async function addIngredient(input: {
  name: string;
  purchaseUnit: PurchaseUnit;
  purchaseQuantity: number;
  priceCents: number;
}): Promise<number> {
  const id = await db.ingredientes.add({
    createdAt: Date.now(),
    name: input.name.trim(),
    priceCents: input.priceCents,
    purchaseQtyBase: toBaseQuantity(input.purchaseQuantity, input.purchaseUnit),
    purchaseUnit: input.purchaseUnit,
  });
  if (id === undefined) throw new Error('Falha ao salvar o ingrediente.');
  return id;
}

/**
 * Dados de exemplo (brigadeiro gourmet) para a primeira abertura do app.
 * Só insere quando o banco está vazio — nunca apaga nada.
 */
export async function seedExampleIfEmpty(): Promise<boolean> {
  return db.transaction('rw', [db.ingredientes, db.receitas], async () => {
    const count = await db.ingredientes.count();
    if (count > 0) return false;
    const now = Date.now();
    const leiteId = await db.ingredientes.add({
      createdAt: now, name: 'Leite condensado', priceCents: 650,
      purchaseQtyBase: toBaseQuantity(0.395, 'kg'), purchaseUnit: 'kg',
    });
    const chocolateId = await db.ingredientes.add({
      createdAt: now, name: 'Chocolate em pó 50%', priceCents: 1890,
      purchaseQtyBase: toBaseQuantity(0.2, 'kg'), purchaseUnit: 'kg',
    });
    const manteigaId = await db.ingredientes.add({
      createdAt: now, name: 'Manteiga sem sal', priceCents: 1290,
      purchaseQtyBase: toBaseQuantity(0.2, 'kg'), purchaseUnit: 'kg',
    });
    const granuladoId = await db.ingredientes.add({
      createdAt: now, name: 'Granulado', priceCents: 990,
      purchaseQtyBase: toBaseQuantity(0.5, 'kg'), purchaseUnit: 'kg',
    });
    if (leiteId === undefined || chocolateId === undefined ||
        manteigaId === undefined || granuladoId === undefined) {
      throw new Error('Falha ao criar os ingredientes de exemplo.');
    }
    await db.receitas.add({
      createdAt: now, fixedCostCents: 300,
      items: [
        { ingredientId: leiteId, quantityUsedBase: 395 },
        { ingredientId: chocolateId, quantityUsedBase: 40 },
        { ingredientId: manteigaId, quantityUsedBase: 20 },
        { ingredientId: granuladoId, quantityUsedBase: 100 },
      ],
      name: 'Brigadeiro gourmet', servings: 20,
    });
    return true;
  });
}

/** Rótulo da unidade-base para exibir na interface. */
export function baseUnitLabel(unit: PurchaseUnit): string {
  return baseUnitOf(unit);
}

// Validação na leitura (A10): registro corrompido/adulterado no
// IndexedDB é descartado em vez de quebrar o render.
const ingredientRow = z.object({
  id: z.number().optional(), name: z.string().max(200),
  purchaseUnit: z.enum(['kg', 'L', 'un']),
  purchaseQtyBase: z.number().finite().positive(),
  priceCents: z.number().int().min(0), createdAt: z.number().finite(),
});
const recipeRow = z.object({
  id: z.number().optional(), name: z.string().max(200),
  servings: z.number().int().positive().max(10_000),
  items: z.array(z.object({
    ingredientId: z.number(), quantityUsedBase: z.number().finite().positive(),
  })).max(100),
  fixedCostCents: z.number().int().min(0), createdAt: z.number().finite(),
});
const orderRow = z.object({
  id: z.number().optional(), customer: z.string().max(200),
  items: z.array(z.object({
    recipeId: z.number(), quantity: z.number().int().positive().max(10_000),
    unitPriceCents: z.number().int().min(0),
    recipeName: z.string().max(200).optional(),
    costPerServingCents: z.number().int().min(0).optional(),
  })).max(100),
  note: z.string().max(500), status: z.enum(['aberto', 'entregue']),
  createdAt: z.number().finite(),
});

export function validIngredients(rows: unknown[]): Ingredient[] {
  return rows.filter((r): r is Ingredient => ingredientRow.safeParse(r).success);
}
export function validRecipes(rows: unknown[]): Recipe[] {
  return rows.filter((r): r is Recipe => recipeRow.safeParse(r).success);
}
export function validOrders(rows: unknown[]): Order[] {
  return rows.filter((r): r is Order => orderRow.safeParse(r).success);
}
