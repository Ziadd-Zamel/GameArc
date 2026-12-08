import type { Request, Response } from 'express';
import * as packagesService from './packages.service';
import {
  addRegionBody,
  createPackageBody,
  offerSearchQuery,
  packageParams,
  productParams,
  productRegionParams,
  saveGroupsBody,
  sortBody,
  updatePackageBody,
  updateRegionBody,
} from './packages.schema';

export async function getTree(req: Request, res: Response) {
  res.json(await packagesService.getTree(productParams.parse(req.params).id));
}

export async function searchOffers(req: Request, res: Response) {
  const { id } = productParams.parse(req.params);
  res.json(await packagesService.searchOffers(id, offerSearchQuery.parse(req.query)));
}

export async function addRegion(req: Request, res: Response) {
  const { id } = productParams.parse(req.params);
  res.status(201).json(await packagesService.addRegion(id, addRegionBody.parse(req.body).regionId));
}

export async function updateRegion(req: Request, res: Response) {
  const { id, linkId } = productRegionParams.parse(req.params);
  await packagesService.updateRegion(id, linkId, updateRegionBody.parse(req.body));
  res.status(204).end();
}

export async function removeRegion(req: Request, res: Response) {
  const { id, linkId } = productRegionParams.parse(req.params);
  await packagesService.removeRegion(id, linkId);
  res.status(204).end();
}

export async function sortRegions(req: Request, res: Response) {
  const { id } = productParams.parse(req.params);
  await packagesService.sortRegions(id, sortBody.parse(req.body).ids);
  res.status(204).end();
}

export async function createPackage(req: Request, res: Response) {
  const { id, linkId } = productRegionParams.parse(req.params);
  res.status(201).json(await packagesService.createPackage(id, linkId, createPackageBody.parse(req.body)));
}

export async function updatePackage(req: Request, res: Response) {
  const { id, packageId } = packageParams.parse(req.params);
  await packagesService.updatePackage(id, packageId, updatePackageBody.parse(req.body));
  res.status(204).end();
}

export async function removePackage(req: Request, res: Response) {
  const { id, packageId } = packageParams.parse(req.params);
  await packagesService.removePackage(id, packageId);
  res.status(204).end();
}

export async function saveGroups(req: Request, res: Response) {
  const { id } = productParams.parse(req.params);
  await packagesService.saveGroups(id, saveGroupsBody.parse(req.body));
  res.status(204).end();
}

export async function sortPackages(req: Request, res: Response) {
  const { id, linkId } = productRegionParams.parse(req.params);
  await packagesService.sortPackages(id, linkId, sortBody.parse(req.body).ids);
  res.status(204).end();
}
