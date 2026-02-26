import React, { createContext, useState, useContext, useEffect } from 'react';
import { initUser, getCurrentUser, login as authLogin } from '../services/auth';

// 创建用户上下文
const UserContext = createContext(null);

// 用户上下文提供者组件
export const UserProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // 初始化用户状态
  useEffect(() => {
    const initializeUser = async () => {
      try {
        setLoading(true);
        // 从localStorage获取用户信息
        const storedUser = initUser();
        if (storedUser) {
          setUser(storedUser);
        }
        // 验证用户信息是否有效
        try {
          const currentUser = await getCurrentUser();
          setUser(currentUser);
        } catch (err) {
          // 用户信息无效，清除
          localStorage.removeItem('token');
          localStorage.removeItem('user');
          setUser(null);
        }
      } catch (err) {
        setError('初始化用户失败');
      } finally {
        setLoading(false);
      }
    };

    initializeUser();
  }, []);

  // 监听localStorage变化，自动更新用户状态
  useEffect(() => {
    const handleStorageChange = () => {
      const storedUser = initUser();
      if (storedUser) {
        setUser(storedUser);
      } else {
        setUser(null);
      }
    };

    // 监听localStorage变化
    window.addEventListener('storage', handleStorageChange);

    // 定期检查localStorage（因为同页面的localStorage变化不会触发storage事件）
    const checkInterval = setInterval(() => {
      const storedUser = initUser();
      const currentUserJson = JSON.stringify(user);
      const storedUserJson = JSON.stringify(storedUser);
      
      if (currentUserJson !== storedUserJson) {
        if (storedUser) {
          setUser(storedUser);
        } else {
          setUser(null);
        }
      }
    }, 1000); // 每秒检查一次

    return () => {
      window.removeEventListener('storage', handleStorageChange);
      clearInterval(checkInterval);
    };
  }, [user]);

  // 登录
  const login = async (email, password) => {
    try {
      setLoading(true);
      setError(null);
      // 调用auth.js中的login函数
      const result = await authLogin(email, password);
      // 登录成功后更新user状态
      if (result.user) {
        setUser(result.user);
      }
      return result;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  // 登出
  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  };

  // 上下文值
  const value = {
    user,
    loading,
    error,
    isLoggedIn: !!user,
    login,
    logout
  };

  return (
    <UserContext.Provider value={value}>
      {children}
    </UserContext.Provider>
  );
};

// 自定义钩子，用于使用用户上下文
export const useUser = () => {
  const context = useContext(UserContext);
  if (!context) {
    throw new Error('useUser must be used within a UserProvider');
  }
  return context;
};

// 创建酒店上下文
const HotelContext = createContext(null);

// 酒店上下文提供者组件
export const HotelProvider = ({ children }) => {
  const [hotels, setHotels] = useState([]);
  const [hotelDetail, setHotelDetail] = useState(null);
  const [roomTypes, setRoomTypes] = useState([]);
  const [discounts, setDiscounts] = useState([]);
  const [searchParams, setSearchParams] = useState({
    keyword: '',
    city: '',
    location: '',
    checkIn: '',
    checkOut: '',
    starLevel: '',
    minPrice: '',
    maxPrice: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // 更新搜索参数
  const updateSearchParams = (params) => {
    setSearchParams(prev => ({
      ...prev,
      ...params
    }));
  };

  // 重置搜索参数
  const resetSearchParams = () => {
    setSearchParams({
      keyword: '',
      city: '',
      location: '',
      checkIn: '',
      checkOut: '',
      starLevel: '',
      minPrice: '',
      maxPrice: ''
    });
  };

  // 上下文值
  const value = {
    hotels,
    hotelDetail,
    roomTypes,
    discounts,
    searchParams,
    loading,
    error,
    updateSearchParams,
    resetSearchParams,
    setHotels,
    setHotelDetail,
    setRoomTypes,
    setDiscounts,
    setLoading,
    setError
  };

  return (
    <HotelContext.Provider value={value}>
      {children}
    </HotelContext.Provider>
  );
};

// 自定义钩子，用于使用酒店上下文
export const useHotel = () => {
  const context = useContext(HotelContext);
  if (!context) {
    throw new Error('useHotel must be used within a HotelProvider');
  }
  return context;
};