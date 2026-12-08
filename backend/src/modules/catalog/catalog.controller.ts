import type { Request, Response } from 'express';
import { compareOffers } from './catalog.compare';
import * as catalogService from './catalog.service';
import {
  compareQuery,
  listGiftCardsQuery,
  listGroupsQuery,
  listRegionsQuery,
  listTopupRegionsQuery,
  listTopupsQuery,
} from './catalog.schema';

export async function listTopups(req: Request, res: Response) {
  res.json(await catalogService.listTopups(listTopupsQuery.parse(req.query)));
}

export async function listGiftCards(req: Request, res: Response) {
  res.json(await catalogService.listGiftCards(listGiftCardsQuery.parse(req.query)));
}

export async function listTopupRegions(req: Request, res: Response) {
  res.json(await catalogService.listTopupRegions(listTopupRegionsQuery.parse(req.query)));
}

export async function listGames(req: Request, res: Response) {
  res.json(await catalogService.listGames(listGroupsQuery.parse(req.query)));
}

export async function listRegions(req: Request, res: Response) {
  res.json(await catalogService.listRegions(listRegionsQuery.parse(req.query)));
}

export async function listBrands(req: Request, res: Response) {
  res.json(await catalogService.listBrands(listGroupsQuery.parse(req.query)));
}

export async function compare(req: Request, res: Response) {
  res.json(await compareOffers(compareQuery.parse(req.query)));
}
