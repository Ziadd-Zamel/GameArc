import type { Request, Response } from 'express';
import { idParams } from '../../utils/validators';
import { listPaymentsQuery } from './payment-providers.schema';
import * as service from './payment-providers.service';

export async function overview(_req: Request, res: Response) {
  res.json(await service.overview());
}
export async function testJust2Pay(_req: Request, res: Response) {
  res.json(await service.testJust2Pay());
}
export async function listPayments(req: Request, res: Response) {
  res.json(await service.listPayments(listPaymentsQuery.parse(req.query)));
}
export async function checkPayment(req: Request, res: Response) {
  res.json(await service.checkPayment(idParams.parse(req.params).id));
}
