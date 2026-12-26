import { type Request, type Response, Router } from 'express';
import { doc } from '../../docs/openapi';
import { authenticate, authorize } from '../../middlewares/auth';
import { addGameBody, searchGamesQuery } from './steam-games.schema';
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
  summary: 'The games whose Arabic and English texts are already written',
  auth: true,
});
router.get('/ready', authorize('catalog:write'), async (_req: Request, res: Response) => {
  res.json(await games.readyGames());
});

doc({
  method: 'post',
  path: '/steam-games',
  tag,
  summary: 'Add a Steam game as a hidden product, with its pictures, texts, editions and automatic prices',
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
