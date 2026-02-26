import React, { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { useUser } from '../context/UserContext';

const ProtectedRoute = ({ children, requiredRole = null }) => {
  const { user, isLoggedIn } = useUser();
  const [loading, setLoading] = useState(true);

  // 从localStorage获取用户信息
  const getLocalStorageUser = () => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      try {
        return JSON.parse(storedUser);
      } catch (error) {
        console.error('Parse user from localStorage error:', error);
        return null;
      }
    }
    return null;
  };

  // 每次渲染都检查localStorage
  const localUser = getLocalStorageUser();

  // 组件挂载时设置loading为false
  useEffect(() => {
    setLoading(false);
  }, []);

  // 如果正在加载，返回空组件
  if (loading) {
    return null;
  }

  // 检查是否已登录
  const isUserLoggedIn = isLoggedIn || !!localUser;

  // 如果未登录，重定向到登录页
  if (!isUserLoggedIn) {
    return <Navigate to="/login" replace />;
  }

  // 获取当前用户信息
  const currentUser = user || localUser;

  // 确保用户信息存在
  if (!currentUser) {
    return <Navigate to="/login" replace />;
  }

  // 如果需要特定角色，检查用户角色
  if (requiredRole && currentUser.role !== requiredRole && currentUser.role !== 'admin') {
    // 根据用户角色重定向到对应首页
    const roleBasedHome = {
      admin: '/admin',
      merchant: '/merchant',
      customer: '/customer'
    };
    
    const homePath = roleBasedHome[currentUser.role] || '/customer';
    return <Navigate to={homePath} replace />;
  }
  return children;
};

export default ProtectedRoute;