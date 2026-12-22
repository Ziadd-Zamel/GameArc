import type { Request, Response } from 'express';
import { idParams } from '../../utils/validators';
import {
  createPixelBody,
  productsStatsQuery,
  rangeQuery,
  sessionParams,
  sessionsQuery,
  updatePixelBody,
  visitorEventsBody,
} from './analytics.schema';
import * as analytics from './analytics.service';
import * as events from './events.service';
import * as pixels from './pixels.service';

export async function storePixels(_req: Request, res: Response) {
  res.json(await pixels.forStore());
}

export async function storeEvents(req: Request, res: Response) {
  await events.ingest(visitorEventsBody.parse(req.body));
  res.status(204).end();
}

export async function overview(req: Request, res: Response) {
  res.json(await analytics.overview(rangeQuery.parse(req.query)));
}

export async function products(req: Request, res: Response) {
  res.json(await analytics.products(productsStatsQuery.parse(req.query)));
}

export async function product(req: Request, res: Response) {
  res.json(await analytics.product(idParams.parse(req.params).id, rangeQuery.parse(req.query)));
}

export async function sessions(req: Request, res: Response) {
  res.json(await analytics.sessions(sessionsQuery.parse(req.query)));
}

export async function session(req: Request, res: Response) {
  res.json(await analytics.session(sessionParams.parse(req.params).sessionId));
}

export async function listPixels(_req: Request, res: Response) {
  res.json(await pixels.list());
}

export async function createPixel(req: Request, res: Response) {
  res.status(201).json(await pixels.create(createPixelBody.parse(req.body)));
}

export async function updatePixel(req: Request, res: Response) {
  res.json(await pixels.update(idParams.parse(req.params).id, updatePixelBody.parse(req.body)));
}

export async function removePixel(req: Request, res: Response) {
  await pixels.remove(idParams.parse(req.params).id);
  res.status(204).end();
}
