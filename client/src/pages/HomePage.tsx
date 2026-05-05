import { useEffect, useState, useCallback } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { categoriesApi, postsApi } from '../api';
import { Category, PostWithDetails } from '../types';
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

function HomePage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [posts, setPosts] = useState<PostWithDetails[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  const selectedCategoryId = searchParams.get('category') || '';
  const sort = (searchParams.get('sort') as 'latest' | 'hot') || 'latest';

  const fetchCategories = useCallback(async () => {
    try {
      const response = await categoriesApi.getAll();
      if (response.data.success) {
        setCategories(response.data.data!);
      }
    } catch (error) {
      console.error('Failed to fetch categories:', error);
    }
  }, []);

  const fetchPosts = useCallback(async () => {
    setLoading(true);
    try {
      const params: {
        categoryId?: string;
        sort?: 'latest' | 'hot';
      } = {};

      if (selectedCategoryId) {
        params.categoryId = selectedCategoryId;
      }
      if (sort) {
        params.sort = sort;
      }

      const response = await postsApi.getAll(params);
      if (response.data.success) {
        setPosts(response.data.data!);
      }
    } catch (error) {
      setToast({ message: '加载帖子失败', type: 'error' });
    } finally {
      setLoading(false);
    }
  }, [selectedCategoryId, sort]);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  useEffect(() => {
    fetchPosts();
  }, [fetchPosts]);

  const handleCategoryClick = (categoryId: string) => {
    setSearchParams((prev) => {
      const newParams = new URLSearchParams(prev);
      if (categoryId === selectedCategoryId) {
        newParams.delete('category');
      } else {
        newParams.set('category', categoryId);
      }
      return newParams;
    });
  };

  const handleSortChange = (newSort: 'latest' | 'hot') => {
    setSearchParams((prev) => {
      const newParams = new URLSearchParams(prev);
      newParams.set('sort', newSort);
      return newParams;
    });
  };

  const handlePostClick = (postId: string) => {
    navigate(`/post/${postId}`);
  };

  return (
    <div className="container">
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}

      <div className="content-layout">
        <aside className="sidebar">
          <div className="card">
            <div className="card-header">
              <h3 className="card-title">板块分类</h3>
            </div>
            <div className="card-body">
              <div className="category-list">
                <div
                  className={`category-item ${!selectedCategoryId ? 'active' : ''}`}
                  onClick={() => handleCategoryClick('')}
                >
                  <div className="category-info">
                    <span className="category-icon">🏠</span>
                    <span className="category-name">全部板块</span>
                  </div>
                </div>
                {categories.map((category) => (
                  <div
                    key={category.id}
                    className={`category-item ${selectedCategoryId === category.id ? 'active' : ''}`}
                    onClick={() => handleCategoryClick(category.id)}
                  >
                    <div className="category-info">
                      <span className="category-icon">{category.icon}</span>
                      <span className="category-name">{category.name}</span>
                    </div>
                    <span className="category-count">{category.postCount} 帖</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </aside>

        <main className="main-column">
          <div className="card">
            <div className="sort-tabs">
              <div
                className={`sort-tab ${sort === 'latest' ? 'active' : ''}`}
                onClick={() => handleSortChange('latest')}
              >
                最新发布
              </div>
              <div
                className={`sort-tab ${sort === 'hot' ? 'active' : ''}`}
                onClick={() => handleSortChange('hot')}
              >
                热门推荐
              </div>
            </div>

            {loading ? (
              <div className="loading">加载中...</div>
            ) : posts.length === 0 ? (
              <div className="empty-state">
                <div className="empty-state-icon">📭</div>
                <div className="empty-state-text">暂无帖子，快来发布第一篇吧！</div>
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
                    <div className="post-author">
                      <img
                        src={post.author.avatar}
                        alt={post.author.username}
                        className="author-avatar"
                      />
                      <span>{post.author.username}</span>
                    </div>
                    <span>{post.category.name}</span>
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
        </main>
      </div>
    </div>
  );
}

export default HomePage;
