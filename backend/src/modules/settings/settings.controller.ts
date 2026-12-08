import type { Request, Response } from 'express';
import { updateSettingsBody } from './settings.schema';
import * as settingsService from './settings.service';

export async function get(_req: Request, res: Response) {
  res.json(await settingsService.get());
}

export async function getPublic(_req: Request, res: Response) {
  res.json(await settingsService.getPublic());
}

export async function update(req: Request, res: Response) {
  res.json(await settingsService.update(updateSettingsBody.parse(req.body)));
}
