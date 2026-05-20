import { useState, useEffect, useCallback } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { getPosts } from '../api/post';
import type { Post, Pagination } from '../types';

export default function Home() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [posts, setPosts] = useState<Post[]>([]);
  const [pagination, setPagination] = useState<Pagination | null>(null);
  const [loading, setLoading] = useState(true);
  const [categories, setCategories] = useState<string[]>([]);

  const currentPage = Number(searchParams.get('page')) || 1;
  const currentCategory = searchParams.get('category') || '';
  const currentKeyword = searchParams.get('keyword') || '';
  const [searchInput, setSearchInput] = useState(currentKeyword);

  const fetchPosts = useCallback(async () => {
    setLoading(true);
    try {
      const params: Record<string, string | number> = {
        page: currentPage,
        pageSize: 10,
      };
      if (currentCategory) params.category = currentCategory;
      if (currentKeyword) params.keyword = currentKeyword;

      const data = await getPosts(params);
      setPosts(data.posts);
      setPagination(data.pagination);

      const uniqueCategories = Array.from(
        new Set(data.posts.map((p) => p.category).filter(Boolean))
      ) as string[];
      setCategories(uniqueCategories);
    } catch {
      setPosts([]);
      setPagination(null);
    } finally {
      setLoading(false);
    }
  }, [currentPage, currentCategory, currentKeyword]);

  useEffect(() => {
    fetchPosts();
  }, [fetchPosts]);

  const updateParams = (updates: Record<string, string>) => {
    const newParams = new URLSearchParams(searchParams);
    Object.entries(updates).forEach(([key, value]) => {
      if (value) {
        newParams.set(key, value);
      } else {
        newParams.delete(key);
      }
    });
    setSearchParams(newParams);
  };

  const handleCategoryClick = (category: string) => {
    updateParams({ category: category === currentCategory ? '' : currentCategory === category ? '' : category, page: '1' });
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    updateParams({ keyword: searchInput.trim(), page: '1' });
  };

  const handlePageChange = (page: number) => {
    updateParams({ page: String(page) });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('zh-CN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const renderPagination = () => {
    if (!pagination || pagination.totalPages <= 1) return null;

    const { page, totalPages } = pagination;
    const pages: (number | string)[] = [];

    if (totalPages <= 7) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else {
      pages.push(1);
      if (page > 3) pages.push('...');
      for (let i = Math.max(2, page - 1); i <= Math.min(totalPages - 1, page + 1); i++) {
        pages.push(i);
      }
      if (page < totalPages - 2) pages.push('...');
      pages.push(totalPages);
    }

    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px', marginTop: '40px' }}>
        <button
          onClick={() => handlePageChange(page - 1)}
          disabled={page <= 1}
          style={{
            padding: '8px 14px',
            border: '1px solid #d1d5db',
            borderRadius: '6px',
            background: '#fff',
            cursor: page <= 1 ? 'not-allowed' : 'pointer',
            color: page <= 1 ? '#9ca3af' : '#374151',
            fontSize: '14px',
          }}
        >
          上一页
        </button>
        {pages.map((p, i) =>
          typeof p === 'string' ? (
            <span key={`ellipsis-${i}`} style={{ color: '#9ca3af', fontSize: '14px' }}>
              ...
            </span>
          ) : (
            <button
              key={p}
              onClick={() => handlePageChange(p)}
              style={{
                padding: '8px 14px',
                border: p === page ? '1px solid #3b82f6' : '1px solid #d1d5db',
                borderRadius: '6px',
                background: p === page ? '#3b82f6' : '#fff',
                color: p === page ? '#fff' : '#374151',
                cursor: 'pointer',
                fontSize: '14px',
                fontWeight: p === page ? 600 : 400,
              }}
            >
              {p}
            </button>
          )
        )}
        <button
          onClick={() => handlePageChange(page + 1)}
          disabled={page >= totalPages}
          style={{
            padding: '8px 14px',
            border: '1px solid #d1d5db',
            borderRadius: '6px',
            background: '#fff',
            cursor: page >= totalPages ? 'not-allowed' : 'pointer',
            color: page >= totalPages ? '#9ca3af' : '#374151',
            fontSize: '14px',
          }}
        >
          下一页
        </button>
      </div>
    );
  };

  return (
    <div style={{ maxWidth: '900px', margin: '0 auto', padding: '32px 20px' }}>
      {/* 搜索框 */}
      <form onSubmit={handleSearch} style={{ display: 'flex', gap: '8px', marginBottom: '24px' }}>
        <input
          type="text"
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          placeholder="搜索文章..."
          style={{
            flex: 1,
            padding: '10px 14px',
            border: '1px solid #d1d5db',
            borderRadius: '8px',
            fontSize: '14px',
            outline: 'none',
          }}
        />
        <button
          type="submit"
          style={{
            padding: '10px 20px',
            backgroundColor: '#3b82f6',
            color: '#fff',
            border: 'none',
            borderRadius: '8px',
            fontSize: '14px',
            cursor: 'pointer',
            whiteSpace: 'nowrap',
          }}
        >
          搜索
        </button>
        {currentKeyword && (
          <button
            type="button"
            onClick={() => {
              setSearchInput('');
              updateParams({ keyword: '', page: '1' });
            }}
            style={{
              padding: '10px 16px',
              backgroundColor: '#f3f4f6',
              color: '#6b7280',
              border: '1px solid #d1d5db',
              borderRadius: '8px',
              fontSize: '14px',
              cursor: 'pointer',
              whiteSpace: 'nowrap',
            }}
          >
            清除
          </button>
        )}
      </form>

      {/* 分类标签 */}
      {categories.length > 0 && (
        <div style={{ display: 'flex', gap: '8px', marginBottom: '24px', flexWrap: 'wrap' }}>
          <button
            onClick={() => updateParams({ category: '', page: '1' })}
            style={{
              padding: '6px 16px',
              border: currentCategory ? '1px solid #d1d5db' : '1px solid #3b82f6',
              borderRadius: '20px',
              background: currentCategory ? '#fff' : '#3b82f6',
              color: currentCategory ? '#374151' : '#fff',
              cursor: 'pointer',
              fontSize: '13px',
            }}
          >
            全部
          </button>
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => handleCategoryClick(cat)}
              style={{
                padding: '6px 16px',
                border: currentCategory === cat ? '1px solid #3b82f6' : '1px solid #d1d5db',
                borderRadius: '20px',
                background: currentCategory === cat ? '#3b82f6' : '#fff',
                color: currentCategory === cat ? '#fff' : '#374151',
                cursor: 'pointer',
                fontSize: '13px',
              }}
            >
              {cat}
            </button>
          ))}
        </div>
      )}

      {/* 搜索结果提示 */}
      {currentKeyword && (
        <p style={{ color: '#6b7280', fontSize: '14px', marginBottom: '16px' }}>
          搜索 "<strong>{currentKeyword}</strong>" 的结果
          {pagination && ` · 共 ${pagination.total} 篇`}
        </p>
      )}

      {/* 加载状态 */}
      {loading && (
        <div style={{ textAlign: 'center', padding: '60px 0', color: '#9ca3af' }}>
          加载中...
        </div>
      )}

      {/* 文章列表 */}
      {!loading && posts.length === 0 && (
        <div style={{ textAlign: 'center', padding: '60px 0', color: '#9ca3af' }}>
          <p style={{ fontSize: '16px', marginBottom: '12px' }}>暂无文章</p>
          <Link to="/write" style={{ color: '#3b82f6', textDecoration: 'none', fontSize: '14px' }}>
            写第一篇文章 →
          </Link>
        </div>
      )}

      {!loading && posts.length > 0 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {posts.map((post) => (
            <Link
              key={post.id}
              to={`/post/${post.id}`}
              style={{
                display: 'flex',
                gap: '20px',
                padding: '20px',
                backgroundColor: '#fff',
                borderRadius: '12px',
                border: '1px solid #e5e7eb',
                textDecoration: 'none',
                color: 'inherit',
                transition: 'box-shadow 0.2s',
              }}
              onMouseEnter={(e) => {
                (e.currentTarget as HTMLElement).style.boxShadow = '0 4px 12px rgba(0,0,0,0.08)';
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLElement).style.boxShadow = 'none';
              }}
            >
              {/* 封面图 */}
              {post.cover && (
                <div
                  style={{
                    width: '180px',
                    minWidth: '180px',
                    height: '120px',
                    borderRadius: '8px',
                    overflow: 'hidden',
                    flexShrink: 0,
                  }}
                >
                  <img
                    src={post.cover}
                    alt={post.title}
                    style={{
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover',
                    }}
                  />
                </div>
              )}
              {/* 文章信息 */}
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', minWidth: 0 }}>
                <div>
                  <h2
                    style={{
                      fontSize: '18px',
                      fontWeight: 600,
                      color: '#111827',
                      marginBottom: '8px',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {post.title}
                  </h2>
                  <p
                    style={{
                      fontSize: '14px',
                      color: '#6b7280',
                      lineHeight: 1.6,
                      display: '-webkit-box',
                      WebkitLineClamp: 2,
                      WebkitBoxOrient: 'vertical',
                      overflow: 'hidden',
                    }}
                  >
                    {post.content.replace(/[#*`>\-\[\]()]/g, '').slice(0, 120)}...
                  </p>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px', fontSize: '13px', color: '#9ca3af' }}>
                  <span style={{ color: '#374151', fontWeight: 500 }}>{post.author_name}</span>
                  {post.category && (
                    <span
                      style={{
                        padding: '2px 8px',
                        backgroundColor: '#eff6ff',
                        color: '#3b82f6',
                        borderRadius: '4px',
                        fontSize: '12px',
                      }}
                    >
                      {post.category}
                    </span>
                  )}
                  <span>{formatDate(post.created_at)}</span>
                  <span>{post.views} 次浏览</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}

      {/* 分页 */}
      {!loading && renderPagination()}
    </div>
  );
}
