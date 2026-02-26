import axios from 'axios';
import API_BASE_URL from '../config/api';

// 搜索酒店
export const searchHotels = async (params) => {
  try {
    // 处理标签参数，确保多个标签正确传递
    const config = {
      timeout: 10000 // 添加10秒超时
    };
    
    // 如果有标签参数，特殊处理
    if (params.tags && params.tags.length > 0) {
      // 构建查询字符串
      const queryParams = new URLSearchParams();
      
      // 添加其他参数
      Object.entries(params).forEach(([key, value]) => {
        if (key !== 'tags') {
          queryParams.append(key, value);
        }
      });
      
      // 添加标签参数
      params.tags.forEach(tag => {
        queryParams.append('tags', tag);
      });
      
      // 发送请求
      const response = await axios.get(`${API_BASE_URL}/hotels/search?${queryParams.toString()}`, config);
      
      // 检查响应结构，确保返回的是数组
      if (response.data && response.data.hotels) {
        return response.data.hotels;
      } else if (Array.isArray(response.data)) {
        return response.data;
      } else {
        return [];
      }
    } else {
      // 没有标签参数，正常发送请求
      const response = await axios.get(`${API_BASE_URL}/hotels/search`, {
        params,
        ...config
      });
      
      // 检查响应结构，确保返回的是数组
      if (response.data && response.data.hotels) {
        return response.data.hotels;
      } else if (Array.isArray(response.data)) {
        return response.data;
      } else {
        return [];
      }
    }
  } catch (error) {
    console.error('Search hotels API error:', error);
    // 错误时返回空数组，而不是抛出错误
    return [];
  }
};

// 获取酒店详情
export const getHotelDetail = async (id, token = null) => {
  try {
    console.log('=== 获取酒店详情 ===');
    console.log('酒店ID:', id);
    console.log('Token:', token ? '存在' : '不存在');
    
    const config = {};
    if (token) {
      config.headers = {
        Authorization: `Bearer ${token}`
      };
      console.log('设置认证头:', config.headers);
    }
    
    const response = await axios.get(`${API_BASE_URL}/hotels/detail/${id}`, config);
    console.log('API响应:', response.data);
    return response.data;
  } catch (error) {
    console.error('Get hotel detail API error:', error);
    console.error('API错误详情:', error.response?.data);
    throw new Error(error.response?.data?.message || '获取酒店详情失败');
  }
};

// 获取商户的酒店列表
export const getMerchantHotels = async (token) => {
  try {
    const response = await axios.get(`${API_BASE_URL}/hotels/merchant`, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    });
    return response.data.hotels;
  } catch (error) {
    throw new Error(error.response?.data?.message || '获取酒店列表失败');
  }
};

// 获取待审核的酒店列表
export const getPendingHotels = async (token) => {
  try {
    const response = await axios.get(`${API_BASE_URL}/hotels/pending`, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    });
    return response.data.hotels;
  } catch (error) {
    console.error('Get pending hotels API error:', error);
    throw new Error(error.response?.data?.message || '获取待审核酒店列表失败');
  }
};

// 创建酒店
export const createHotel = async (hotelData, token) => {
  try {
    const response = await axios.post(`${API_BASE_URL}/hotels/create`, hotelData, {
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });
    return response.data;
  } catch (error) {
    console.error('Create hotel API error:', error);
    throw new Error(error.response?.data?.message || '创建酒店失败');
  }
};

// 更新酒店
export const updateHotel = async (id, hotelData, token) => {
  try {
    const response = await axios.put(`${API_BASE_URL}/hotels/update/${id}`, hotelData, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    });
    return response.data;
  } catch (error) {
    console.error('Update hotel API error:', error);
    throw new Error(error.response?.data?.message || '更新酒店失败');
  }
};

// 审核酒店
export const reviewHotel = async (id, status, rejectReason, token) => {
  try {
    const response = await axios.put(`${API_BASE_URL}/hotels/review/${id}`, {
      status,
      rejectReason
    }, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    });
    return response.data;
  } catch (error) {
    console.error('Review hotel API error:', error);
    throw new Error(error.response?.data?.message || '审核酒店失败');
  }
};

// 酒店下线
export const offlineHotel = async (id, token) => {
  try {
    const response = await axios.put(`${API_BASE_URL}/hotels/offline/${id}`, {}, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    });
    return response.data;
  } catch (error) {
    console.error('Offline hotel API error:', error);
    throw new Error(error.response?.data?.message || '酒店下线失败');
  }
};

// 酒店上线
export const onlineHotel = async (id, token) => {
  try {
    const response = await axios.put(`${API_BASE_URL}/hotels/online/${id}`, {}, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    });
    return response.data;
  } catch (error) {
    console.error('Online hotel API error:', error);
    throw new Error(error.response?.data?.message || '酒店上线失败');
  }
};