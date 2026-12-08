import type { Request, Response } from 'express';
import { idParams } from '../../utils/validators';
import { createTemplateBody, listTemplatesQuery } from './content-templates.schema';
import * as templatesService from './content-templates.service';

export async function list(req: Request, res: Response) {
  res.json(await templatesService.list(listTemplatesQuery.parse(req.query)));
}

export async function create(req: Request, res: Response) {
  res.status(201).json(await templatesService.create(createTemplateBody.parse(req.body)));
}

export async function remove(req: Request, res: Response) {
  await templatesService.remove(idParams.parse(req.params).id);
  res.status(204).end();
}
