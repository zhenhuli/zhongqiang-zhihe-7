import { Router, Request, Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { comments, users, posts, likeRecords } from '../data/store';
import { Comment, CommentWithDetails, ApiResponse } from '../types';
import { authenticate, optionalAuth } from '../middleware/auth';

const router = Router();

function buildCommentTree(
  commentsList: CommentWithDetails[],
  parentId: string | null = null
): CommentWithDetails[] {
  return commentsList
    .filter(c => c.parentId === parentId)
    .map(comment => ({
      ...comment,
      replies: buildCommentTree(commentsList, comment.id),
    }))
    .sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());
}

router.get('/post/:postId', optionalAuth, (req: Request, res: Response<ApiResponse<CommentWithDetails[]>>) => {
  const { postId } = req.params;
  const currentUserId = req.userId;
  
  const postComments = comments.filter(c => c.postId === postId);
  
  const commentsWithDetails: CommentWithDetails[] = postComments.map(comment => {
    const author = users.find(u => u.id === comment.authorId)!;
    const replyTo = comment.replyToId ? users.find(u => u.id === comment.replyToId) : undefined;
    const isLiked = currentUserId ? likeRecords.some(
      r => r.userId === currentUserId && r.targetId === comment.id && r.targetType === 'comment'
    ) : false;
    
    return {
      ...comment,
      author,
      replyTo,
      isLiked,
    };
  });
  
  const commentTree = buildCommentTree(commentsWithDetails);
  
  res.json({
    success: true,
    data: commentTree,
  });
});

router.post('/', authenticate, (req: Request, res: Response<ApiResponse<Comment>>) => {
  const { postId, content, images = [], parentId = null, replyToId = null } = req.body;
  const currentUserId = req.userId!;
  
  if (!postId || !content) {
    return res.status(400).json({
      success: false,
      error: '帖子ID和内容不能为空',
    });
  }
  
  const post = posts.find(p => p.id === postId);
  if (!post) {
    return res.status(404).json({
      success: false,
      error: '帖子不存在',
    });
  }
  
  if (parentId) {
    const parentComment = comments.find(c => c.id === parentId);
    if (!parentComment || parentComment.postId !== postId) {
      return res.status(400).json({
        success: false,
        error: '父评论不存在',
      });
    }
  }
  
  const newComment: Comment = {
    id: `comment-${uuidv4().slice(0, 8)}`,
    postId,
    content,
    images,
    authorId: currentUserId,
    parentId,
    replyToId,
    likesCount: 0,
    createdAt: new Date(),
  };
  
  comments.push(newComment);
  post.commentsCount += 1;
  
  res.status(201).json({
    success: true,
    data: newComment,
  });
});

export default router;
