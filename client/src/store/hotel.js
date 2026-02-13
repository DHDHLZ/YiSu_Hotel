import { defineStore } from 'pinia';
import axios from 'axios';
import API_BASE_URL from '../config/api';

export const useHotelStore = defineStore('hotel', {
  state: () => ({
    // 酒店列表
    hotels: [],
    // 酒店详情
    hotelDetail: null,
    // 房型列表
    roomTypes: [],
    // 折扣列表
    discounts: [],
    // 搜索条件
    searchParams: {
      keyword: '',
      city: '',
      location: '',
      checkIn: '',
      checkOut: '',
      starLevel: '',
      minPrice: '',
      maxPrice: ''
    },
    // 加载状态
    loading: false,
    // 错误信息
    error: null
  }),
  getters: {
    getHotels: (state) => state.hotels,
    getHotelDetail: (state) => state.hotelDetail,
    getRoomTypes: (state) => state.roomTypes,
    getDiscounts: (state) => state.discounts,
    getSearchParams: (state) => state.searchParams
  },
  actions: {
    // 搜索酒店
    async searchHotels(params) {
      this.loading = true;
      this.error = null;
      try {
        const response = await axios.get(`${API_BASE_URL}/hotels/search`, {
          params: {
            ...this.searchParams,
            ...params
          }
        });
        this.hotels = response.data.hotels;
        return response.data.hotels;
      } catch (error) {
        this.error = error.response?.data?.message || '搜索酒店失败';
        throw error;
      } finally {
        this.loading = false;
      }
    },
    
    // 获取酒店详情
    async getHotelDetail(id) {
      this.loading = true;
      this.error = null;
      try {
        const response = await axios.get(`${API_BASE_URL}/hotels/detail/${id}`);
        this.hotelDetail = response.data.hotel;
        this.roomTypes = response.data.roomTypes;
        this.discounts = response.data.discounts;
        return response.data;
      } catch (error) {
        this.error = error.response?.data?.message || '获取酒店详情失败';
        throw error;
      } finally {
        this.loading = false;
      }
    },
    
    // 获取商户的酒店列表
    async getMerchantHotels(token) {
      this.loading = true;
      this.error = null;
      try {
        const response = await axios.get(`${API_BASE_URL}/hotels/merchant`, {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });
        this.hotels = response.data.hotels;
        return response.data.hotels;
      } catch (error) {
        this.error = error.response?.data?.message || '获取酒店列表失败';
        throw error;
      } finally {
        this.loading = false;
      }
    },
    
    // 获取待审核的酒店列表
    async getPendingHotels(token) {
      this.loading = true;
      this.error = null;
      try {
        const response = await axios.get(`${API_BASE_URL}/hotels/pending`, {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });
        this.hotels = response.data.hotels;
        return response.data.hotels;
      } catch (error) {
        this.error = error.response?.data?.message || '获取待审核酒店列表失败';
        throw error;
      } finally {
        this.loading = false;
      }
    },
    
    // 创建酒店
    async createHotel(hotelData, token) {
      this.loading = true;
      this.error = null;
      try {
        console.log('=== 调用创建酒店API ===');
        console.log('API Token:', token);
        console.log('API URL:', `${API_BASE_URL}/hotels/create`);
        console.log('API Data:', hotelData);
        
        const response = await axios.post(`${API_BASE_URL}/hotels/create`, hotelData, {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        });
        
        console.log('API 响应:', response.data);
        return response.data;
      } catch (error) {
        console.error('API 错误:', error);
        console.error('API 错误响应:', error.response);
        this.error = error.response?.data?.message || '创建酒店失败';
        throw error;
      } finally {
        this.loading = false;
      }
    },
    
    // 更新酒店
    async updateHotel(id, hotelData, token) {
      this.loading = true;
      this.error = null;
      try {
        const response = await axios.put(`${API_BASE_URL}/hotels/update/${id}`, hotelData, {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });
        return response.data;
      } catch (error) {
        this.error = error.response?.data?.message || '更新酒店失败';
        throw error;
      } finally {
        this.loading = false;
      }
    },
    
    // 审核酒店
    async reviewHotel(id, status, rejectReason, token) {
      this.loading = true;
      this.error = null;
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
        this.error = error.response?.data?.message || '审核酒店失败';
        throw error;
      } finally {
        this.loading = false;
      }
    },
    
    // 酒店下线
    async offlineHotel(id, token) {
      this.loading = true;
      this.error = null;
      try {
        const response = await axios.put(`${API_BASE_URL}/hotels/offline/${id}`, {}, {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });
        return response.data;
      } catch (error) {
        this.error = error.response?.data?.message || '酒店下线失败';
        throw error;
      } finally {
        this.loading = false;
      }
    },
    
    // 酒店上线
    async onlineHotel(id, token) {
      this.loading = true;
      this.error = null;
      try {
        const response = await axios.put(`${API_BASE_URL}/hotels/online/${id}`, {}, {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });
        return response.data;
      } catch (error) {
        this.error = error.response?.data?.message || '酒店上线失败';
        throw error;
      } finally {
        this.loading = false;
      }
    },
    
    // 更新搜索条件
    updateSearchParams(params) {
      this.searchParams = {
        ...this.searchParams,
        ...params
      };
    },
    
    // 重置搜索条件
    resetSearchParams() {
      this.searchParams = {
        keyword: '',
        city: '',
        location: '',
        checkIn: '',
        checkOut: '',
        starLevel: '',
        minPrice: '',
        maxPrice: ''
      };
    }
  }
});