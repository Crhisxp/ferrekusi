export class CantidadDecimal {
  private readonly value: number;

  private constructor(value: number) {
    this.value = value;
  }

  public static create(value: number): CantidadDecimal {
    if (typeof value !== 'number' || isNaN(value)) {
      throw new Error('La cantidad debe ser un número válido');
    }
    if (value < 0) {
      throw new Error('La cantidad no puede ser negativa');
    }
    
    // Validar precisión decimal (máximo 3 decimales)
    const multiplied = value * 1000;
    if (Math.abs(multiplied - Math.round(multiplied)) > 1e-9) {
      throw new Error('La cantidad no puede exceder la precisión de 3 decimales');
    }

    return new CantidadDecimal(value);
  }

  public getValue(): number {
    return this.value;
  }

  public equals(other: CantidadDecimal): boolean {
    return this.value === other.getValue();
  }
}
