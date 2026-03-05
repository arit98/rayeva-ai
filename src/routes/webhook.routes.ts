import { Router } from 'express';
import { handleWhatsAppWebhook, getAllConversations } from '../controllers/webhook.controller';

const router = Router();

router.post('/', handleWhatsAppWebhook);
router.get('/', getAllConversations);

export default router;
