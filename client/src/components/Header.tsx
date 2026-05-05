import { NavLink, useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { usersApi } from '../api';
import { User } from '../types';

function Header() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const navigate = useNavigate();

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

  return (
    <header className="header">
      <div className="header-content">
        <NavLink to="/" className="logo">
          社区论坛
        </NavLink>

        <nav className="nav">
          <NavLink to="/" end className={({ isActive }) => (isActive ? 'active' : '')}>
            首页
          </NavLink>
        </nav>

        <div className="user-actions">
          <button
            className="btn btn-primary"
            onClick={() => navigate('/create')}
          >
            发帖
          </button>

          <button onClick={() => navigate('/profile')}>
            <img
              src={currentUser?.avatar || 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=default%20user%20avatar%20icon%20simple%20round&image_size=square_hd'}
              alt="用户头像"
              className="author-avatar"
              style={{ width: 36, height: 36 }}
            />
          </button>
        </div>
      </div>
    </header>
  );
}

export default Header;
