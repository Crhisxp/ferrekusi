import { describe, it, expect } from 'vitest';
import { CantidadDecimal } from './CantidadDecimal.js';
import { PrecioPositivo } from './PrecioPositivo.js';
import { CantidadDelta } from './CantidadDelta.js';

describe('Value Objects Unit Tests', () => {
  describe('CantidadDecimal', () => {
    it('should create a valid CantidadDecimal', () => {
      const q = CantidadDecimal.create(10.123);
      expect(q.getValue()).toBe(10.123);
    });

    it('should fail with negative quantities', () => {
      expect(() => CantidadDecimal.create(-5)).toThrow('La cantidad no puede ser negativa');
    });

    it('should fail if precision exceeds 3 decimal places', () => {
      expect(() => CantidadDecimal.create(10.1234)).toThrow('La cantidad no puede exceder la precisión de 3 decimales');
    });

    it('should recognize equality', () => {
      const q1 = CantidadDecimal.create(5.5);
      const q2 = CantidadDecimal.create(5.500);
      const q3 = CantidadDecimal.create(6.0);
      expect(q1.equals(q2)).toBe(true);
      expect(q1.equals(q3)).toBe(false);
    });

    it('should fail if parameter is not a number', () => {
      expect(() => CantidadDecimal.create(NaN)).toThrow('La cantidad debe ser un número válido');
    });
  });

  describe('PrecioPositivo', () => {
    it('should create a valid PrecioPositivo', () => {
      const p = PrecioPositivo.create(150.50);
      expect(p.getValue()).toBe(150.50);
    });

    it('should fail with negative prices', () => {
      expect(() => PrecioPositivo.create(-10)).toThrow('El precio no puede ser negativo');
    });

    it('should fail if precision exceeds 2 decimal places', () => {
      expect(() => PrecioPositivo.create(15.123)).toThrow('El precio no puede tener más de 2 decimales');
    });

    it('should recognize equality', () => {
      const p1 = PrecioPositivo.create(25.40);
      const p2 = PrecioPositivo.create(25.4);
      const p3 = PrecioPositivo.create(25.45);
      expect(p1.equals(p2)).toBe(true);
      expect(p1.equals(p3)).toBe(false);
    });

    it('should fail if parameter is not a number', () => {
      expect(() => PrecioPositivo.create(NaN)).toThrow('El precio debe ser un número válido');
    });
  });

  describe('CantidadDelta', () => {
    it('should create positive and negative deltas', () => {
      const d1 = CantidadDelta.create(5.25);
      const d2 = CantidadDelta.create(-2.1);
      expect(d1.getValue()).toBe(5.25);
      expect(d2.getValue()).toBe(-2.1);
    });

    it('should fail if parameter is not a number', () => {
      expect(() => CantidadDelta.create(NaN)).toThrow('La cantidad delta debe ser un número válido');
    });

    it('should fail if precision exceeds 3 decimal places', () => {
      expect(() => CantidadDelta.create(1.2345)).toThrow('La cantidad delta no puede exceder la precisión de 3 decimales');
    });

    it('should recognize equality', () => {
      const d1 = CantidadDelta.create(-1.5);
      const d2 = CantidadDelta.create(-1.5);
      const d3 = CantidadDelta.create(2.0);
      expect(d1.equals(d2)).toBe(true);
      expect(d1.equals(d3)).toBe(false);
    });
  });
});
