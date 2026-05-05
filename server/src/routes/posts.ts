import { Router, Request, Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { posts, users, categories, likeRecords, favoriteRecords } from '../data/store';
import { Post, PostWithDetails, ApiResponse } from '../types';
import { authenticate, optionalAuth } from '../middleware/auth';

const router = Router();

function getPostHotScore(post: Post): number {
  const likesWeight = 1;
  const commentsWeight = 2;
  const favoritesWeight = 3;
  const timeDecay = 0.00001;
  
  const age = Date.now() - post.createdAt.getTime();
  const timeFactor = Math.max(1, 1 - age * timeDecay);
  
  return (
    (post.likesCount * likesWeight +
     post.commentsCount * commentsWeight +
     post.favoritesCount * favoritesWeight) * timeFactor
  );
}

router.get('/', optionalAuth, (req: Request, res: Response<ApiResponse<PostWithDetails[]>>) => {
  const { categoryId, sort = 'latest', page = '1', pageSize = '10' } = req.query;
  const currentUserId = req.userId;
  
  let filteredPosts = [...posts];
  
  if (categoryId) {
    filteredPosts = filteredPosts.filter(p => p.categoryId === categoryId);
  }
  
  if (sort === 'hot') {
    filteredPosts.sort((a, b) => getPostHotScore(b) - getPostHotScore(a));
  } else {
    filteredPosts.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }
  
  const pageNum = parseInt(page as string, 10);
  const size = parseInt(pageSize as string, 10);
  const startIndex = (pageNum - 1) * size;
  const endIndex = startIndex + size;
  
  const paginatedPosts = filteredPosts.slice(startIndex, endIndex);
  
  const postsWithDetails: PostWithDetails[] = paginatedPosts.map(post => {
    const author = users.find(u => u.id === post.authorId)!;
    const category = categories.find(c => c.id === post.categoryId)!;
    const isLiked = currentUserId ? likeRecords.some(
      r => r.userId === currentUserId && r.targetId === post.id && r.targetType === 'post'
    ) : false;
    const isFavorited = currentUserId ? favoriteRecords.some(
      r => r.userId === currentUserId && r.postId === post.id
    ) : false;
    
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

router.get('/:id', optionalAuth, (req: Request, res: Response<ApiResponse<PostWithDetails | null>>) => {
  const post = posts.find(p => p.id === req.params.id);
  const currentUserId = req.userId;
  
  if (!post) {
    return res.status(404).json({
      success: false,
      error: '帖子不存在',
    });
  }
  
  post.views += 1;
  
  const author = users.find(u => u.id === post.authorId)!;
  const category = categories.find(c => c.id === post.categoryId)!;
  const isLiked = currentUserId ? likeRecords.some(
    r => r.userId === currentUserId && r.targetId === post.id && r.targetType === 'post'
  ) : false;
  const isFavorited = currentUserId ? favoriteRecords.some(
    r => r.userId === currentUserId && r.postId === post.id
  ) : false;
  
  const postWithDetails: PostWithDetails = {
    ...post,
    author,
    category,
    isLiked,
    isFavorited,
  };
  
  res.json({
    success: true,
    data: postWithDetails,
  });
});

router.post('/', authenticate, (req: Request, res: Response<ApiResponse<Post>>) => {
  const { title, content, images = [], categoryId } = req.body;
  const currentUserId = req.userId!;
  
  if (!title || !content || !categoryId) {
    return res.status(400).json({
      success: false,
      error: '标题、内容和板块不能为空',
    });
  }
  
  const category = categories.find(c => c.id === categoryId);
  if (!category) {
    return res.status(400).json({
      success: false,
      error: '板块不存在',
    });
  }
  
  const newPost: Post = {
    id: `post-${uuidv4().slice(0, 8)}`,
    title,
    content,
    images,
    authorId: currentUserId,
    categoryId,
    likesCount: 0,
    commentsCount: 0,
    favoritesCount: 0,
    views: 0,
    createdAt: new Date(),
    updatedAt: new Date(),
  };
  
  posts.unshift(newPost);
  category.postCount += 1;
  
  res.status(201).json({
    success: true,
    data: newPost,
  });
});

export default router;
