import axios from 'axios';
import API_BASE_URL from '../config/api';

// 创建房型
export const createRoomType = async (roomTypeData, token) => {
  try {
    const response = await axios.post(`${API_BASE_URL}/hotels/room-type/create`, roomTypeData, {
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });
    return response.data.roomType;
  } catch (error) {
    console.error('Create room type API error:', error);
    throw new Error(error.response?.data?.message || '创建房型失败');
  }
};

// 更新房型
export const updateRoomType = async (id, roomTypeData, token) => {
  try {
    const response = await axios.put(`${API_BASE_URL}/hotels/room-type/update/${id}`, roomTypeData, {
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });
    return response.data.roomType;
  } catch (error) {
    console.error('Update room type API error:', error);
    throw new Error(error.response?.data?.message || '更新房型失败');
  }
};

// 删除房型
export const deleteRoomType = async (id, token) => {
  try {
    const response = await axios.delete(`${API_BASE_URL}/hotels/room-type/delete/${id}`, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    });
    return response.data;
  } catch (error) {
    console.error('Delete room type API error:', error);
    throw new Error(error.response?.data?.message || '删除房型失败');
  }
};

// 获取酒店的所有房型
export const getHotelRoomTypes = async (hotelId, token = '') => {
  try {
    const headers = {};
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
    
    const response = await axios.get(`${API_BASE_URL}/hotels/room-type/hotel/${hotelId}`, {
      headers
    });
    return response.data.roomTypes;
  } catch (error) {
    console.error('Get hotel room types API error:', error);
    throw new Error(error.response?.data?.message || '获取房型列表失败');
  }
};

// 获取单个房型详情
export const getRoomTypeDetail = async (id, token = '') => {
  try {
    const headers = {};
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
    
    const response = await axios.get(`${API_BASE_URL}/hotels/room-type/detail/${id}`, {
      headers
    });
    return response.data.roomType;
  } catch (error) {
    console.error('Get room type detail API error:', error);
    throw new Error(error.response?.data?.message || '获取房型详情失败');
  }
};