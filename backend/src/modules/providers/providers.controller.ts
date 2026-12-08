import type { Request, Response } from 'express';
import { idParams } from '../../utils/validators';
import { updateProviderBody } from './providers.schema';
import * as providersService from './providers.service';

export async function list(_req: Request, res: Response) {
  res.json(await providersService.list());
}

export async function getById(req: Request, res: Response) {
  res.json(await providersService.getById(idParams.parse(req.params).id));
}

export async function update(req: Request, res: Response) {
  const { id } = idParams.parse(req.params);
  res.json(await providersService.update(id, updateProviderBody.parse(req.body)));
}

export async function balance(req: Request, res: Response) {
  res.json(await providersService.getBalance(idParams.parse(req.params).id));
}

export async function sync(req: Request, res: Response) {
  res.status(202).json(await providersService.startSync(idParams.parse(req.params).id));
}
