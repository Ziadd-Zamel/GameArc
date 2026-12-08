import type { Request, Response } from 'express';
import { idParams } from '../../utils/validators';
import * as productsService from './products.service';
import { createProductBody, listProductsQuery, updateProductBody } from './products.schema';

export async function list(req: Request, res: Response) {
  res.json(await productsService.list(listProductsQuery.parse(req.query)));
}

export async function getById(req: Request, res: Response) {
  res.json(await productsService.getById(idParams.parse(req.params).id));
}

export async function create(req: Request, res: Response) {
  res.status(201).json(await productsService.create(createProductBody.parse(req.body)));
}

export async function update(req: Request, res: Response) {
  const { id } = idParams.parse(req.params);
  res.json(await productsService.update(id, updateProductBody.parse(req.body)));
}

export async function remove(req: Request, res: Response) {
  await productsService.remove(idParams.parse(req.params).id);
  res.status(204).end();
}
