import { Router } from 'express';
import { generateImpactReport, getAllImpactReports } from '../controllers/impact.controller';

const router = Router();

router.post('/', generateImpactReport);
router.get('/', getAllImpactReports);

export default router;
