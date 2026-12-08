import type { Request, Response } from 'express';
import { idParams } from '../../utils/validators';
import * as categoriesService from './categories.service';
import {
  createCategoryBody,
  listCategoriesQuery,
  sortCategoriesBody,
  updateCategoryBody,
} from './categories.schema';

export async function list(req: Request, res: Response) {
  res.json(await categoriesService.list(listCategoriesQuery.parse(req.query)));
}

export async function getById(req: Request, res: Response) {
  res.json(await categoriesService.getById(idParams.parse(req.params).id));
}

export async function create(req: Request, res: Response) {
  res.status(201).json(await categoriesService.create(createCategoryBody.parse(req.body)));
}

export async function update(req: Request, res: Response) {
  const { id } = idParams.parse(req.params);
  res.json(await categoriesService.update(id, updateCategoryBody.parse(req.body)));
}

export async function sort(req: Request, res: Response) {
  await categoriesService.sort(sortCategoriesBody.parse(req.body));
  res.status(204).end();
}

export async function remove(req: Request, res: Response) {
  await categoriesService.remove(idParams.parse(req.params).id);
  res.status(204).end();
}
