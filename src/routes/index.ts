import { Router } from 'express';
import productRoutes from './product.routes';
import webhookRoutes from './webhook.routes';
import proposalRoutes from './proposal.routes';
import impactRoutes from './impact.routes';
import orderRoutes from './order.routes';

const router = Router();

router.use('/categorize-products', productRoutes);
router.use('/whatsapp-webhook', webhookRoutes);
router.use('/b2b-proposals', proposalRoutes);
router.use('/impact-reports', impactRoutes);
router.use('/orders', orderRoutes);

export default router;
