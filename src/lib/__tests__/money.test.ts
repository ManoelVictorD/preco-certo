import { describe, expect, it } from 'vitest';
import {
  ceilCents,
  centsToReais,
  formatBRL,
  parseBRLToCents,
  reaisToCents,
} from '../money';

describe('formatBRL', () => {
  it('1234 centavos -> R$ 12,34', () => {
    expect(formatBRL(1234)).toBe('R$\u00a012,34');
  });

  it('zero -> R$ 0,00', () => {
    expect(formatBRL(0)).toBe('R$\u00a00,00');
  });

  it('valor negativo formata com sinal', () => {
    expect(formatBRL(-330)).toBe('-R$\u00a03,30');
  });

  it('rejeita centavos não inteiros', () => {
    expect(() => formatBRL(12.5)).toThrow(TypeError);
  });
});

describe('conversão centavos <-> reais', () => {
  it('centsToReais divide por 100', () => {
    expect(centsToReais(1234)).toBe(12.34);
  });

  it('reaisToCents multiplica por 100 e arredonda', () => {
    expect(reaisToCents(12.34)).toBe(1234);
    // 0,1 + 0,2 em float dá 0,30000000000000004; em centavos dá 30.
    expect(reaisToCents(0.1 + 0.2)).toBe(30);
  });

  it('meio centavo arredonda para cima', () => {
    expect(reaisToCents(1.005)).toBe(101);
  });
});

describe('parseBRLToCents', () => {
  it('aceita "12,34"', () => {
    expect(parseBRLToCents('12,34')).toBe(1234);
  });

  it('aceita "R$ 1.234,56"', () => {
    expect(parseBRLToCents('R$ 1.234,56')).toBe(123_456);
  });

  it('aceita ponto como decimal ("12.34")', () => {
    expect(parseBRLToCents('12.34')).toBe(1234);
  });

  it('aceita inteiro sem casas ("12")', () => {
    expect(parseBRLToCents('12')).toBe(1200);
  });

  it('rejeita texto vazio e letras', () => {
    expect(parseBRLToCents('')).toBeNull();
    expect(parseBRLToCents('doze')).toBeNull();
  });

  it('rejeita mais de 2 casas decimais', () => {
    expect(parseBRLToCents('12,345')).toBeNull();
  });

  it('rejeita valor negativo', () => {
    expect(parseBRLToCents('-5,00')).toBeNull();
  });
});

describe('ceilCents', () => {
  it('arredonda para cima', () => {
    expect(ceilCents(118.02)).toBe(119);
    expect(ceilCents(119)).toBe(119);
  });
});
