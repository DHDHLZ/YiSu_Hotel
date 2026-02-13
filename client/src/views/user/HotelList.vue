<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue';
import { useRouter } from 'vue-router';
import { useHotelStore } from '../../store/hotel';
import { showToast } from 'vant';

const router = useRouter();
const hotelStore = useHotelStore();

// 筛选条件
const filters = ref({
  starLevel: '',
  priceRange: '',
  facilities: []
});

// 酒店列表
const hotels = ref([]);

// 加载状态
const loading = ref(false);
const loadingMore = ref(false);

// 页码
const currentPage = ref(1);
const pageSize = ref(10);

// 筛选面板显示状态
const showFilterPanel = ref(false);

// 酒店列表数据将从API获取

// 星级选项
const starLevelOptions = [
  { value: '', label: '全部星级' },
  { value: '5', label: '5星级' },
  { value: '4', label: '4星级' },
  { value: '3', label: '3星级' },
  { value: '2', label: '2星级' },
  { value: '1', label: '1星级' }
];

// 价格区间选项
const priceRangeOptions = [
  { value: '', label: '全部价格' },
  { value: '0-500', label: '500元以下' },
  { value: '500-1000', label: '500-1000元' },
  { value: '1000-2000', label: '1000-2000元' },
  { value: '2000+', label: '2000元以上' }
];

// 设施选项
const facilityOptions = [
  { value: 'free_parking', label: '免费停车' },
  { value: 'wifi', label: '免费WiFi' },
  { value: 'breakfast', label: '早餐' },
  { value: 'gym', label: '健身房' },
  { value: 'pool', label: '游泳池' },
  { value: 'spa', label: 'SPA' },
  { value: 'restaurant', label: '餐厅' },
  { value: 'bar', label: '酒吧' }
];

// 计算属性：筛选后的酒店列表
const filteredHotels = computed(() => {
  // 确保 hotels.value 是可迭代的
  const hotelList = Array.isArray(hotels.value) ? hotels.value : [];
  let result = [...hotelList];
  
  // 按星级筛选
  if (filters.value.starLevel) {
    result = result.filter(hotel => hotel.starLevel === parseInt(filters.value.starLevel));
  }
  
  // 按价格区间筛选
  if (filters.value.priceRange) {
    const [min, max] = filters.value.priceRange.split('-');
    if (max === '500') {
      result = result.filter(hotel => hotel.minPrice < 500);
    } else if (min === '2000') {
      result = result.filter(hotel => hotel.minPrice >= 2000);
    } else {
      result = result.filter(hotel => hotel.minPrice >= parseInt(min) && hotel.minPrice < parseInt(max));
    }
  }
  
  return result;
});

// 加载酒店列表
const loadHotels = async (isLoadMore = false) => {
  if (loading.value || loadingMore.value) return;
  
  if (isLoadMore) {
    loadingMore.value = true;
  } else {
    loading.value = true;
    currentPage.value = 1;
  }
  
  try {
    // 获取搜索参数
    const searchParams = hotelStore.getSearchParams;
    
    // 准备查询参数
    const params = {
      ...searchParams,
      page: currentPage.value,
      pageSize: pageSize.value,
      // 添加筛选条件
      starLevel: filters.value.starLevel,
      minPrice: filters.value.priceRange ? filters.value.priceRange.split('-')[0] : '',
      maxPrice: filters.value.priceRange ? filters.value.priceRange.split('-')[1] : ''
    };
    
    // 调用API搜索酒店
    const result = await hotelStore.searchHotels(params);
    
    // 确保 result 是数组
    const hotelResult = Array.isArray(result) ? result : [];
    
    if (isLoadMore) {
      // 加载更多
      currentPage.value++;
      hotels.value = [...(Array.isArray(hotels.value) ? hotels.value : []), ...hotelResult];
    } else {
      // 重新加载
      hotels.value = hotelResult;
    }
    
    // 检查是否还有更多数据
    if (hotelResult.length < pageSize.value) {
      showToast('没有更多数据了');
    }
    
  } catch (error) {
    showToast(error.message || '加载失败，请重试');
  } finally {
    loading.value = false;
    loadingMore.value = false;
  }
};

// 应用筛选
const applyFilters = () => {
  showFilterPanel.value = false;
  loadHotels();
};

// 重置筛选
const resetFilters = () => {
  filters.value = {
    starLevel: '',
    priceRange: '',
    facilities: []
  };
};

// 跳转到酒店详情
const goToHotelDetail = (id) => {
  router.push(`/detail/${id}`);
};

// 上滑加载更多
const handleScroll = () => {
  const scrollTop = document.documentElement.scrollTop || document.body.scrollTop;
  const scrollHeight = document.documentElement.scrollHeight || document.body.scrollHeight;
  const clientHeight = document.documentElement.clientHeight || window.innerHeight;
  
  if (scrollTop + clientHeight >= scrollHeight - 100 && !loadingMore.value) {
    loadHotels(true);
  }
};

// 生命周期钩子
onMounted(() => {
  // 加载酒店列表
  loadHotels();
  
  // 添加滚动事件监听
  window.addEventListener('scroll', handleScroll);
});

onUnmounted(() => {
  // 移除滚动事件监听
  window.removeEventListener('scroll', handleScroll);
});
</script>

<template>
  <div class="hotel-list-container">
    <!-- 顶部筛选条件 -->
    <div class="filter-header">
      <div class="filter-item" @click="showFilterPanel = true">
        <span>筛选</span>
        <i class="fas fa-filter"></i>
      </div>
      <div class="filter-item">
        <span>排序</span>
        <i class="fas fa-sort"></i>
      </div>
    </div>
    
    <!-- 详细筛选区域 -->
    <div v-if="showFilterPanel" class="filter-panel">
      <div class="filter-panel-header">
        <h3>筛选条件</h3>
        <button class="reset-btn" @click="resetFilters">重置</button>
      </div>
      
      <!-- 星级筛选 -->
      <div class="filter-section">
        <h4>酒店星级</h4>
        <div class="filter-options">
          <div 
            v-for="option in starLevelOptions" 
            :key="option.value"
            class="filter-option"
            :class="{ active: filters.starLevel === option.value }"
            @click="filters.starLevel = option.value"
          >
            {{ option.label }}
          </div>
        </div>
      </div>
      
      <!-- 价格筛选 -->
      <div class="filter-section">
        <h4>价格区间</h4>
        <div class="filter-options">
          <div 
            v-for="option in priceRangeOptions" 
            :key="option.value"
            class="filter-option"
            :class="{ active: filters.priceRange === option.value }"
            @click="filters.priceRange = option.value"
          >
            {{ option.label }}
          </div>
        </div>
      </div>
      
      <!-- 设施筛选 -->
      <div class="filter-section">
        <h4>酒店设施</h4>
        <div class="filter-options">
          <div 
            v-for="option in facilityOptions" 
            :key="option.value"
            class="filter-option"
            :class="{ active: filters.facilities.includes(option.value) }"
            @click="() => {
              if (filters.facilities.includes(option.value)) {
                filters.facilities = filters.facilities.filter(item => item !== option.value);
              } else {
                filters.facilities.push(option.value);
              }
            }"
          >
            {{ option.label }}
          </div>
        </div>
      </div>
      
      <!-- 应用按钮 -->
      <button class="apply-btn" @click="applyFilters">
        应用筛选
      </button>
    </div>
    
    <!-- 酒店列表 -->
    <div class="hotel-list">
      <div 
        v-for="hotel in filteredHotels" 
        :key="hotel.id"
        class="hotel-item"
        @click="goToHotelDetail(hotel.id)"
      >
        <div class="hotel-image">
          <img :src="Array.isArray(hotel.images) && hotel.images.length > 0 ? hotel.images[0] : 'https://via.placeholder.com/400x300'" :alt="hotel.name?.zh || hotel.name || '酒店'">
        </div>
        <div class="hotel-info">
          <div class="hotel-name">
            <h3>{{ hotel.name?.zh || hotel.name }}</h3>
            <div class="hotel-stars">
              <i 
                v-for="i in 5" 
                :key="i"
                class="fas fa-star"
                :class="{ 'active': i <= hotel.starLevel }"
              ></i>
            </div>
          </div>
          <div class="hotel-address">
            <i class="fas fa-map-marker-alt"></i>
            <span>{{ hotel.address }}</span>
          </div>
          <div class="hotel-score">
            <span class="score">{{ hotel.score?.toFixed(1) || '4.5' }}</span>
            <span class="review-count">{{ hotel.reviewCount || 0 }}条点评</span>
          </div>
          <div class="hotel-price">
            <span class="price">¥{{ hotel.minPrice || 0 }}</span>
            <span class="price-unit">起/晚</span>
          </div>
        </div>
      </div>
      
      <!-- 加载状态 -->
      <div v-if="loading" class="loading-container">
        <div class="loading-spinner"></div>
        <span>加载中...</span>
      </div>
      
      <!-- 加载更多 -->
      <div v-if="loadingMore" class="loading-more">
        <div class="loading-spinner small"></div>
        <span>加载更多...</span>
      </div>
      
      <!-- 空状态 -->
      <div v-if="!loading && filteredHotels.length === 0" class="empty-state">
        <i class="fas fa-hotel"></i>
        <p>没有找到符合条件的酒店</p>
      </div>
    </div>
  </div>
</template>

<style scoped>
.hotel-list-container {
  min-height: 100vh;
  background-color: #f5f5f5;
}

/* 顶部筛选条件样式 */
.filter-header {
  display: flex;
  background-color: white;
  padding: 12px 16px;
  border-bottom: 1px solid #f0f0f0;
  position: sticky;
  top: 0;
  z-index: 10;
}

.filter-item {
  display: flex;
  align-items: center;
  margin-right: 24px;
  cursor: pointer;
  font-size: 14px;
  color: #333;
}

.filter-item i {
  margin-left: 4px;
  font-size: 12px;
  color: #999;
}

/* 详细筛选区域样式 */
.filter-panel {
  background-color: white;
  padding: 16px;
  margin-bottom: 12px;
  border-bottom: 1px solid #f0f0f0;
}

.filter-panel-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.filter-panel-header h3 {
  font-size: 16px;
  font-weight: 600;
  color: #333;
}

.reset-btn {
  background: none;
  border: none;
  font-size: 14px;
  color: #1989fa;
  cursor: pointer;
}

.filter-section {
  margin-bottom: 20px;
}

.filter-section h4 {
  font-size: 14px;
  font-weight: 600;
  color: #333;
  margin-bottom: 12px;
}

.filter-options {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.filter-option {
  padding: 8px 16px;
  border: 1px solid #f0f0f0;
  border-radius: 16px;
  font-size: 13px;
  color: #666;
  cursor: pointer;
  transition: all 0.3s;
}

.filter-option.active {
  border-color: #1989fa;
  background-color: #e6f7ff;
  color: #1989fa;
}

.apply-btn {
  width: 100%;
  padding: 12px;
  background-color: #1989fa;
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s;
}

.apply-btn:hover {
  background-color: #007aff;
}

/* 酒店列表样式 */
.hotel-list {
  padding: 12px;
}

.hotel-item {
  display: flex;
  background-color: white;
  border-radius: 8px;
  margin-bottom: 12px;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  transition: all 0.3s;
}

.hotel-item:hover {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.12);
  transform: translateY(-2px);
}

.hotel-image {
  width: 100px;
  height: 100px;
  flex-shrink: 0;
}

.hotel-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.hotel-info {
  flex: 1;
  padding: 12px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}

.hotel-name {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 8px;
}

.hotel-name h3 {
  font-size: 16px;
  font-weight: 600;
  color: #333;
  margin: 0;
}

.hotel-stars {
  display: flex;
}

.hotel-stars i {
  font-size: 12px;
  color: #f0f0f0;
  margin-left: 2px;
}

.hotel-stars i.active {
  color: #ffd700;
}

.hotel-address {
  display: flex;
  align-items: center;
  font-size: 12px;
  color: #666;
  margin-bottom: 8px;
}

.hotel-address i {
  margin-right: 4px;
  font-size: 12px;
}

.hotel-score {
  display: flex;
  align-items: center;
  margin-bottom: 8px;
}

.hotel-score .score {
  font-size: 14px;
  font-weight: 600;
  color: #ff6b6b;
  margin-right: 8px;
}

.hotel-score .review-count {
  font-size: 12px;
  color: #999;
}

.hotel-price {
  display: flex;
  align-items: baseline;
}

.hotel-price .price {
  font-size: 18px;
  font-weight: 600;
  color: #ff4757;
  margin-right: 4px;
}

.hotel-price .price-unit {
  font-size: 12px;
  color: #999;
}

/* 加载状态样式 */
.loading-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 40px 0;
}

.loading-spinner {
  width: 30px;
  height: 30px;
  border: 3px solid #f0f0f0;
  border-top: 3px solid #1989fa;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin-bottom: 12px;
}

.loading-spinner.small {
  width: 20px;
  height: 20px;
  border-width: 2px;
}

.loading-more {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px 0;
  font-size: 14px;
  color: #999;
}

.loading-more .loading-spinner {
  margin-right: 8px;
  margin-bottom: 0;
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 60px 0;
  color: #999;
}

.empty-state i {
  font-size: 48px;
  margin-bottom: 16px;
  color: #f0f0f0;
}

.empty-state p {
  font-size: 14px;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

/* 响应式样式 */
@media (max-width: 768px) {
  .filter-header {
    padding: 10px 12px;
  }
  
  .filter-item {
    margin-right: 16px;
    font-size: 13px;
  }
  
  .hotel-list {
    padding: 8px;
  }
  
  .hotel-item {
    margin-bottom: 8px;
  }
  
  .hotel-image {
    width: 80px;
    height: 80px;
  }
  
  .hotel-info {
    padding: 10px;
  }
  
  .hotel-name h3 {
    font-size: 14px;
  }
  
  .hotel-price .price {
    font-size: 16px;
  }
}
</style>