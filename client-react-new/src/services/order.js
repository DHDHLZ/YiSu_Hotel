import axios from 'axios';
import API_BASE_URL from '../config/api';

// 检查房间可用性
export const checkRoomAvailability = async (roomTypeId, checkIn, checkOut) => {
  try {
    console.log('检查房间可用性参数:', { roomTypeId, checkIn, checkOut });
    
    // 调用后端API检查房间可用性
    const token = localStorage.getItem('token');
    const response = await axios.get(`${API_BASE_URL}/orders/check-availability`, {
      params: {
        roomTypeId,
        checkIn,
        checkOut
      },
      headers: {
        Authorization: `Bearer ${token}`
      }
    });
    
    console.log('检查房间可用性响应:', response.data);
    
    return {
      success: true,
      isAvailable: response.data.isAvailable,
      roomCount: response.data.roomCount,
      bookedDates: response.data.bookedDates,
      availableDates: response.data.availableDates,
      totalDays: response.data.totalDays
    };
  } catch (error) {
    console.error('检查房间可用性失败:', error);
    if (error.response) {
      console.error('响应状态:', error.response.status);
      console.error('响应数据:', error.response.data);
    }
    return {
      success: false,
      error: error.message
    };
  }
};

// 创建订单
export const createOrder = async (orderData) => {
  try {
    console.log('创建订单参数:', orderData);
    
    const token = localStorage.getItem('token');
    const response = await axios.post(`${API_BASE_URL}/orders`, orderData, {
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });
    
    console.log('订单创建成功:', response.data);
    
    return {
      success: true,
      order: response.data.order
    };
  } catch (error) {
    console.error('创建订单失败:', error);
    return {
      success: false,
      message: '创建订单失败',
      error: error.message
    };
  }
};

// 清空所有订单数据
export const clearAllOrders = () => {
  try {
    console.log('清空所有订单数据');
    // 清空localStorage中的订单数据
    localStorage.removeItem('orders');
    console.log('订单数据已清空');
    return {
      success: true,
      message: '订单数据已清空'
    };
  } catch (error) {
    console.error('清空订单数据失败:', error);
    return {
      success: false,
      error: error.message
    };
  }
};

// 注释掉自动清空测试数据的代码
// 因为这会导致用户刚刚预订的订单被清空
// clearAllOrders();

// 获取客户订单
export const getCustomerOrders = async () => {
  try {
    console.log('获取客户订单');
    
    const token = localStorage.getItem('token');
    const response = await axios.get(`${API_BASE_URL}/orders/customer`, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    });
    
    console.log('获取到的订单列表:', response.data);
    return {
      success: true,
      orders: response.data.orders
    };
  } catch (error) {
    console.error('获取客户订单失败:', error);
    // 处理401错误，清除无效的token
    if (error.response && error.response.status === 401) {
      console.log('Token无效，清除localStorage中的用户数据');
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      // 跳转到登录页面
      window.location.href = '/login';
    }
    return {
      success: false,
      error: error.message
    };
  }
};

// 获取商家订单
export const getMerchantOrders = async () => {
  try {
    console.log('=== 开始获取商家订单 ===');
    const token = localStorage.getItem('token');
    // 添加时间戳参数以避免浏览器缓存
    const timestamp = new Date().getTime();
    const response = await axios.get(`${API_BASE_URL}/orders/merchant`, {
      headers: {
        Authorization: `Bearer ${token}`
      },
      params: {
        _t: timestamp
      }
    });
    console.log('获取到的商家订单列表:', response.data);
    return {
      success: true,
      orders: response.data.orders
    };
  } catch (error) {
    console.error('获取商家订单失败:', error);
    if (error.response) {
      console.error('响应状态:', error.response.status);
      console.error('响应数据:', error.response.data);
    }
    return {
      success: false,
      error: error.message
    };
  }
};

// 获取商家订单和营业额统计
export const getMerchantOrderStats = async () => {
  try {
    console.log('=== 开始获取商家订单统计 ===');
    const token = localStorage.getItem('token');
    // 添加时间戳参数以避免浏览器缓存
    const timestamp = new Date().getTime();
    const response = await axios.get(`${API_BASE_URL}/orders/merchant/stats`, {
      headers: {
        Authorization: `Bearer ${token}`
      },
      params: {
        _t: timestamp
      }
    });
    console.log('获取到的商家订单统计:', response.data);
    return {
      success: true,
      stats: response.data
    };
  } catch (error) {
    console.error('获取商家订单统计失败:', error);
    if (error.response) {
      console.error('响应状态:', error.response.status);
      console.error('响应数据:', error.response.data);
    }
    return {
      success: false,
      error: error.message
    };
  }
};

// 更新订单状态
export const updateOrderStatus = async (orderId, status) => {
  try {
    console.log('=== 开始更新订单状态 ===');
    console.log('Order ID:', orderId);
    console.log('Status:', status);
    console.log('API URL:', `${API_BASE_URL}/orders/${orderId}/status`);
    
    const token = localStorage.getItem('token');
    console.log('Token:', token ? '存在' : '不存在');
    
    const response = await axios.put(`${API_BASE_URL}/orders/${orderId}/status`, {
      status
    }, {
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });
    
    console.log('更新订单状态响应:', response.data);
    
    // 检查后端返回的响应
    if (response.data) {
      return {
        success: true,
        order: response.data.order
      };
    } else {
      return {
        success: false,
        error: response.data?.message || '更新订单状态失败'
      };
    }
  } catch (error) {
    console.error('更新订单状态失败:', error);
    if (error.response) {
      console.error('响应状态:', error.response.status);
      console.error('响应数据:', error.response.data);
    }
    return {
      success: false,
      error: error.message
    };
  }
};