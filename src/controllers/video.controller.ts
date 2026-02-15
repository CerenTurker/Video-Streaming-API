import { Response } from 'express';
import { AuthRequest } from '../types';
import prisma from '../config/database';
import path from 'path';
import fs from 'fs';

// Upload video (initial)
export const uploadVideo = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    const file = req.file;

    if (!file) {
      return res.status(400).json({
        status: 'error',
        message: 'No video file uploaded',
      });
    }

    const { title, description, categoryId, tags, visibility } = req.body;

    if (!title) {
      // Delete uploaded file
      fs.unlinkSync(file.path);
      return res.status(400).json({
        status: 'error',
        message: 'Video title is required',
      });
    }

    // Create video record
    const video = await prisma.video.create({
      data: {
        userId: userId!,
        title,
        description,
        videoUrl: file.path,
        originalFilename: file.originalname,
        fileSize: BigInt(file.size),
        mimeType: file.mimetype,
        categoryId,
        tags: tags ? tags.split(',') : [],
        visibility: visibility || 'PUBLIC',
        status: 'PROCESSING',
      },
      include: {
        user: {
          select: {
            id: true,
            username: true,
            channelName: true,
            avatar: true,
          },
        },
      },
    });

    // TODO: Queue video processing job
    // Add to Bull queue for FFmpeg processing

    res.status(201).json({
      status: 'success',
      message: 'Video uploaded successfully and is being processed',
      data: { video },
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: 'Failed to upload video',
      error: error instanceof Error ? error.message : 'Unknown error',
    });
  }
};

// Get videos
export const getVideos = async (req: AuthRequest, res: Response) => {
  try {
    const { page = 1, limit = 20, categoryId, userId } = req.query as any;
    const skip = (Number(page) - 1) * Number(limit);

    const where: any = {
      status: 'READY',
      visibility: 'PUBLIC',
    };

    if (categoryId) {
      where.categoryId = categoryId;
    }

    if (userId) {
      where.userId = userId;
    }

    const [videos, total] = await Promise.all([
      prisma.video.findMany({
        where,
        skip,
        take: Number(limit),
        include: {
          user: {
            select: {
              id: true,
              username: true,
              channelName: true,
              avatar: true,
              isVerified: true,
            },
          },
          _count: {
            select: {
              likes: true,
              comments: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
      }),
      prisma.video.count({ where }),
    ]);

    // Convert BigInt to string
    const videosWithStringFileSize = videos.map(video => ({
      ...video,
      fileSize: video.fileSize.toString(),
    }));

    res.status(200).json({
      status: 'success',
      data: {
        videos: videosWithStringFileSize,
        pagination: {
          page: Number(page),
          limit: Number(limit),
          total,
          totalPages: Math.ceil(total / Number(limit)),
        },
      },
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: 'Failed to fetch videos',
      error: error instanceof Error ? error.message : 'Unknown error',
    });
  }
};

// Get single video
export const getVideo = async (req: AuthRequest, res: Response) => {
  try {
    const { videoId } = req.params;
    const userId = req.user?.id;

    const video = await prisma.video.findUnique({
      where: { id: videoId },
      include: {
        user: {
          select: {
            id: true,
            username: true,
            channelName: true,
            avatar: true,
            isVerified: true,
          },
        },
        category: true,
        _count: {
          select: {
            likes: true,
            dislikes: true,
            comments: true,
          },
        },
      },
    });

    if (!video) {
      return res.status(404).json({
        status: 'error',
        message: 'Video not found',
      });
    }

    // Increment view count
    await prisma.video.update({
      where: { id: videoId },
      data: { views: { increment: 1 } },
    });

    // Check if user liked/disliked
    let isLiked = false;
    let isDisliked = false;

    if (userId) {
      const [like, dislike] = await Promise.all([
        prisma.like.findUnique({
          where: { videoId_userId: { videoId, userId } },
        }),
        prisma.dislike.findUnique({
          where: { videoId_userId: { videoId, userId } },
        }),
      ]);

      isLiked = !!like;
      isDisliked = !!dislike;

      // Add to watch history
      await prisma.watchHistory.create({
        data: {
          userId,
          videoId,
        },
      });
    }

    // Convert BigInt to string
    const videoData = {
      ...video,
      fileSize: video.fileSize.toString(),
      likesCount: video._count.likes,
      dislikesCount: video._count.dislikes,
      commentsCount: video._count.comments,
      isLiked,
      isDisliked,
    };

    res.status(200).json({
      status: 'success',
      data: { video: videoData },
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: 'Failed to fetch video',
      error: error instanceof Error ? error.message : 'Unknown error',
    });
  }
};
// Create test video (for testing only)
export const createTestVideo = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    
    const video = await prisma.video.create({
      data: {
        userId: userId!,
        title: "Test Video - Introduction to Node.js",
        description: "Learn Node.js basics in this tutorial",
        videoUrl: "/uploads/videos/test.mp4",
        thumbnailUrl: "/uploads/thumbnails/test.jpg",
        originalFilename: "test.mp4",
        fileSize: 10000000, // Remove BigInt()
        mimeType: "video/mp4",
        duration: 600,
        status: "READY",
        visibility: "PUBLIC",
        tags: ["nodejs", "programming", "tutorial"],
      },
      include: {
        user: {
          select: {
            id: true,
            username: true,
            channelName: true,
          },
        },
      },
    });

    // Convert BigInt to string for JSON
    const videoData = {
      ...video,
      fileSize: video.fileSize.toString(),
    };

    res.status(201).json({
      status: 'success',
      data: { video: videoData },
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: 'Failed to create test video',
      error: error instanceof Error ? error.message : 'Unknown error',
    });
  }
};