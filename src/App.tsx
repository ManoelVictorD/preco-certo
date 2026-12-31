import { useEffect, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db, seedExampleIfEmpty, validIngredients, validOrders, validRecipes } from './db/db';
import { IngredientesPage } from './pages/Ingredientes';
import { ReceitasPage } from './pages/Receitas';
import { PrecificarPage } from './pages/Precificar';
import { PedidosPage } from './pages/Pedidos';
import { Button } from './components/ui';

type Tab = 'ingredientes' | 'receitas' | 'precificar' | 'pedidos';

const TABS: { id: Tab; label: string }[] = [
  { id: 'ingredientes', label: 'Ingredientes' },
  { id: 'receitas', label: 'Receitas' },
  { id: 'precificar', label: 'Precificar' },
  { id: 'pedidos', label: 'Pedidos' },
];

export default function App() {
  const [tab, setTab] = useState<Tab>('ingredientes');
  // ESP-16 (WCAG 2.4.2): titulo proprio por aba, sem nome de receita
  // nem de pedido; a aba do navegador nao expoe o cardapio de ninguem.
  useEffect(() => {
    const rotulo = TABS.find((t) => t.id === tab)?.label ?? 'Preço Certo';
    document.title = `${rotulo} | Preço Certo`;
  }, [tab]);
  const [seeded, setSeeded] = useState(false);
  // useLiveQuery reage a cada escrita no Dexie: sem useEffect, sem refresh manual.
  const ingredients = validIngredients(useLiveQuery(() => db.ingredientes.orderBy('createdAt').toArray(), []) ?? []);
  const recipes = validRecipes(useLiveQuery(() => db.receitas.orderBy('createdAt').toArray(), []) ?? []);
  const orders =
    validOrders(useLiveQuery(() => db.pedidos.orderBy('createdAt').reverse().toArray(), []) ?? []);

  async function handleSeed() {
    await seedExampleIfEmpty();
    setSeeded(true);
    setTab('precificar');
  }

  return (
    <div className="min-h-screen bg-paper text-ink">
      <a
        href="#conteudo"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-terra focus:px-4 focus:py-2 focus:font-bold focus:text-white"
      >
        Pular para o conteúdo
      </a>
      <header className="border-b border-line bg-card">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-4">
          <div>
            <h1 className="font-display text-2xl font-extrabold tracking-tight text-ink">
              Preço <span className="text-terra">Certo</span>
            </h1>
            <p className="text-sm text-ink-soft">
              O preço certo de cada porção, custo exato, margem e lucro, offline.
            </p>
          </div>
          {ingredients.length === 0 && (
            <Button variant="ghost" onClick={handleSeed}>
              Carregar exemplo (brigadeiro)
            </Button>
          )}
          {seeded && (
            <p role="status" className="text-sm font-semibold text-herb">
              Exemplo carregado, veja na aba Precificar.
            </p>
          )}
        </div>
        <nav className="mx-auto max-w-5xl px-4 pb-3" aria-label="Seções do app">
          <div className="flex flex-wrap gap-2" role="tablist">
            {TABS.map((t) => (
              <button
                key={t.id}
                role="tab"
                aria-selected={tab === t.id}
                onClick={() => setTab(t.id)}
                className={`rounded-full px-4 py-2 text-sm font-bold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-terra ${
                  tab === t.id
                    ? 'bg-terra text-white'
                    : 'bg-white border border-line-warm text-ink-soft hover:bg-peach-soft'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </nav>
      </header>

      <main id="conteudo" className="mx-auto max-w-5xl px-4 py-6">
        {tab === 'ingredientes' && <IngredientesPage ingredients={ingredients} onMutate={() => {}} />}
        {tab === 'receitas' && (
          <ReceitasPage ingredients={ingredients} recipes={recipes} onMutate={() => {}} />
        )}
        {tab === 'precificar' && <PrecificarPage ingredients={ingredients} recipes={recipes} />}
        {tab === 'pedidos' && (
          <PedidosPage
            ingredients={ingredients}
            recipes={recipes}
            orders={orders}
            onMutate={() => {}}
          />
        )}
      </main>

      <footer className="mx-auto max-w-5xl px-4 pb-8 text-center text-xs text-ink-soft">
        <p>
          Seus dados ficam só neste aparelho, nada é enviado para nenhum servidor. Funciona sem
          internet depois do primeiro carregamento.
        </p>
        <p className="mt-1">
          Preço Certo · feito por Manoel Victor Duarte · código aberto (MIT)
        </p>
      </footer>
    </div>
  );
}
