export class PrecioPositivo {
  private readonly value: number;

  private constructor(value: number) {
    this.value = value;
  }

  public static create(value: number): PrecioPositivo {
    if (typeof value !== 'number' || isNaN(value)) {
      throw new Error('El precio debe ser un número válido');
    }
    if (value < 0) {
      throw new Error('El precio no puede ser negativo');
    }

    // Validar precisión decimal (máximo 2 decimales para dinero)
    const multiplied = value * 100;
    if (Math.abs(multiplied - Math.round(multiplied)) > 1e-9) {
      throw new Error('El precio no puede tener más de 2 decimales');
    }

    return new PrecioPositivo(value);
  }

  public getValue(): number {
    return this.value;
  }

  public equals(other: PrecioPositivo): boolean {
    return this.value === other.getValue();
  }
}
