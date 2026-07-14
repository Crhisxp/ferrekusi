import { Request, Response } from 'express';
import { ProcesarVentaUseCase } from '../../../application/use-cases/ProcesarVentaUseCase.js';
import { SincronizarVentaOfflineUseCase } from '../../../application/use-cases/SincronizarVentaOfflineUseCase.js';

export class VentaController {
  constructor(
    private readonly procesarVentaUseCase: ProcesarVentaUseCase,
    private readonly sincronizarVentaUseCase: SincronizarVentaOfflineUseCase
  ) {}

  public async procesarVenta(req: Request, res: Response): Promise<void> {
    try {
      const { operario_id, tipo_comprobante, medio_pago, monto_pagado, items } = req.body;
      
      // Validación básica estructural
      if (!operario_id || !tipo_comprobante || !medio_pago || monto_pagado === undefined || !items) {
        res.status(400).json({
          success: false,
          error: 'Faltan parámetros obligatorios en la solicitud.'
        });
        return;
      }

      const response = await this.procesarVentaUseCase.execute({
        operario_id,
        tipo_comprobante,
        medio_pago,
        monto_pagado,
        items
      });

      res.status(201).json({
        success: true,
        data: response
      });
    } catch (error: any) {
      if (error.message === 'Stock insuficiente' || error.message === 'Caja no abierta antes del cobro') {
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

  public async sincronizarVentaOffline(req: Request, res: Response): Promise<void> {
    try {
      const { venta_id, operario_id, tipo_comprobante, medio_pago, total, monto_pagado, vuelto, created_at, items } = req.body;

      if (!operario_id || !tipo_comprobante || !medio_pago || total === undefined || !created_at || !items) {
        res.status(400).json({
          success: false,
          error: 'Faltan parámetros de sincronización obligatorios.'
        });
        return;
      }

      const response = await this.sincronizarVentaUseCase.execute({
        venta_id,
        operario_id,
        tipo_comprobante,
        medio_pago,
        total,
        monto_pagado,
        vuelto,
        created_at,
        items
      });

      if (response.estado === 'CONTINGENCIA_ADMINISTRATIVA') {
        // Conflicto administrativo (stock o caja)
        res.status(200).json({
          success: true,
          data: response,
          warning: 'La venta ha sido enviada a revisión administrativa por discrepancia.'
        });
      } else {
        res.status(200).json({
          success: true,
          data: response
        });
      }
    } catch (error: any) {
      res.status(500).json({
        success: false,
        error: error.message || 'Error de sincronización interno.'
      });
    }
  }
}
