import { Router } from 'express';
import { doc } from '../../docs/openapi';
import { authenticate, authorize } from '../../middlewares/auth';
import { idParams } from '../../utils/validators';
import * as packages from './packages.controller';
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
import * as products from './products.controller';
import { createProductBody, listProductsQuery, updateProductBody } from './products.schema';

const router = Router();
const tag = 'Products';

router.use(authenticate);

doc({
  method: 'get',
  path: '/products',
  tag,
  summary: 'List products',
  auth: true,
  query: listProductsQuery,
});
router.get('/', authorize('catalog:read'), products.list);

doc({
  method: 'post',
  path: '/products',
  tag,
  summary: 'Create a product (its regions and packages are added afterwards)',
  auth: true,
  body: createProductBody,
  status: 201,
});
router.post('/', authorize('catalog:write'), products.create);

doc({ method: 'get', path: '/products/{id}', tag, summary: 'Get a product', auth: true, params: idParams });
router.get('/:id', authorize('catalog:read'), products.getById);

doc({
  method: 'patch',
  path: '/products/{id}',
  tag,
  summary: 'Update a product',
  auth: true,
  params: idParams,
  body: updateProductBody,
});
router.patch('/:id', authorize('catalog:write'), products.update);

doc({
  method: 'delete',
  path: '/products/{id}',
  tag,
  summary: 'Delete a product',
  auth: true,
  params: idParams,
  status: 204,
});
router.delete('/:id', authorize('catalog:write'), products.remove);

// ── Phase two: regions and packages ──

const regionsPath = '/products/{id}/regions/{linkId}';
const packagePath = '/products/{id}/packages/{packageId}';

doc({
  method: 'get',
  path: '/products/{id}/packages',
  tag,
  summary: "The product's regions and packages, with prices, provider items, cost and profit",
  auth: true,
  params: productParams,
});
router.get('/:id/packages', authorize('catalog:read'), packages.getTree);

doc({
  method: 'get',
  path: '/products/{id}/offers',
  tag,
  summary: "Search provider items of the product's kind to link to a package",
  auth: true,
  params: productParams,
  query: offerSearchQuery,
});
router.get('/:id/offers', authorize('catalog:read'), packages.searchOffers);

doc({
  method: 'put',
  path: '/products/{id}/groups',
  tag,
  summary: "Save the product's package groups (the whole list, top first; groups left out are deleted)",
  auth: true,
  params: productParams,
  body: saveGroupsBody,
  status: 204,
});
router.put('/:id/groups', authorize('catalog:write'), packages.saveGroups);

doc({
  method: 'post',
  path: '/products/{id}/regions',
  tag,
  summary: 'Add a region to the product',
  auth: true,
  params: productParams,
  body: addRegionBody,
  status: 201,
});
router.post('/:id/regions', authorize('catalog:write'), packages.addRegion);

doc({
  method: 'put',
  path: '/products/{id}/regions/sort',
  tag,
  summary: "Reorder the product's regions",
  auth: true,
  params: productParams,
  body: sortBody,
  status: 204,
});
router.put('/:id/regions/sort', authorize('catalog:write'), packages.sortRegions);

doc({
  method: 'patch',
  path: regionsPath,
  tag,
  summary: 'Turn a product region on or off',
  auth: true,
  params: productRegionParams,
  body: updateRegionBody,
  status: 204,
});
router.patch('/:id/regions/:linkId', authorize('catalog:write'), packages.updateRegion);

doc({
  method: 'delete',
  path: regionsPath,
  tag,
  summary: 'Remove a region and its packages from the product',
  auth: true,
  params: productRegionParams,
  status: 204,
});
router.delete('/:id/regions/:linkId', authorize('catalog:write'), packages.removeRegion);

doc({
  method: 'post',
  path: `${regionsPath}/packages`,
  tag,
  summary: 'Add a package to a product region',
  auth: true,
  params: productRegionParams,
  body: createPackageBody,
  status: 201,
});
router.post('/:id/regions/:linkId/packages', authorize('catalog:write'), packages.createPackage);

doc({
  method: 'put',
  path: `${regionsPath}/packages/sort`,
  tag,
  summary: "Reorder a region's packages",
  auth: true,
  params: productRegionParams,
  body: sortBody,
  status: 204,
});
router.put('/:id/regions/:linkId/packages/sort', authorize('catalog:write'), packages.sortPackages);

doc({
  method: 'patch',
  path: packagePath,
  tag,
  summary: 'Update a package (prices and provider items, when sent, replace the lists)',
  auth: true,
  params: packageParams,
  body: updatePackageBody,
  status: 204,
});
router.patch('/:id/packages/:packageId', authorize('catalog:write'), packages.updatePackage);

doc({
  method: 'delete',
  path: packagePath,
  tag,
  summary: 'Delete a package',
  auth: true,
  params: packageParams,
  status: 204,
});
router.delete('/:id/packages/:packageId', authorize('catalog:write'), packages.removePackage);

export default router;
