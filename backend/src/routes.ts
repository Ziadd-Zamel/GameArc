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
import homeSlidesRoutes from './modules/home-slides/home-slides.routes';
import storePagesRoutes from './modules/store-pages/store-pages.routes';
import homePageRoutes from './modules/home-page/home-page.routes';
import avatarsRoutes from './modules/avatars/avatars.routes';
import storeRoutes from './modules/store/store.routes';
import zonesRoutes from './modules/zones/zones.routes';
import activityRoutes from './modules/activity/activity.routes';
import overviewRoutes from './modules/overview/overview.routes';
import checkoutRoutes from './modules/checkout/checkout.routes';
import analyticsRoutes from './modules/analytics/analytics.routes';
import { pixelRoutes, storeTrackingRoutes } from './modules/analytics/analytics.routes';
import discountsRoutes from './modules/discounts/discounts.routes';
import reviewsRoutes from './modules/reviews/reviews.routes';
import { logAdminChanges } from './middlewares/activity';

import steamGamesRoutes from './modules/steam-games/steam-games.routes';
import paymentProvidersRoutes from './modules/payments/payment-providers.routes';

/** All versioned API routes, mounted at /api/v1. Register new modules here. */

const api = Router();

// Every admin change made in the dashboard goes to the activity log
api.use(logAdminChanges);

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
api.use('/steam-games', steamGamesRoutes);
api.use('/content-templates', contentTemplatesRoutes);
api.use('/uploads', uploadsRoutes);
api.use('/settings', settingsRoutes);
api.use('/orders', ordersRoutes);
api.use('/payment-providers', paymentProvidersRoutes);
api.use('/home-slides', homeSlidesRoutes);
api.use('/store-pages', storePagesRoutes);
api.use('/home-page', homePageRoutes);
api.use('/avatars', avatarsRoutes);
api.use('/store', storeTrackingRoutes);
api.use('/store', storeRoutes);
api.use('/activity', activityRoutes);
api.use('/overview', overviewRoutes);
api.use('/checkout', checkoutRoutes);
api.use('/analytics', analyticsRoutes);
api.use('/tracking-pixels', pixelRoutes);

api.use('/coupons', discountsRoutes);
api.use('/reviews', reviewsRoutes);

export default api;
