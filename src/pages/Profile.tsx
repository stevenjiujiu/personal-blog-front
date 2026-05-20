import { useAuth } from '../contexts/AuthContext';

export default function Profile() {
  const { user, logout } = useAuth();

  return (
    <div style={{ maxWidth: '600px', margin: '0 auto', padding: '40px 20px' }}>
      <h1>个人中心</h1>
      {user && (
        <div style={{ marginTop: '24px' }}>
          <div style={{ marginBottom: '16px' }}>
            <span style={{ fontWeight: 500 }}>用户名：</span>
            <span>{user.username}</span>
          </div>
          <div style={{ marginBottom: '16px' }}>
            <span style={{ fontWeight: 500 }}>邮箱：</span>
            <span>{user.email}</span>
          </div>
          <div style={{ marginBottom: '16px' }}>
            <span style={{ fontWeight: 500 }}>注册时间：</span>
            <span>{new Date(user.created_at).toLocaleDateString()}</span>
          </div>
          <button
            onClick={logout}
            style={{
              marginTop: '24px',
              padding: '10px 24px',
              backgroundColor: '#ef4444',
              color: '#fff',
              border: 'none',
              borderRadius: '8px',
              fontSize: '14px',
              cursor: 'pointer',
            }}
          >
            退出登录
          </button>
        </div>
      )}
    </div>
  );
}
