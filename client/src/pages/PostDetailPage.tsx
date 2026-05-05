import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  postsApi,
  commentsApi,
  likesApi,
  favoritesApi,
} from '../api';
import { PostWithDetails, CommentWithDetails } from '../types';
import Toast from '../components/Toast';
import ReportModal from '../components/ReportModal';

function formatDate(dateStr: string): string {
  const date = new Date(dateStr);
  const now = new Date();
  const diff = now.getTime() - date.getTime();
  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);

  if (minutes < 1) return '刚刚';
  if (minutes < 60) return `${minutes}分钟前`;
  if (hours < 24) return `${hours}小时前`;
  if (days < 7) return `${days}天前`;
  return date.toLocaleDateString('zh-CN');
}

interface CommentItemProps {
  comment: CommentWithDetails;
  postId: string;
  onReply: (commentId: string, replyToId: string, replyToName: string) => void;
  onLike: (commentId: string, isLiked: boolean) => void;
  onReport: (commentId: string) => void;
  level?: number;
}

function CommentItem({
  comment,
  postId,
  onReply,
  onLike,
  onReport,
  level = 0,
}: CommentItemProps) {
  return (
    <div className="comment-item">
      <div className="comment-header">
        <img
          src={comment.author.avatar}
          alt={comment.author.username}
          className="comment-avatar"
        />
        <span className="comment-author">{comment.author.username}</span>
        {comment.replyTo && (
          <span className="comment-reply-to">回复 @{comment.replyTo.username}</span>
        )}
        <span className="comment-time">{formatDate(comment.createdAt)}</span>
      </div>

      <div className="comment-content">{comment.content}</div>

      <div className="comment-footer">
        <div
          className={`comment-action ${comment.isLiked ? 'liked' : ''}`}
          onClick={() => onLike(comment.id, comment.isLiked)}
        >
          👍 {comment.likesCount}
        </div>
        <div
          className="comment-action"
          onClick={() => onReply(comment.id, comment.authorId, comment.author.username)}
        >
          💬 回复
        </div>
        <div className="comment-action" onClick={() => onReport(comment.id)}>
          ⚠️ 举报
        </div>
      </div>

      {comment.replies && comment.replies.length > 0 && (
        <div className="comment-replies">
          {comment.replies.map((reply) => (
            <CommentItem
              key={reply.id}
              comment={reply}
              postId={postId}
              onReply={onReply}
              onLike={onLike}
              onReport={onReport}
              level={level + 1}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function PostDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [post, setPost] = useState<PostWithDetails | null>(null);
  const [comments, setComments] = useState<CommentWithDetails[]>([]);
  const [loading, setLoading] = useState(true);
  const [commentContent, setCommentContent] = useState('');
  const [replyInfo, setReplyInfo] = useState<{
    commentId: string;
    replyToId: string;
    replyToName: string;
  } | null>(null);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
  const [reportModal, setReportModal] = useState<{
    isOpen: boolean;
    targetId: string;
    targetType: 'post' | 'comment';
  } | null>(null);

  const fetchPost = async () => {
    if (!id) return;

    setLoading(true);
    try {
      const [postResponse, commentsResponse] = await Promise.all([
        postsApi.getById(id),
        commentsApi.getByPostId(id),
      ]);

      if (postResponse.data.success) {
        setPost(postResponse.data.data!);
      }

      if (commentsResponse.data.success) {
        setComments(commentsResponse.data.data!);
      }
    } catch (error) {
      setToast({ message: '加载帖子失败', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPost();
  }, [id]);

  const handleLike = async (isLiked: boolean) => {
    if (!post) return;

    try {
      if (isLiked) {
        await likesApi.remove({ targetId: post.id, targetType: 'post' });
        setPost({
          ...post,
          isLiked: false,
          likesCount: Math.max(0, post.likesCount - 1),
        });
      } else {
        await likesApi.create({ targetId: post.id, targetType: 'post' });
        setPost({
          ...post,
          isLiked: true,
          likesCount: post.likesCount + 1,
        });
        setToast({ message: '点赞成功', type: 'success' });
      }
    } catch (error) {
      const err = error as { response?: { data?: { error?: string } } };
      setToast({ message: err.response?.data?.error || '操作失败', type: 'error' });
    }
  };

  const handleFavorite = async (isFavorited: boolean) => {
    if (!post) return;

    try {
      if (isFavorited) {
        await favoritesApi.remove({ postId: post.id });
        setPost({
          ...post,
          isFavorited: false,
          favoritesCount: Math.max(0, post.favoritesCount - 1),
        });
      } else {
        await favoritesApi.create({ postId: post.id });
        setPost({
          ...post,
          isFavorited: true,
          favoritesCount: post.favoritesCount + 1,
        });
        setToast({ message: '收藏成功', type: 'success' });
      }
    } catch (error) {
      const err = error as { response?: { data?: { error?: string } } };
      setToast({ message: err.response?.data?.error || '操作失败', type: 'error' });
    }
  };

  const handleCommentLike = async (commentId: string, isLiked: boolean) => {
    try {
      if (isLiked) {
        await likesApi.remove({ targetId: commentId, targetType: 'comment' });
      } else {
        await likesApi.create({ targetId: commentId, targetType: 'comment' });
      }
      fetchPost();
    } catch (error) {
      const err = error as { response?: { data?: { error?: string } } };
      setToast({ message: err.response?.data?.error || '操作失败', type: 'error' });
    }
  };

  const handleSubmitComment = async () => {
    if (!commentContent.trim() || !post) return;

    try {
      const commentData: {
        postId: string;
        content: string;
        parentId?: string;
        replyToId?: string;
      } = {
        postId: post.id,
        content: commentContent.trim(),
      };

      if (replyInfo) {
        commentData.parentId = replyInfo.commentId;
        commentData.replyToId = replyInfo.replyToId;
      }

      await commentsApi.create(commentData);
      setCommentContent('');
      setReplyInfo(null);
      setToast({ message: '评论成功', type: 'success' });
      fetchPost();
    } catch (error) {
      setToast({ message: '评论失败，请稍后重试', type: 'error' });
    }
  };

  const handleReply = (commentId: string, replyToId: string, replyToName: string) => {
    setReplyInfo({ commentId, replyToId, replyToName });
  };

  const handleReport = (targetId: string, targetType: 'post' | 'comment') => {
    setReportModal({ isOpen: true, targetId, targetType });
  };

  if (loading) {
    return (
      <div className="container">
        <div className="card">
          <div className="loading">加载中...</div>
        </div>
      </div>
    );
  }

  if (!post) {
    return (
      <div className="container">
        <div className="card">
          <div className="empty-state">
            <div className="empty-state-icon">😕</div>
            <div className="empty-state-text">帖子不存在</div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container" style={{ maxWidth: 800 }}>
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}

      {reportModal && (
        <ReportModal
          isOpen={reportModal.isOpen}
          targetId={reportModal.targetId}
          targetType={reportModal.targetType}
          onClose={() => setReportModal(null)}
          onSuccess={() => {
            setToast({ message: '举报提交成功，我们会尽快处理', type: 'success' });
          }}
          onError={(message) => {
            setToast({ message, type: 'error' });
          }}
        />
      )}

      <div className="card">
        <div className="post-detail">
          <div className="post-detail-header">
            <h1 className="post-detail-title">{post.title}</h1>
            <div className="post-detail-meta">
              <div className="post-author-info">
                <img
                  src={post.author.avatar}
                  alt={post.author.username}
                  className="post-author-avatar"
                />
                <div>
                  <div className="post-author-name">{post.author.username}</div>
                  <div style={{ fontSize: 12, color: '#999' }}>
                    {formatDate(post.createdAt)} · {post.views} 次浏览
                  </div>
                </div>
              </div>
              <span
                style={{
                  padding: '4px 12px',
                  background: '#e6f7ff',
                  color: '#1890ff',
                  borderRadius: 12,
                  fontSize: 13,
                }}
              >
                {post.category.icon} {post.category.name}
              </span>
            </div>
          </div>

          <div className="post-detail-content" style={{ whiteSpace: 'pre-wrap' }}>
            {post.content}
          </div>

          {post.images.length > 0 && (
            <div className="post-detail-images">
              {post.images.map((image, index) => (
                <img
                  key={index}
                  src={image}
                  alt={`帖子图片 ${index + 1}`}
                  className="post-detail-image"
                />
              ))}
            </div>
          )}

          <div className="post-actions">
            <button
              className={`action-btn ${post.isLiked ? 'liked' : ''}`}
              onClick={() => handleLike(post.isLiked)}
            >
              👍 {post.likesCount}
            </button>
            <button
              className={`action-btn ${post.isFavorited ? 'favorited' : ''}`}
              onClick={() => handleFavorite(post.isFavorited)}
            >
              ⭐ {post.favoritesCount}
            </button>
            <button className="action-btn">💬 {post.commentsCount}</button>
            <button className="action-btn" onClick={() => handleReport(post.id, 'post')}>
              ⚠️ 举报
            </button>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="comment-section">
          <h3 className="comment-section-title">评论 ({comments.length})</h3>

          <div className="comment-input-area">
            {replyInfo && (
              <div style={{ marginBottom: 8, fontSize: 14, color: '#666' }}>
                回复 @{replyInfo.replyToName}
                <button
                  style={{ marginLeft: 8, color: '#1890ff' }}
                  onClick={() => setReplyInfo(null)}
                >
                  取消
                </button>
              </div>
            )}
            <textarea
              className="comment-input"
              placeholder={replyInfo ? `回复 @${replyInfo.replyToName}...` : '说点什么...'}
              value={commentContent}
              onChange={(e) => setCommentContent(e.target.value)}
            />
            <div className="comment-submit">
              <button
                className="btn btn-primary"
                onClick={handleSubmitComment}
                disabled={!commentContent.trim()}
              >
                发表评论
              </button>
            </div>
          </div>

          {comments.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon">💬</div>
              <div className="empty-state-text">暂无评论，快来抢沙发吧！</div>
            </div>
          ) : (
            comments.map((comment) => (
              <CommentItem
                key={comment.id}
                comment={comment}
                postId={post.id}
                onReply={handleReply}
                onLike={handleCommentLike}
                onReport={(commentId) => handleReport(commentId, 'comment')}
              />
            ))
          )}
        </div>
      </div>
    </div>
  );
}

export default PostDetailPage;
