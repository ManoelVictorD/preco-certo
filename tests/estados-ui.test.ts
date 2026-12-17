// Estados da UI (A95) — guarda; exercício real no qa-visual (CI).
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
const html = readFileSync('index.html', 'utf8');
const ingredientes = readFileSync('src/pages/Ingredientes.tsx', 'utf8');
const ui = readFileSync('src/components/ui.tsx', 'utf8');
const qa = JSON.parse(readFileSync('scripts/qa-visual.json', 'utf8'));
describe('estados-ui: carregando, vazio, erro', () => {
  it('carregando: skeleton no #root', () => {
    expect(html).toContain('data-estado="carregando"');
    expect(qa.estados.bloquear.length).toBeGreaterThan(0);
  });
  it('vazio: nenhum ingrediente ainda', () => {
    expect(ingredientes).toContain('data-estado="vazio"');
    expect(qa.estados.vazio.esperarTexto).toContain('Nenhum ingrediente');
  });
  it('erro: campo inválido com recuperação', () => {
    expect(ui).toContain('data-estado="erro"');
    expect(qa.estados.erro.esperarTexto).toContain('Informe');
  });
});
