import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { categoriesApi, postsApi } from '../api';
import { Category } from '../types';
import Toast from '../components/Toast';

function CreatePostPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [images, setImages] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await categoriesApi.getAll();
        if (response.data.success) {
          setCategories(response.data.data.data);
        }
      } catch (error) {
        console.error('Failed to fetch categories:', error);
      }
    };

    fetchCategories();
  }, []);

  const handleSubmit = async () => {
    if (!title.trim()) {
      setToast({ message: '请输入帖子标题', type: 'error' });
      return;
    }

    if (!content.trim()) {
      setToast({ message: '请输入帖子内容', type: 'error' });
      return;
    }

    if (!categoryId) {
      setToast({ message: '请选择板块', type: 'error' });
      return;
    }

    setLoading(true);
    try {
      const response = await postsApi.create({
        title: title.trim(),
        content: content.trim(),
        categoryId,
        images,
      });

      if (response.data.success) {
        setToast({ message: '发帖成功', type: 'success' });
        setTimeout(() => {
          navigate('/');
        }, 1000);
      } else {
        setToast({ message: response.data.error || '发帖失败', type: 'error' });
      }
    } catch (error) {
      setToast({ message: '发帖失败，请稍后重试', type: 'error' });
    } finally {
      setLoading(false);
    }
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
        <div className="card-header">
          <h3 className="card-title">发布新帖</h3>
        </div>
        <div className="card-body">
          <div className="form-group">
            <label className="form-label">选择板块</label>
            <select
              className="form-select"
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
            >
              <option value="">请选择板块</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.icon} {category.name}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">帖子标题</label>
            <input
              type="text"
              className="form-input"
              placeholder="请输入帖子标题"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              maxLength={100}
            />
          </div>

          <div className="form-group">
            <label className="form-label">帖子内容</label>
            <textarea
              className="form-textarea"
              placeholder="请输入帖子内容..."
              value={content}
              onChange={(e) => setContent(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label className="form-label">添加图片（可选）</label>
            <div style={{ marginBottom: 12, fontSize: 13, color: '#999' }}>
              示例图片链接格式：https://example.com/image.jpg
            </div>
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginBottom: 12 }}>
              {images.map((image, index) => (
                <div key={index} style={{ position: 'relative' }}>
                  <img
                    src={image}
                    alt={`图片 ${index + 1}`}
                    style={{ width: 100, height: 100, objectFit: 'cover', borderRadius: 8 }}
                  />
                  <button
                    onClick={() => setImages(images.filter((_, i) => i !== index))}
                    style={{
                      position: 'absolute',
                      top: -8,
                      right: -8,
                      width: 20,
                      height: 20,
                      borderRadius: '50%',
                      background: '#ff4d4f',
                      color: '#fff',
                      fontSize: 12,
                      lineHeight: '20px',
                      textAlign: 'center',
                    }}
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
            <div style={{ display: 'flex', gap: 12 }}>
              <input
                type="text"
                className="form-input"
                placeholder="输入图片URL（可选）"
                style={{ flex: 1 }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && e.currentTarget.value.trim()) {
                    const url = e.currentTarget.value.trim();
                    if (url && !images.includes(url)) {
                      setImages([...images, url]);
                    }
                    e.currentTarget.value = '';
                  }
                }}
              />
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12, marginTop: 24 }}>
            <button className="btn btn-ghost" onClick={() => navigate(-1)}>
              取消
            </button>
            <button
              className="btn btn-primary"
              onClick={handleSubmit}
              disabled={loading}
            >
              {loading ? '发布中...' : '发布帖子'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default CreatePostPage;
