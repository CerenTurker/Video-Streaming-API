import { Response } from 'express';
import { AuthRequest } from '../types';
import prisma from '../config/database';

// Like video
export const likeVideo = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    const { videoId } = req.params;

    // Remove dislike if exists
    await prisma.dislike.deleteMany({
      where: { videoId, userId: userId! },
    });

    // Check if already liked
    const existingLike = await prisma.like.findUnique({
      where: { videoId_userId: { videoId, userId: userId! } },
    });

    if (existingLike) {
      return res.status(400).json({
        status: 'error',
        message: 'Already liked',
      });
    }

    // Create like
    await prisma.like.create({
      data: { videoId, userId: userId! },
    });

    res.status(200).json({
      status: 'success',
      message: 'Video liked',
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: 'Failed to like video',
      error: error instanceof Error ? error.message : 'Unknown error',
    });
  }
};

// Unlike video
export const unlikeVideo = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    const { videoId } = req.params;

    await prisma.like.deleteMany({
      where: { videoId, userId: userId! },
    });

    res.status(200).json({
      status: 'success',
      message: 'Like removed',
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: 'Failed to unlike video',
      error: error instanceof Error ? error.message : 'Unknown error',
    });
  }
};

// Add comment
export const addComment = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    const { videoId } = req.params;
    const { content, parentId } = req.body;

    if (!content) {
      return res.status(400).json({
        status: 'error',
        message: 'Comment content is required',
      });
    }

    const comment = await prisma.comment.create({
      data: {
        videoId,
        userId: userId!,
        content,
        parentId,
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

    res.status(201).json({
      status: 'success',
      message: 'Comment added',
      data: { comment },
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: 'Failed to add comment',
      error: error instanceof Error ? error.message : 'Unknown error',
    });
  }
};

// Get comments
export const getComments = async (req: AuthRequest, res: Response) => {
  try {
    const { videoId } = req.params;
    const { page = 1, limit = 20 } = req.query as any;
    const skip = (Number(page) - 1) * Number(limit);

    const [comments, total] = await Promise.all([
      prisma.comment.findMany({
        where: { videoId, parentId: null },
        skip,
        take: Number(limit),
        include: {
          user: {
            select: {
              id: true,
              username: true,
              channelName: true,
              avatar: true,
            },
          },
          replies: {
            take: 3,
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
            orderBy: { createdAt: 'asc' },
          },
        },
        orderBy: { createdAt: 'desc' },
      }),
      prisma.comment.count({ where: { videoId, parentId: null } }),
    ]);

    res.status(200).json({
      status: 'success',
      data: {
        comments,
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
      message: 'Failed to fetch comments',
      error: error instanceof Error ? error.message : 'Unknown error',
    });
  }
};

// Subscribe to channel
export const subscribe = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    const { channelId } = req.params;

    if (userId === channelId) {
      return res.status(400).json({
        status: 'error',
        message: 'Cannot subscribe to yourself',
      });
    }

    const existing = await prisma.subscription.findUnique({
      where: {
        subscriberId_channelId: {
          subscriberId: userId!,
          channelId,
        },
      },
    });

    if (existing) {
      return res.status(400).json({
        status: 'error',
        message: 'Already subscribed',
      });
    }

    await prisma.subscription.create({
      data: {
        subscriberId: userId!,
        channelId,
      },
    });

    // Notification
    await prisma.notification.create({
      data: {
        userId: channelId,
        type: 'SUBSCRIPTION',
        title: 'New subscriber',
        message: `${req.user?.username} subscribed to your channel`,
      },
    });

    res.status(200).json({
      status: 'success',
      message: 'Subscribed successfully',
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: 'Failed to subscribe',
      error: error instanceof Error ? error.message : 'Unknown error',
    });
  }
};

// Unsubscribe
export const unsubscribe = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    const { channelId } = req.params;

    await prisma.subscription.deleteMany({
      where: {
        subscriberId: userId!,
        channelId,
      },
    });

    res.status(200).json({
      status: 'success',
      message: 'Unsubscribed successfully',
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: 'Failed to unsubscribe',
      error: error instanceof Error ? error.message : 'Unknown error',
    });
  }
};
