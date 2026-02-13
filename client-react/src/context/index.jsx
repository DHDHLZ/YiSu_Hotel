import React, { createContext, useState, useContext, useEffect } from 'react';
import { initUser, getCurrentUser as fetchCurrentUser } from '../services/auth';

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
          const currentUser = await fetchCurrentUser();
          setUser(currentUser);
        } catch (err) {
          // 用户信息无效，清除
          localStorage.removeItem('token');
          localStorage.removeItem('user');
          setUser(null);
        }
      } catch (err) {
        console.error('Initialize user error:', err);
        setError('初始化用户失败');
      } finally {
        setLoading(false);
      }
    };

    initializeUser();
  }, []);

  // 登录
  const login = async (email, password) => {
    try {
      setLoading(true);
      setError(null);
      // 这里会在auth.js中处理API调用和localStorage存储
      // 登录成功后会更新user状态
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