import { type Request, type Response, Router } from 'express';
import { doc } from '../../docs/openapi';
import { authenticate, authorize } from '../../middlewares/auth';
import { idParams } from '../../utils/validators';
import {
  addEditionsBody,
  addGameBody,
  draftGameBody,
  listAddedQuery,
  saveEditionsBody,
  searchGamesQuery,
} from './steam-games.schema';
import * as games from './steam-games.service';

const router = Router();
const tag = 'Steam games';

router.use(authenticate);

doc({
  method: 'get',
  path: '/steam-games',
  tag,
  summary: "Search the supplier's Steam games by name or AppID, with today's cost of each edition",
  auth: true,
  query: searchGamesQuery,
});
router.get('/', authorize('catalog:write'), async (req: Request, res: Response) => {
  res.json(await games.search(searchGamesQuery.parse(req.query)));
});

doc({
  method: 'get',
  path: '/steam-games/ready',
  tag,
  summary: 'The next 20 games with written Arabic and English texts that are not added yet',
  auth: true,
});
router.get('/ready', authorize('catalog:write'), async (_req: Request, res: Response) => {
  res.json(await games.readyGames());
});

doc({
  method: 'get',
  path: '/steam-games/added',
  tag,
  summary: 'The Steam games added to the store, with the price, cost and profit of each edition',
  auth: true,
  query: listAddedQuery,
});
router.get('/added', authorize('catalog:write'), async (req: Request, res: Response) => {
  res.json(await games.listAdded(listAddedQuery.parse(req.query)));
});

doc({
  method: 'get',
  path: '/steam-games/{id}/editions',
  tag,
  summary: "An added game's editions, and the supplier's editions not sold yet",
  auth: true,
  params: idParams,
});
router.get('/:id/editions', authorize('catalog:write'), async (req: Request, res: Response) => {
  res.json(await games.editionsOf(idParams.parse(req.params).id));
});

doc({
  method: 'put',
  path: '/steam-games/{id}/editions',
  tag,
  summary: 'Set the profit, discount and visibility of editions; prices follow the cost',
  auth: true,
  params: idParams,
  body: saveEditionsBody,
});
router.put('/:id/editions', authorize('catalog:write'), async (req: Request, res: Response) => {
  res.json(await games.updateEditions(idParams.parse(req.params).id, saveEditionsBody.parse(req.body)));
});

doc({
  method: 'post',
  path: '/steam-games/{id}/editions',
  tag,
  summary: 'Sell more editions of an added game',
  auth: true,
  params: idParams,
  body: addEditionsBody,
  status: 201,
});
router.post('/:id/editions', authorize('catalog:write'), async (req: Request, res: Response) => {
  res
    .status(201)
    .json(await games.addEditions(idParams.parse(req.params).id, addEditionsBody.parse(req.body)));
});

doc({
  method: 'post',
  path: '/steam-games/draft',
  tag,
  summary: "A game's page filled in (texts, SEO, pictures) to check and edit before adding it. Adds nothing",
  auth: true,
  body: draftGameBody,
});
router.post('/draft', authorize('catalog:write'), async (req: Request, res: Response) => {
  res.json(await games.draft(draftGameBody.parse(req.body)));
});

doc({
  method: 'post',
  path: '/steam-games',
  tag,
  summary:
    'Add a Steam game with its page, editions and automatic prices. Without a page it is filled in and hidden',
  auth: true,
  body: addGameBody,
  status: 201,
});
router.post('/', authorize('catalog:write'), async (req: Request, res: Response) => {
  res.status(201).json(await games.add(addGameBody.parse(req.body)));
});

doc({
  method: 'post',
  path: '/steam-games/refresh',
  tag,
  summary: "Read today's cost and stock of every added Steam game now (also done every 30 minutes)",
  auth: true,
});
router.post('/refresh', authorize('catalog:write'), async (_req: Request, res: Response) => {
  res.json(await games.refresh());
});

export default router;
