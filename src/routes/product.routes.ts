import { Router } from 'express';
import { categorizeProduct, getAllCategorizeProducts } from '../controllers/product.controller';

const router = Router();

router.post('/', categorizeProduct);
router.get('/', getAllCategorizeProducts);

export default router;
