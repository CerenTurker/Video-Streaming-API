import { Router } from 'express';
import {
  likeVideo,
  unlikeVideo,
  addComment,
  getComments,
  subscribe,
  unsubscribe,
} from '../controllers/interaction.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

router.post('/videos/:videoId/like', authenticate, likeVideo);
router.delete('/videos/:videoId/like', authenticate, unlikeVideo);
router.post('/videos/:videoId/comments', authenticate, addComment);
router.get('/videos/:videoId/comments', getComments);
router.post('/channels/:channelId/subscribe', authenticate, subscribe);
router.delete('/channels/:channelId/unsubscribe', authenticate, unsubscribe);

export default router;
