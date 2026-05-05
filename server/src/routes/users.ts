import { Router, Request, Response } from 'express';
import {
  users,
  posts,
  comments,
  categories,
  likeRecords,
  favoriteRecords,
  currentUserId,
} from '../data/store';
import { User, PostWithDetails, Comment, ApiResponse } from '../types';

const router = Router();

router.get('/current', (req: Request, res: Response<ApiResponse<User>>) => {
  const user = users.find(u => u.id === currentUserId);
  
  if (!user) {
    return res.status(404).json({
      success: false,
      error: '用户不存在',
    });
  }
  
  res.json({
    success: true,
    data: user,
  });
});

router.get('/:userId', (req: Request, res: Response<ApiResponse<User>>) => {
  const user = users.find(u => u.id === req.params.userId);
  
  if (!user) {
    return res.status(404).json({
      success: false,
      error: '用户不存在',
    });
  }
  
  res.json({
    success: true,
    data: user,
  });
});

router.get('/:userId/posts', (req: Request, res: Response<ApiResponse<PostWithDetails[]>>) => {
  const { userId } = req.params;
  const { sort = 'latest', page = '1', pageSize = '10' } = req.query;
  
  let userPosts = posts.filter(p => p.authorId === userId);
  
  if (sort === 'hot') {
    userPosts.sort((a, b) => {
      const scoreA = a.likesCount * 1 + a.commentsCount * 2 + a.favoritesCount * 3;
      const scoreB = b.likesCount * 1 + b.commentsCount * 2 + b.favoritesCount * 3;
      return scoreB - scoreA;
    });
  } else {
    userPosts.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }
  
  const pageNum = parseInt(page as string, 10);
  const size = parseInt(pageSize as string, 10);
  const startIndex = (pageNum - 1) * size;
  const endIndex = startIndex + size;
  
  const paginatedPosts = userPosts.slice(startIndex, endIndex);
  
  const postsWithDetails: PostWithDetails[] = paginatedPosts.map(post => {
    const author = users.find(u => u.id === post.authorId)!;
    const category = categories.find(c => c.id === post.categoryId)!;
    const isLiked = likeRecords.some(
      r => r.userId === currentUserId && r.targetId === post.id && r.targetType === 'post'
    );
    const isFavorited = favoriteRecords.some(
      r => r.userId === currentUserId && r.postId === post.id
    );
    
    return {
      ...post,
      author,
      category,
      isLiked,
      isFavorited,
    };
  });
  
  res.json({
    success: true,
    data: postsWithDetails,
  });
});

router.get('/:userId/comments', (req: Request, res: Response<ApiResponse<(Comment & { postTitle: string; postId: string })[]>>) => {
  const { userId } = req.params;
  const { page = '1', pageSize = '10' } = req.query;
  
  let userComments = comments.filter(c => c.authorId === userId);
  
  userComments.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  
  const pageNum = parseInt(page as string, 10);
  const size = parseInt(pageSize as string, 10);
  const startIndex = (pageNum - 1) * size;
  const endIndex = startIndex + size;
  
  const paginatedComments = userComments.slice(startIndex, endIndex);
  
  const commentsWithPost = paginatedComments.map(comment => {
    const post = posts.find(p => p.id === comment.postId);
    return {
      ...comment,
      postTitle: post?.title || '帖子已删除',
      postId: comment.postId,
    };
  });
  
  res.json({
    success: true,
    data: commentsWithPost,
  });
});

router.get('/:userId/favorites', (req: Request, res: Response<ApiResponse<PostWithDetails[]>>) => {
  const { userId } = req.params;
  const { page = '1', pageSize = '10' } = req.query;
  
  const userFavoriteRecords = favoriteRecords
    .filter(r => r.userId === userId)
    .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  
  const pageNum = parseInt(page as string, 10);
  const size = parseInt(pageSize as string, 10);
  const startIndex = (pageNum - 1) * size;
  const endIndex = startIndex + size;
  
  const paginatedFavorites = userFavoriteRecords.slice(startIndex, endIndex);
  
  const postsWithDetails: PostWithDetails[] = paginatedFavorites.map(record => {
    const post = posts.find(p => p.id === record.postId);
    if (!post) {
      return null;
    }
    
    const author = users.find(u => u.id === post.authorId)!;
    const category = categories.find(c => c.id === post.categoryId)!;
    const isLiked = likeRecords.some(
      r => r.userId === currentUserId && r.targetId === post.id && r.targetType === 'post'
    );
    const isFavorited = favoriteRecords.some(
      r => r.userId === currentUserId && r.postId === post.id
    );
    
    return {
      ...post,
      author,
      category,
      isLiked,
      isFavorited,
    };
  }).filter(Boolean) as PostWithDetails[];
  
  res.json({
    success: true,
    data: postsWithDetails,
  });
});

export default router;
