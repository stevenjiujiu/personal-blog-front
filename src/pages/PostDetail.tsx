import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import { getPost, deletePost } from '../api/post';
import { useAuth } from '../contexts/AuthContext';
import type { Post } from '../types';

export default function PostDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const [post, setPost] = useState<Post | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (!id) return;
    const fetchPost = async () => {
      setLoading(true);
      setError('');
      try {
        const data = await getPost(id);
        setPost(data.post);
      } catch (err: unknown) {
        const axiosErr = err as { response?: { status?: number; data?: { error?: string } } };
        if (axiosErr.response?.status === 404) {
          setError('文章不存在');
        } else {
          setError('加载失败，请稍后重试');
        }
      } finally {
        setLoading(false);
      }
    };
    fetchPost();
  }, [id]);

  const handleDelete = async () => {
    if (!post || !window.confirm('确定要删除这篇文章吗？此操作不可撤销。')) return;
    setDeleting(true);
    try {
      await deletePost(post.id);
      navigate('/');
    } catch {
      alert('删除失败，请稍后重试');
    } finally {
      setDeleting(false);
    }
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('zh-CN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '100px 0', color: '#9ca3af' }}>
        加载中...
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ textAlign: 'center', padding: '100px 0' }}>
        <p style={{ fontSize: '18px', color: '#6b7280', marginBottom: '16px' }}>{error}</p>
        <Link to="/" style={{ color: '#3b82f6', textDecoration: 'none' }}>
          ← 返回首页
        </Link>
      </div>
    );
  }

  if (!post) return null;

  const isAuthor = isAuthenticated && user && user.id === post.author_id;

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto', padding: '40px 20px' }}>
      {/* 文章头部 */}
      <article>
        <header style={{ marginBottom: '32px' }}>
          <h1 style={{ fontSize: '32px', fontWeight: 700, color: '#111827', lineHeight: 1.3, marginBottom: '16px' }}>
            {post.title}
          </h1>

          <div style={{ display: 'flex', alignItems: 'center', gap: '16px', flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              {post.author_avatar ? (
                <img
                  src={post.author_avatar}
                  alt={post.author_name}
                  style={{ width: '32px', height: '32px', borderRadius: '50%', objectFit: 'cover' }}
                />
              ) : (
                <div
                  style={{
                    width: '32px',
                    height: '32px',
                    borderRadius: '50%',
                    backgroundColor: '#e5e7eb',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '14px',
                    fontWeight: 600,
                    color: '#6b7280',
                  }}
                >
                  {post.author_name.charAt(0).toUpperCase()}
                </div>
              )}
              <span style={{ fontSize: '14px', fontWeight: 500, color: '#374151' }}>
                {post.author_name}
              </span>
            </div>

            {post.category && (
              <span
                style={{
                  padding: '3px 10px',
                  backgroundColor: '#eff6ff',
                  color: '#3b82f6',
                  borderRadius: '4px',
                  fontSize: '13px',
                }}
              >
                {post.category}
              </span>
            )}

            <span style={{ fontSize: '13px', color: '#9ca3af' }}>
              {formatDate(post.created_at)}
            </span>

            <span style={{ fontSize: '13px', color: '#9ca3af' }}>
              {post.views} 次浏览
            </span>

            {post.tags && post.tags.length > 0 && (
              <div style={{ display: 'flex', gap: '6px' }}>
                {post.tags.map((tag) => (
                  <span
                    key={tag}
                    style={{
                      padding: '2px 8px',
                      backgroundColor: '#f3f4f6',
                      color: '#6b7280',
                      borderRadius: '4px',
                      fontSize: '12px',
                    }}
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* 作者操作按钮 */}
          {isAuthor && (
            <div style={{ display: 'flex', gap: '12px', marginTop: '20px', paddingTop: '16px', borderTop: '1px solid #e5e7eb' }}>
              <Link
                to={`/write?edit=${post.id}`}
                style={{
                  padding: '8px 20px',
                  backgroundColor: '#fff',
                  color: '#374151',
                  border: '1px solid #d1d5db',
                  borderRadius: '8px',
                  fontSize: '14px',
                  textDecoration: 'none',
                  cursor: 'pointer',
                }}
              >
                编辑文章
              </Link>
              <button
                onClick={handleDelete}
                disabled={deleting}
                style={{
                  padding: '8px 20px',
                  backgroundColor: '#fff',
                  color: '#dc2626',
                  border: '1px solid #fca5a5',
                  borderRadius: '8px',
                  fontSize: '14px',
                  cursor: deleting ? 'not-allowed' : 'pointer',
                  opacity: deleting ? 0.6 : 1,
                }}
              >
                {deleting ? '删除中...' : '删除文章'}
              </button>
            </div>
          )}
        </header>

        {/* 封面图 */}
        {post.cover && (
          <div style={{ marginBottom: '32px', borderRadius: '12px', overflow: 'hidden' }}>
            <img
              src={post.cover}
              alt={post.title}
              style={{ width: '100%', maxHeight: '400px', objectFit: 'cover', display: 'block' }}
            />
          </div>
        )}

        {/* Markdown 文章内容 */}
        <div className="markdown-body">
          <ReactMarkdown>{post.content}</ReactMarkdown>
        </div>
      </article>

      {/* 底部返回链接 */}
      <div style={{ marginTop: '48px', paddingTop: '24px', borderTop: '1px solid #e5e7eb' }}>
        <Link to="/" style={{ color: '#3b82f6', textDecoration: 'none', fontSize: '14px' }}>
          ← 返回首页
        </Link>
      </div>
    </div>
  );
}
