import axios from 'axios';
import API_BASE_URL from '../config/api';

// 搜索酒店
export const searchHotels = async (params) => {
  try {
    const response = await axios.get(`${API_BASE_URL}/hotels/search`, {
      params
    });
    return response.data.hotels;
  } catch (error) {
    console.error('Search hotels API error:', error);
    throw new Error(error.response?.data?.message || '搜索酒店失败');
  }
};

// 获取酒店详情
export const getHotelDetail = async (id) => {
  try {
    const response = await axios.get(`${API_BASE_URL}/hotels/detail/${id}`);
    return response.data;
  } catch (error) {
    console.error('Get hotel detail API error:', error);
    throw new Error(error.response?.data?.message || '获取酒店详情失败');
  }
};

// 获取商户的酒店列表
export const getMerchantHotels = async (token) => {
  try {
    console.log('API_BASE_URL:', API_BASE_URL);
    console.log('Token:', token);
    const response = await axios.get(`${API_BASE_URL}/hotels/merchant`, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    });
    console.log('Response data:', response.data);
    return response.data.hotels;
  } catch (error) {
    console.error('Get merchant hotels API error:', error);
    console.error('Error response:', error.response);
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