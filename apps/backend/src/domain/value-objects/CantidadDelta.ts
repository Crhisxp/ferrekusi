export class CantidadDelta {
  private readonly value: number;

  private constructor(value: number) {
    this.value = value;
  }

  public static create(value: number): CantidadDelta {
    if (typeof value !== 'number' || isNaN(value)) {
      throw new Error('La cantidad delta debe ser un número válido');
    }

    // Validar precisión decimal (máximo 3 decimales)
    const multiplied = value * 1000;
    if (Math.abs(multiplied - Math.round(multiplied)) > 1e-9) {
      throw new Error('La cantidad delta no puede exceder la precisión de 3 decimales');
    }

    return new CantidadDelta(value);
  }

  public getValue(): number {
    return this.value;
  }

  public equals(other: CantidadDelta): boolean {
    return this.value === other.getValue();
  }
}
