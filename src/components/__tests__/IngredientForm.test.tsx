import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { IngredientForm } from '../IngredientForm';

describe('IngredientForm', () => {
  it('mostra erro quando o preço é negativo', async () => {
    const user = userEvent.setup({ delay: null });
    const onAdd = vi.fn();
    render(<IngredientForm onAdd={onAdd} />);
    await user.type(screen.getByPlaceholderText('Ex.: Leite condensado'), 'Açúcar');
    await user.type(screen.getByPlaceholderText('Ex.: 1'), '1');
    await user.type(screen.getByPlaceholderText('Ex.: 6,50'), '-5,00');
    await user.click(screen.getByRole('button', { name: 'Adicionar ingrediente' }));
    expect(await screen.findByRole('alert')).toBeInTheDocument();
    expect(onAdd).not.toHaveBeenCalled();
  });

  it('mostra erro quando o nome está vazio', async () => {
    const user = userEvent.setup({ delay: null });
    const onAdd = vi.fn();
    render(<IngredientForm onAdd={onAdd} />);
    await user.click(screen.getByRole('button', { name: 'Adicionar ingrediente' }));
    expect(await screen.findAllByRole('alert')).not.toHaveLength(0);
    expect(onAdd).not.toHaveBeenCalled();
  });

  it('envia nome, unidade, quantidade e preço em centavos quando válido', async () => {
    const user = userEvent.setup({ delay: null });
    const onAdd = vi.fn();
    render(<IngredientForm onAdd={onAdd} />);
    await user.type(screen.getByPlaceholderText('Ex.: Leite condensado'), 'Leite condensado');
    await user.type(screen.getByPlaceholderText('Ex.: 1'), '0,395');
    await user.type(screen.getByPlaceholderText('Ex.: 6,50'), '6,50');
    await user.click(screen.getByRole('button', { name: 'Adicionar ingrediente' }));
    expect(onAdd).toHaveBeenCalledWith({
      name: 'Leite condensado',
      priceCents: 650,
      purchaseQuantity: 0.395,
      purchaseUnit: 'kg',
    });
    expect(await screen.findByRole('status')).toHaveTextContent('Ingrediente salvo.');
  });
});
