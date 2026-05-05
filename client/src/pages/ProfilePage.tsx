import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { usersApi } from '../api';
import { User, PostWithDetails, Comment } from '../types';
import Toast from '../components/Toast';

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

function ProfilePage() {
  const { tab } = useParams<{ tab: string }>();
  const navigate = useNavigate();
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [activeTab, setActiveTab] = useState<'posts' | 'comments' | 'favorites'>('posts');
  const [posts, setPosts] = useState<PostWithDetails[]>([]);
  const [comments, setComments] = useState<(Comment & { postTitle: string; postId: string })[]>([]);
  const [favorites, setFavorites] = useState<PostWithDetails[]>([]);
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  useEffect(() => {
    if (tab === 'comments') {
      setActiveTab('comments');
    } else if (tab === 'favorites') {
      setActiveTab('favorites');
    } else {
      setActiveTab('posts');
    }
  }, [tab]);

  useEffect(() => {
    const fetchCurrentUser = async () => {
      try {
        const response = await usersApi.getCurrent();
        if (response.data.success) {
          setCurrentUser(response.data.data!);
        }
      } catch (error) {
        console.error('Failed to fetch current user:', error);
      }
    };

    fetchCurrentUser();
  }, []);

  useEffect(() => {
    if (!currentUser) return;

    const fetchData = async () => {
      setLoading(true);
      try {
        if (activeTab === 'posts') {
          const response = await usersApi.getPosts(currentUser.id);
          if (response.data.success) {
            setPosts(response.data.data!);
          }
        } else if (activeTab === 'comments') {
          const response = await usersApi.getComments(currentUser.id);
          if (response.data.success) {
            setComments(response.data.data!);
          }
        } else if (activeTab === 'favorites') {
          const response = await usersApi.getFavorites(currentUser.id);
          if (response.data.success) {
            setFavorites(response.data.data!);
          }
        }
      } catch (error) {
        setToast({ message: '加载数据失败', type: 'error' });
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [currentUser, activeTab]);

  const handleTabChange = (newTab: 'posts' | 'comments' | 'favorites') => {
    setActiveTab(newTab);
    navigate(`/profile/${newTab === 'posts' ? '' : newTab}`, { replace: true });
  };

  const handlePostClick = (postId: string) => {
    navigate(`/post/${postId}`);
  };

  return (
    <div className="container" style={{ maxWidth: 800 }}>
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}

      <div className="card">
        <div className="profile-header">
          <img
            src={
              currentUser?.avatar ||
              'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=default%20user%20avatar%20icon%20simple%20round&image_size=square_hd'
            }
            alt="用户头像"
            className="profile-avatar"
          />
          <div className="profile-info">
            <h2 className="profile-name">{currentUser?.username || '用户'}</h2>
            <div className="profile-stats">
              <div className="profile-stats-item">
                <span className="profile-stats-value">{posts.length}</span>
                <span>帖子</span>
              </div>
              <div className="profile-stats-item">
                <span className="profile-stats-value">{comments.length}</span>
                <span>评论</span>
              </div>
              <div className="profile-stats-item">
                <span className="profile-stats-value">{favorites.length}</span>
                <span>收藏</span>
              </div>
            </div>
          </div>
        </div>

        <div className="profile-tabs">
          <div
            className={`profile-tab ${activeTab === 'posts' ? 'active' : ''}`}
            onClick={() => handleTabChange('posts')}
          >
            我的帖子
          </div>
          <div
            className={`profile-tab ${activeTab === 'comments' ? 'active' : ''}`}
            onClick={() => handleTabChange('comments')}
          >
            我的回复
          </div>
          <div
            className={`profile-tab ${activeTab === 'favorites' ? 'active' : ''}`}
            onClick={() => handleTabChange('favorites')}
          >
            我的收藏
          </div>
        </div>

        <div style={{ minHeight: 200 }}>
          {loading ? (
            <div className="loading">加载中...</div>
          ) : activeTab === 'posts' ? (
            posts.length === 0 ? (
              <div className="empty-state">
                <div className="empty-state-icon">📝</div>
                <div className="empty-state-text">暂无帖子，快去发布一篇吧！</div>
              </div>
            ) : (
              posts.map((post) => (
                <div
                  key={post.id}
                  className="post-item"
                  onClick={() => handlePostClick(post.id)}
                >
                  <div className="post-title">{post.title}</div>
                  <div className="post-content-preview">{post.content}</div>
                  {post.images.length > 0 && (
                    <div className="post-images-preview">
                      {post.images.slice(0, 3).map((image, index) => (
                        <img
                          key={index}
                          src={image}
                          alt={`帖子图片 ${index + 1}`}
                          className="post-image-thumb"
                        />
                      ))}
                    </div>
                  )}
                  <div className="post-meta">
                    <span>{post.category.icon} {post.category.name}</span>
                    <span>{formatDate(post.createdAt)}</span>
                    <div className="post-stats">
                      <span>👁️ {post.views}</span>
                      <span>👍 {post.likesCount}</span>
                      <span>💬 {post.commentsCount}</span>
                    </div>
                  </div>
                </div>
              ))
            )
          ) : activeTab === 'comments' ? (
            comments.length === 0 ? (
              <div className="empty-state">
                <div className="empty-state-icon">💬</div>
                <div className="empty-state-text">暂无回复</div>
              </div>
            ) : (
              comments.map((comment) => (
                <div
                  key={comment.id}
                  className="post-item"
                  onClick={() => handlePostClick(comment.postId)}
                >
                  <div style={{ marginBottom: 8, fontSize: 13, color: '#999' }}>
                    回复了帖子：<span style={{ color: '#1890ff' }}>{comment.postTitle}</span>
                  </div>
                  <div className="post-content-preview">{comment.content}</div>
                  <div className="post-meta" style={{ marginTop: 8 }}>
                    <span>{formatDate(comment.createdAt)}</span>
                    <div className="post-stats">
                      <span>👍 {comment.likesCount}</span>
                    </div>
                  </div>
                </div>
              ))
            )
          ) : favorites.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon">⭐</div>
              <div className="empty-state-text">暂无收藏，快去收藏喜欢的帖子吧！</div>
            </div>
          ) : (
            favorites.map((post) => (
              <div
                key={post.id}
                className="post-item"
                onClick={() => handlePostClick(post.id)}
              >
                <div className="post-title">{post.title}</div>
                <div className="post-content-preview">{post.content}</div>
                {post.images.length > 0 && (
                  <div className="post-images-preview">
                    {post.images.slice(0, 3).map((image, index) => (
                      <img
                        key={index}
                        src={image}
                        alt={`帖子图片 ${index + 1}`}
                        className="post-image-thumb"
                      />
                    ))}
                  </div>
                )}
                <div className="post-meta">
                  <div className="post-author">
                    <img
                      src={post.author.avatar}
                      alt={post.author.username}
                      className="author-avatar"
                    />
                    <span>{post.author.username}</span>
                  </div>
                  <span>{post.category.icon} {post.category.name}</span>
                  <span>{formatDate(post.createdAt)}</span>
                  <div className="post-stats">
                    <span>👁️ {post.views}</span>
                    <span>👍 {post.likesCount}</span>
                    <span>💬 {post.commentsCount}</span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

export default ProfilePage;
