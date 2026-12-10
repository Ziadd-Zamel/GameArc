import type { Request, Response } from 'express';
import { idParams } from '../../utils/validators';
import * as usersService from './users.service';
import {
  changePasswordBody,
  createUserBody,
  listUsersQuery,
  updateMeBody,
  updateUserBody,
} from './users.schema';

// ---------- current user ----------

export async function getMe(req: Request, res: Response) {
  res.json(await usersService.getById(req.user!.id));
}

export async function updateMe(req: Request, res: Response) {
  res.json(await usersService.updateMe(req.user!.id, updateMeBody.parse(req.body)));
}

export async function changePassword(req: Request, res: Response) {
  const { currentPassword, newPassword } = changePasswordBody.parse(req.body);
  await usersService.changePassword(req.user!.id, currentPassword, newPassword);
  res.status(204).end();
}

// ---------- admin ----------

export async function list(req: Request, res: Response) {
  res.json(await usersService.list(listUsersQuery.parse(req.query)));
}

export async function getById(req: Request, res: Response) {
  res.json(await usersService.getById(idParams.parse(req.params).id));
}

export async function create(req: Request, res: Response) {
  res.status(201).json(await usersService.create(createUserBody.parse(req.body)));
}

export async function update(req: Request, res: Response) {
  const { id } = idParams.parse(req.params);
  res.json(await usersService.update(id, updateUserBody.parse(req.body), req.user!.id));
}

export async function remove(req: Request, res: Response) {
  await usersService.remove(idParams.parse(req.params).id, req.user!.id);
  res.status(204).end();
}

export async function summary(req: Request, res: Response) {
  res.json(await usersService.summary(idParams.parse(req.params).id));
}
