import { Routes, Route, Link, useNavigate } from 'react-router-dom';
import { useAuth } from './contexts/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Home from './pages/Home';
import PostDetail from './pages/PostDetail';
import Write from './pages/Write';
import Profile from './pages/Profile';
import Login from './pages/Login';
import Register from './pages/Register';

function Navbar() {
  const { isAuthenticated, user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '0 24px',
      height: '56px',
      borderBottom: '1px solid #e5e7eb',
      backgroundColor: '#fff',
    }}>
      <Link to="/" style={{ fontSize: '18px', fontWeight: 700, textDecoration: 'none', color: '#111' }}>
        个人博客
      </Link>
      <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
        <Link to="/" style={{ fontSize: '14px', textDecoration: 'none', color: '#374151' }}>
          首页
        </Link>
        {isAuthenticated ? (
          <>
            <Link to="/write" style={{ fontSize: '14px', textDecoration: 'none', color: '#374151' }}>
              写文章
            </Link>
            <Link to="/profile" style={{ fontSize: '14px', textDecoration: 'none', color: '#374151' }}>
              {user?.username}
            </Link>
            <button
              onClick={handleLogout}
              style={{
                fontSize: '14px',
                color: '#6b7280',
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                padding: 0,
              }}
            >
              退出
            </button>
          </>
        ) : (
          <>
            <Link to="/login" style={{ fontSize: '14px', textDecoration: 'none', color: '#374151' }}>
              登录
            </Link>
            <Link
              to="/register"
              style={{
                fontSize: '14px',
                textDecoration: 'none',
                color: '#fff',
                backgroundColor: '#3b82f6',
                padding: '6px 16px',
                borderRadius: '6px',
              }}
            >
              注册
            </Link>
          </>
        )}
      </div>
    </nav>
  );
}

function App() {
  return (
    <>
      <Navbar />
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/post/:id" element={<PostDetail />} />
          <Route
            path="/write"
            element={
              <ProtectedRoute>
                <Write />
              </ProtectedRoute>
            }
          />
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <Profile />
              </ProtectedRoute>
            }
          />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
        </Routes>
      </main>
    </>
  );
}

export default App;
