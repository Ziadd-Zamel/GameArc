import type { Request, Response } from 'express';
import { idParams } from '../../utils/validators';
import * as zonesService from './zones.service';
import { createZoneBody, listZonesQuery, updateZoneBody } from './zones.schema';

export async function list(req: Request, res: Response) {
  res.json(await zonesService.list(listZonesQuery.parse(req.query)));
}

export async function getById(req: Request, res: Response) {
  res.json(await zonesService.getById(idParams.parse(req.params).id));
}

export async function create(req: Request, res: Response) {
  res.status(201).json(await zonesService.create(createZoneBody.parse(req.body)));
}

export async function update(req: Request, res: Response) {
  const { id } = idParams.parse(req.params);
  res.json(await zonesService.update(id, updateZoneBody.parse(req.body)));
}

export async function remove(req: Request, res: Response) {
  await zonesService.remove(idParams.parse(req.params).id);
  res.status(204).end();
}
