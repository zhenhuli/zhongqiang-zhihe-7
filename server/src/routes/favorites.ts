import { Router, Request, Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { favoriteRecords, posts, currentUserId } from '../data/store';
import { FavoriteRecord, ApiResponse } from '../types';

const router = Router();

router.post('/', (req: Request, res: Response<ApiResponse<FavoriteRecord>>) => {
  const { postId } = req.body;
  
  if (!postId) {
    return res.status(400).json({
      success: false,
      error: '帖子ID不能为空',
    });
  }
  
  const post = posts.find(p => p.id === postId);
  if (!post) {
    return res.status(404).json({
      success: false,
      error: '帖子不存在',
    });
  }
  
  const existingFavorite = favoriteRecords.find(
    r => r.userId === currentUserId && r.postId === postId
  );
  
  if (existingFavorite) {
    return res.status(400).json({
      success: false,
      error: '已经收藏过了',
    });
  }
  
  post.favoritesCount += 1;
  
  const newFavorite: FavoriteRecord = {
    id: uuidv4(),
    userId: currentUserId,
    postId,
    createdAt: new Date(),
  };
  
  favoriteRecords.push(newFavorite);
  
  res.status(201).json({
    success: true,
    data: newFavorite,
  });
});

router.delete('/', (req: Request, res: Response<ApiResponse<null>>) => {
  const { postId } = req.query;
  
  if (!postId) {
    return res.status(400).json({
      success: false,
      error: '帖子ID不能为空',
    });
  }
  
  const favoriteIndex = favoriteRecords.findIndex(
    r => r.userId === currentUserId && r.postId === postId
  );
  
  if (favoriteIndex === -1) {
    return res.status(404).json({
      success: false,
      error: '未找到收藏记录',
    });
  }
  
  const post = posts.find(p => p.id === postId);
  if (post) {
    post.favoritesCount = Math.max(0, post.favoritesCount - 1);
  }
  
  favoriteRecords.splice(favoriteIndex, 1);
  
  res.json({
    success: true,
    data: null,
    message: '取消收藏成功',
  });
});

export default router;
