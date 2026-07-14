import { Request, Response } from 'express';
import { RegistrarPedidoWebUseCase } from '../../../application/use-cases/RegistrarPedidoWebUseCase.js';

export class OrdenWebController {
  constructor(
    private readonly registrarPedidoUseCase: RegistrarPedidoWebUseCase
  ) {}

  public async registrarPedidoWeb(req: Request, res: Response): Promise<void> {
    try {
      const { telefono_contacto, modalidad_entrega, direccion_despacho, items } = req.body;

      if (!telefono_contacto || !modalidad_entrega || !items) {
        res.status(400).json({
          success: false,
          error: 'Faltan parámetros obligatorios para registrar la orden.'
        });
        return;
      }

      const response = await this.registrarPedidoUseCase.execute({
        telefono_contacto,
        modalidad_entrega,
        direccion_despacho,
        items
      });

      res.status(201).json({
        success: true,
        data: response
      });
    } catch (error: any) {
      console.error('Error en OrdenWebController:', error);
      if (error.message && (error.message.includes('obligatoria') || error.message.includes('obligatorio') || error.message.includes('mayor a cero'))) {
        res.status(422).json({
          success: false,
          error: error.message
        });
      } else {
        res.status(500).json({
          success: false,
          error: error.message || 'Error interno del servidor.'
        });
      }
    }
  }
}
