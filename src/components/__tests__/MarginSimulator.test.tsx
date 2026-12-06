import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MarginSimulator } from '../MarginSimulator';

const recipe = {
  createdAt: 0,
  fixedCostCents: 300,
  id: 1,
  items: [],
  name: 'Brigadeiro gourmet',
  servings: 20,
};

describe('MarginSimulator', () => {
  it('mostra o preço sugerido para a margem padrão de 30%', () => {
    render(<MarginSimulator recipe={recipe} costCents={83} />);
    // 83 / 0,7 = 118,57... -> teto 119 = R$ 1,19.
    expect(screen.getByText('R$ 1,19')).toBeInTheDocument();
  });

  it('recalcula o preço sugerido quando a margem muda', async () => {
    const user = userEvent.setup({ delay: null });
    render(<MarginSimulator recipe={recipe} costCents={83} />);
    const marginInput = screen.getByLabelText('Margem desejada em porcentagem');
    await user.clear(marginInput);
    await user.type(marginInput, '50');
    // 83 / 0,5 = 166 = R$ 1,66.
    expect(await screen.findByText('R$ 1,66')).toBeInTheDocument();
  });

  it('mostra erro quando a margem é 100%', async () => {
    const user = userEvent.setup({ delay: null });
    render(<MarginSimulator recipe={recipe} costCents={83} />);
    const marginInput = screen.getByLabelText('Margem desejada em porcentagem');
    await user.clear(marginInput);
    await user.type(marginInput, '100');
    expect(await screen.findByText(/margem precisa estar entre 0% e 99,99%/)).toBeInTheDocument();
  });

  it('simula o lucro de um preço digitado', async () => {
    const user = userEvent.setup({ delay: null });
    render(<MarginSimulator recipe={recipe} costCents={83} />);
    await user.type(screen.getByPlaceholderText('Ex.: 2,00'), '2,00');
    const status = await screen.findByRole('status');
    expect(status).toHaveTextContent('R$ 1,17');
  });

  it('avisa quando o preço simulado dá prejuízo', async () => {
    const user = userEvent.setup({ delay: null });
    render(<MarginSimulator recipe={recipe} costCents={83} />);
    await user.type(screen.getByPlaceholderText('Ex.: 2,00'), '0,50');
    const status = await screen.findByRole('status');
    expect(status).toHaveTextContent('prejuízo');
  });

  it('o botão de WhatsApp aponta para wa.me com o texto do preço', () => {
    render(<MarginSimulator recipe={recipe} costCents={83} />);
    const link = screen.getByRole('link', { name: /WhatsApp/ });
    expect(link.getAttribute('href') ?? '').toMatch(/^https:\/\/wa\.me\/\?text=/);
    expect(decodeURIComponent(link.getAttribute('href') ?? '')).toContain('Brigadeiro gourmet');
  });
});
