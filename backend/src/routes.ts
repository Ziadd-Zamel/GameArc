import { Router } from 'express';
import authRoutes from './modules/auth/auth.routes';
import categoriesRoutes from './modules/categories/categories.routes';
import contentTemplatesRoutes from './modules/content-templates/content-templates.routes';
import { compareRoutes, giftCardsRoutes, topupsRoutes } from './modules/catalog/catalog.routes';
import exchangeRatesRoutes from './modules/exchange-rates/exchange-rates.routes';
import productsRoutes from './modules/products/products.routes';
import providersRoutes from './modules/providers/providers.routes';
import regionsRoutes from './modules/regions/regions.routes';
import uploadsRoutes from './modules/uploads/uploads.routes';
import settingsRoutes from './modules/settings/settings.routes';
import ordersRoutes from './modules/orders/orders.routes';
import usersRoutes from './modules/users/users.routes';
import zonesRoutes from './modules/zones/zones.routes';

/** All versioned API routes, mounted at /api/v1. Register new modules here. */
const api = Router();

api.use('/auth', authRoutes);
api.use('/users', usersRoutes);
api.use('/zones', zonesRoutes);
api.use('/providers', providersRoutes);
api.use('/topups', topupsRoutes);
api.use('/gift-cards', giftCardsRoutes);
api.use('/compare', compareRoutes);
api.use('/exchange-rates', exchangeRatesRoutes);
api.use('/regions', regionsRoutes);
api.use('/categories', categoriesRoutes);
api.use('/products', productsRoutes);
api.use('/content-templates', contentTemplatesRoutes);
api.use('/uploads', uploadsRoutes);
api.use('/settings', settingsRoutes);
api.use('/orders', ordersRoutes);

export default api;
