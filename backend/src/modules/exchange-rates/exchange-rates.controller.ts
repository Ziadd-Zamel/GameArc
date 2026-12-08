import type { Request, Response } from 'express';
import * as exchangeRatesService from './exchange-rates.service';

export async function get(_req: Request, res: Response) {
  res.json(await exchangeRatesService.getRates());
}
