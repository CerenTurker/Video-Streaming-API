import { Router } from 'express';
import { uploadVideo, getVideos, getVideo, createTestVideo } from '../controllers/video.controller';
import { authenticate } from '../middleware/auth.middleware';
import { videoUpload } from '../config/multer';

const router = Router();

router.post('/upload', authenticate, videoUpload.single('video'), uploadVideo);
router.get('/', getVideos);
router.get('/:videoId', getVideo);
router.post('/test-video', authenticate, createTestVideo);

export default router;
