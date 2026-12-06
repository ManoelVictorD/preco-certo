import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db, seedExampleIfEmpty } from './db/db';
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
  const [seeded, setSeeded] = useState(false);
  // useLiveQuery reage a cada escrita no Dexie: sem useEffect, sem refresh manual.
  const ingredients = useLiveQuery(() => db.ingredientes.orderBy('createdAt').toArray(), []) ?? [];
  const recipes = useLiveQuery(() => db.receitas.orderBy('createdAt').toArray(), []) ?? [];
  const orders =
    useLiveQuery(() => db.pedidos.orderBy('createdAt').reverse().toArray(), []) ?? [];

  async function handleSeed() {
    await seedExampleIfEmpty();
    setSeeded(true);
    setTab('precificar');
  }

  return (
    <div className="min-h-screen bg-navy-950 text-slate-100">
      <a
        href="#conteudo"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-amber-400 focus:px-4 focus:py-2 focus:font-bold focus:text-navy-950"
      >
        Pular para o conteúdo
      </a>
      <header className="border-b border-slate-800 bg-navy-900/80">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-4">
          <div>
            <h1 className="font-display text-2xl font-extrabold tracking-tight text-slate-50">
              Preço <span className="text-teal-400">Certo</span>
            </h1>
            <p className="text-sm text-slate-400">
              O preço certo de cada porção — custo exato, margem e lucro, offline.
            </p>
          </div>
          {ingredients.length === 0 && (
            <Button variant="ghost" onClick={handleSeed}>
              Carregar exemplo (brigadeiro)
            </Button>
          )}
          {seeded && (
            <p role="status" className="text-sm font-semibold text-teal-300">
              Exemplo carregado — veja na aba Precificar.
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
                className={`rounded-full px-4 py-2 text-sm font-bold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${
                  tab === t.id
                    ? 'bg-teal-400 text-navy-950'
                    : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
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

      <footer className="mx-auto max-w-5xl px-4 pb-8 text-center text-xs text-slate-500">
        <p>
          Seus dados ficam só neste aparelho — nada é enviado para nenhum servidor. Funciona sem
          internet depois do primeiro carregamento.
        </p>
        <p className="mt-1">
          Preço Certo · feito por Manoel Victor Duarte · código aberto (MIT)
        </p>
      </footer>
    </div>
  );
}
