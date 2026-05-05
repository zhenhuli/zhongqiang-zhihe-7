import { Router, Request, Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { likeRecords, posts, comments } from '../data/store';
import { LikeRecord, ApiResponse } from '../types';
import { authenticate } from '../middleware/auth';

const router = Router();

router.post('/', authenticate, (req: Request, res: Response<ApiResponse<LikeRecord>>) => {
  const { targetId, targetType } = req.body;
  const currentUserId = req.userId!;
  
  if (!targetId || !targetType) {
    return res.status(400).json({
      success: false,
      error: '目标ID和类型不能为空',
    });
  }
  
  const existingLike = likeRecords.find(
    r => r.userId === currentUserId && r.targetId === targetId && r.targetType === targetType
  );
  
  if (existingLike) {
    return res.status(400).json({
      success: false,
      error: '已经点过赞了',
    });
  }
  
  if (targetType === 'post') {
    const post = posts.find(p => p.id === targetId);
    if (!post) {
      return res.status(404).json({
        success: false,
        error: '帖子不存在',
      });
    }
    post.likesCount += 1;
  } else if (targetType === 'comment') {
    const comment = comments.find(c => c.id === targetId);
    if (!comment) {
      return res.status(404).json({
        success: false,
        error: '评论不存在',
      });
    }
    comment.likesCount += 1;
  }
  
  const newLike: LikeRecord = {
    id: uuidv4(),
    userId: currentUserId,
    targetId,
    targetType,
    createdAt: new Date(),
  };
  
  likeRecords.push(newLike);
  
  res.status(201).json({
    success: true,
    data: newLike,
  });
});

router.delete('/', authenticate, (req: Request, res: Response<ApiResponse<null>>) => {
  const { targetId, targetType } = req.query;
  const currentUserId = req.userId!;
  
  if (!targetId || !targetType) {
    return res.status(400).json({
      success: false,
      error: '目标ID和类型不能为空',
    });
  }
  
  const likeIndex = likeRecords.findIndex(
    r => r.userId === currentUserId && r.targetId === targetId && r.targetType === targetType
  );
  
  if (likeIndex === -1) {
    return res.status(404).json({
      success: false,
      error: '未找到点赞记录',
    });
  }
  
  if (targetType === 'post') {
    const post = posts.find(p => p.id === targetId);
    if (post) {
      post.likesCount = Math.max(0, post.likesCount - 1);
    }
  } else if (targetType === 'comment') {
    const comment = comments.find(c => c.id === targetId);
    if (comment) {
      comment.likesCount = Math.max(0, comment.likesCount - 1);
    }
  }
  
  likeRecords.splice(likeIndex, 1);
  
  res.json({
    success: true,
    data: null,
    message: '取消点赞成功',
  });
});

export default router;
