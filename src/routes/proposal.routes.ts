import { Router } from 'express';
import { generateB2bProposal, getAllProposals } from '../controllers/proposal.controller';

const router = Router();

router.post('/', generateB2bProposal);
router.get('/', getAllProposals);

export default router;
