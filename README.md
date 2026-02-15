# 🎬 Video Streaming API

Full-featured video streaming platform API (YouTube clone) with video upload, processing, comments, likes, subscriptions, and channel management.

## 🚀 Features

### Core Features
- ✅ **User Authentication** - JWT-based auth with channel creation
- ✅ **Video Upload** - Multer file upload with validation
- ✅ **Video Management** - List, search, and filter videos
- ✅ **Channel Management** - User channels with stats
- ✅ **Comments & Replies** - Threaded comment system
- ✅ **Likes & Dislikes** - Video engagement tracking
- ✅ **Subscriptions** - Subscribe to channels
- ✅ **Watch History** - Track user viewing history
- ✅ **View Count** - Real-time view tracking
- ✅ **Notifications** - Channel activity notifications
- ✅ **Video Categories** - Organize by category
- ✅ **Tags** - Video tagging system
- ✅ **Privacy Controls** - PUBLIC, UNLISTED, PRIVATE videos

### Advanced Features
- 🔐 **Secure Authentication** - Password hashing, JWT tokens
- 📊 **Channel Statistics** - Videos count, subscribers count
- 🎯 **Video Status** - PROCESSING, READY, FAILED states
- 📈 **Analytics Ready** - Video analytics schema
- 🔍 **Search Ready** - Full-text search capability
- 💬 **Nested Comments** - Unlimited reply depth
- 🎥 **Multiple Qualities** - Support for HLS streaming
- 🖼️ **Thumbnails** - Custom thumbnail support
- ⏱️ **Duration Tracking** - Video length metadata
- 🌐 **CDN Ready** - CloudFront integration support

## 📦 Tech Stack

- **Runtime:** Node.js 18+
- **Language:** TypeScript
- **Framework:** Express.js
- **Database:** PostgreSQL 14+
- **ORM:** Prisma 5
- **File Upload:** Multer
- **Video Processing:** FFmpeg (ready to integrate)
- **Cache:** Redis 7 (optional)
- **Queue:** Bull (for video processing)
- **Storage:** Local / AWS S3 compatible
- **Authentication:** JWT (jsonwebtoken)
- **Security:** bcrypt, helmet, cors

## 🛠️ Installation

### Prerequisites

- Node.js 18+ installed
- PostgreSQL 14+ installed and running
- npm or yarn package manager
- Redis 7+ (optional, for caching)
- FFmpeg (optional, for video processing)

### Setup

1. **Clone the repository**
```bash
git clone https://github.com/CerenTurker/Video-Streaming-API.git
cd video-streaming-api
```

2. **Install dependencies**
```bash
npm install
```

3. **Configure environment variables**
```bash
cp .env.example .env
```

Edit `.env`:
```env
# Server
PORT=11000
NODE_ENV=development

# Database
DATABASE_URL="postgresql://user:password@localhost:5432/video_streaming_db?schema=public"

# JWT
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_REFRESH_SECRET=your-super-secret-refresh-key-change-this
JWT_EXPIRES_IN=1h
JWT_REFRESH_EXPIRES_IN=7d

# Redis (optional)
REDIS_HOST=localhost
REDIS_PORT=6379

# Storage
STORAGE_PATH=./storage
MAX_VIDEO_SIZE=500000000
ALLOWED_VIDEO_FORMATS=mp4,avi,mov,mkv,webm

# App
APP_URL=http://localhost:11000
FRONTEND_URL=http://localhost:3000
```

4. **Create database**
```bash
createdb video_streaming_db
```

5. **Run migrations**
```bash
npx prisma migrate dev
```

6. **Generate Prisma Client**
```bash
npx prisma generate
```

7. **Start development server**
```bash
npm run dev
```

Server runs on `http://localhost:11000`

## 📍 API Endpoints

### 🔐 Authentication

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/api/auth/register` | Register user & create channel | ❌ |
| POST | `/api/auth/login` | Login user | ❌ |
| GET | `/api/auth/me` | Get current user & channel stats | ✅ |

### 🎬 Videos

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/api/videos/upload` | Upload video | ✅ |
| GET | `/api/videos` | Get videos (paginated) | ❌ |
| GET | `/api/videos/:videoId` | Get video details | ❌ |
| POST | `/api/videos/test-video` | Create test video (dev only) | ✅ |

**Query Parameters for GET /api/videos:**
- `page` - Page number (default: 1)
- `limit` - Videos per page (default: 20)
- `categoryId` - Filter by category
- `userId` - Filter by channel/user

### 👍 Interactions

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/api/videos/:videoId/like` | Like video | ✅ |
| DELETE | `/api/videos/:videoId/like` | Remove like | ✅ |
| POST | `/api/videos/:videoId/comments` | Add comment | ✅ |
| GET | `/api/videos/:videoId/comments` | Get comments | ❌ |

### 👥 Subscriptions

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/api/channels/:channelId/subscribe` | Subscribe to channel | ✅ |
| DELETE | `/api/channels/:channelId/unsubscribe` | Unsubscribe | ✅ |

## 🗂️ Database Schema

### User (Channel)
- Authentication & channel information
- Channel name, avatar, banner, description
- Verification status
- Relations: videos, comments, likes, subscriptions, watch history

### Video
- Complete video metadata
- Title, description, tags, category
- Video URL, thumbnail, duration
- Status: PROCESSING, READY, FAILED
- Visibility: PUBLIC, UNLISTED, PRIVATE
- View count tracking
- HLS URL support for streaming
- Relations: user, comments, likes, playlists, watch history

### Comment
- Threaded comment system
- Parent/child relationships for replies
- Relations: video, user, parent, replies

### Like & Dislike
- User engagement tracking
- Unique constraints per video/user

### Subscription
- Channel subscription management
- Subscriber and channel relationships
- Notification triggers

### Category
- Video categorization
- Unique category names and slugs

### Playlist
- User playlists
- Visibility controls
- Position-based ordering

### WatchHistory
- User viewing history
- Watch time tracking
- Relations: user, video

### VideoAnalytics
- Daily analytics tracking
- Views, likes, dislikes, comments, shares
- Date-based metrics

### Notification
- User notifications
- Types: NEW_VIDEO, NEW_COMMENT, LIKE, SUBSCRIPTION
- Read status tracking

## 🧪 Testing

### Complete Test Flow
```bash
# 1. Register users
curl -X POST http://localhost:11000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "creator@video.com",
    "username": "video_creator",
    "password": "password123",
    "channelName": "Tech Tutorials"
  }'

# 2. Create test video (for development)
curl -X POST http://localhost:11000/api/videos/test-video \
  -H "Authorization: Bearer $TOKEN"

# 3. Get all videos
curl http://localhost:11000/api/videos

# 4. Get single video (increments view count)
curl http://localhost:11000/api/videos/$VIDEO_ID \
  -H "Authorization: Bearer $TOKEN"

# 5. Like video
curl -X POST http://localhost:11000/api/videos/$VIDEO_ID/like \
  -H "Authorization: Bearer $TOKEN"

# 6. Add comment
curl -X POST http://localhost:11000/api/videos/$VIDEO_ID/comments \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "content": "Great tutorial! 👍"
  }'

# 7. Add reply
curl -X POST http://localhost:11000/api/videos/$VIDEO_ID/comments \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "content": "Thanks!",
    "parentId": "$COMMENT_ID"
  }'

# 8. Subscribe to channel
curl -X POST http://localhost:11000/api/channels/$CHANNEL_ID/subscribe \
  -H "Authorization: Bearer $TOKEN"
```

## 📄 Scripts
```json
{
  "dev": "ts-node-dev --respawn --transpile-only src/server.ts",
  "build": "tsc",
  "start": "node dist/server.js",
  "migrate": "npx prisma migrate dev",
  "studio": "npx prisma studio"
}
```

## 🗂️ Project Structure
```
video-streaming-api/
├── prisma/
│   ├── migrations/
│   └── schema.prisma
├── src/
│   ├── config/
│   │   ├── database.ts
│   │   ├── redis.ts
│   │   └── multer.ts
│   ├── controllers/
│   │   ├── auth.controller.ts
│   │   ├── video.controller.ts
│   │   └── interaction.controller.ts
│   ├── middleware/
│   │   ├── auth.middleware.ts
│   │   └── error.middleware.ts
│   ├── routes/
│   │   ├── auth.routes.ts
│   │   ├── video.routes.ts
│   │   └── interaction.routes.ts
│   ├── types/
│   │   └── index.ts
│   ├── utils/
│   │   ├── jwt.ts
│   │   └── slug.ts
│   └── server.ts
├── uploads/
│   ├── videos/
│   ├── thumbnails/
│   └── temp/
├── storage/
│   ├── videos/
│   ├── thumbnails/
│   └── hls/
├── .env
├── .gitignore
├── package.json
├── tsconfig.json
└── README.md
```

## 🚀 Deployment

### Production Setup

1. Set `NODE_ENV=production`
2. Use strong JWT secrets (32+ characters)
3. Configure production database URL
4. Set up Redis for caching
5. Configure AWS S3 for video storage
6. Set up CloudFront for CDN
7. Configure FFmpeg for video processing
8. Use PM2 for process management
9. Set up Bull queues for video processing

## 🎓 Key Features Explained

### Video Upload & Processing
- Multer handles multipart file uploads
- File validation (type, size)
- Video metadata extraction
- Status tracking (PROCESSING → READY)
- FFmpeg integration ready for transcoding

### Channel System
- Each user has a channel
- Channel name, avatar, banner
- Subscriber count
- Video count
- Verification badges

### Comment System
- Threaded comments with unlimited depth
- Parent-child relationships
- User mentions support (ready to implement)
- Comment count tracking

### Engagement System
- Like/dislike with mutual exclusivity
- Real-time count updates
- User interaction tracking

### Watch History
- Automatic tracking on video view
- Watch time logging
- Privacy-respecting

### Video Visibility
- **PUBLIC:** Visible to everyone
- **UNLISTED:** Only accessible via link
- **PRIVATE:** Only visible to owner

## 🔒 Security Features

- **Password Hashing:** bcrypt with salt rounds
- **JWT Authentication:** Access & refresh tokens
- **File Validation:** Type and size checks
- **Input Validation:** Request validation
- **SQL Injection Prevention:** Prisma ORM
- **CORS Protection:** Configured policies
- **Helmet Security:** HTTP headers protection
- **Rate Limiting:** Request throttling

## 📊 API Features

- **Pagination:** All list endpoints support pagination
- **Filtering:** Filter by category, user, status
- **Sorting:** Videos by date, views, popularity (ready)
- **Aggregations:** Count likes, comments, subscribers
- **Real-time Updates:** View count increments
- **Soft Deletes:** Data retention (ready to implement)

## 📝 License

MIT

## 👤 Author

Ceren Demir

## 🙏 Acknowledgments

- [Prisma](https://www.prisma.io/) - Database ORM
- [Express](https://expressjs.com/) - Web framework
- [FFmpeg](https://ffmpeg.org/) - Video processing
- [Multer](https://github.com/expressjs/multer) - File uploads
- [YouTube](https://www.youtube.com/) - Inspiration

---

**⭐ If you find this project useful, please consider giving it a star!**

## 📸 Platform Workflow

### Complete User Journey
```
1. User registers → Creates channel automatically
2. Upload video → Status: PROCESSING
3. Video ready → Status: READY, visible in feed
4. Other users watch → View count increments
5. Users like/comment → Engagement tracking
6. Users subscribe → Notification sent
7. Creator gets subscribers → Channel grows
8. Watch history tracked → Recommendations ready
```

---

**Built with ❤️ using Node.js, TypeScript, and PostgreSQL**
