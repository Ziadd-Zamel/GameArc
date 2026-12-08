import type { Request, Response } from 'express';
import { idParams } from '../../utils/validators';
import * as regionsService from './regions.service';
import { createRegionBody, listRegionsQuery, updateRegionBody } from './regions.schema';

export async function list(req: Request, res: Response) {
  res.json(await regionsService.list(listRegionsQuery.parse(req.query)));
}

export async function getById(req: Request, res: Response) {
  res.json(await regionsService.getById(idParams.parse(req.params).id));
}

export async function create(req: Request, res: Response) {
  res.status(201).json(await regionsService.create(createRegionBody.parse(req.body)));
}

export async function update(req: Request, res: Response) {
  const { id } = idParams.parse(req.params);
  res.json(await regionsService.update(id, updateRegionBody.parse(req.body)));
}

export async function remove(req: Request, res: Response) {
  await regionsService.remove(idParams.parse(req.params).id);
  res.status(204).end();
}
