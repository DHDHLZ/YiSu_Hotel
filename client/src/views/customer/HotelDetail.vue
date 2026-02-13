<script setup>
import { ref, computed, onMounted } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { useHotelStore } from '../../store/hotel';
import { showToast } from 'vant';

const router = useRouter();
const route = useRoute();
const hotelStore = useHotelStore();

// 酒店ID
const hotelId = route.params.id;

// 酒店详情
const hotel = ref(null);

// 房型列表
const roomTypes = ref([]);

// 折扣列表
const discounts = ref([]);

// Banner图片
const bannerImages = ref([]);

// 当前图片索引
const currentImageIndex = ref(0);

// 入住日期
const checkIn = ref('');
const checkOut = ref('');

// 入住人数
const guests = ref(2);

// 加载状态
const loading = ref(false);

// 模拟酒店数据
const mockHotel = {
  id: hotelId,
  name: '北京豪华大酒店',
  nameEn: 'Beijing Luxury Hotel',
  address: '北京市朝阳区建国路88号',
  starLevel: 5,
  openDate: '2020-01-01',
  images: [
    'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=luxury%20hotel%20exterior%2C%20modern%20design%2C%20city%20view&image_size=landscape_16_9',
    'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=luxury%20hotel%20lobby%2C%20elegant%20decor%2C%20chandelier%2C%20marble%20floor&image_size=landscape_16_9',
    'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=luxury%20hotel%20room%2C%20king%20bed%2C%20city%20view%2C%20modern%20furniture&image_size=landscape_16_9',
    'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=luxury%20hotel%20restaurant%2C%20fine%20dining%2C%20elegant%20setting&image_size=landscape_16_9'
  ],
  facilities: ['免费停车', '免费WiFi', '早餐', '健身房', '游泳池', 'SPA', '餐厅', '酒吧'],
  nearbyAttractions: ['国贸商城', '中央商务区', '三里屯', '朝阳公园'],
  score: 4.8,
  reviewCount: 1234
};

// 模拟房型数据
const mockRoomTypes = [
  {
    id: 1,
    name: '豪华大床房',
    price: 888,
    originalPrice: 1088,
    description: '宽敞明亮的豪华大床房，配备舒适的大床和现代化设施，享有城市美景。',
    facilities: ['免费WiFi', '电视', '空调', '迷你吧', '保险箱', '浴室用品']
  },
  {
    id: 2,
    name: '行政套房',
    price: 1288,
    originalPrice: 1588,
    description: '豪华行政套房，配备独立起居室和卧室，提供行政礼遇和专属服务。',
    facilities: ['免费WiFi', '电视', '空调', '迷你吧', '保险箱', '浴室用品', '行政礼遇']
  },
  {
    id: 3,
    name: '家庭房',
    price: 988,
    originalPrice: 1188,
    description: '宽敞的家庭房，配备两张舒适的床，适合家庭出行。',
    facilities: ['免费WiFi', '电视', '空调', '迷你吧', '保险箱', '浴室用品', '儿童设施']
  }
];

// 模拟折扣数据
const mockDiscounts = [
  {
    id: 1,
    type: 'festival',
    discountRate: 0.8,
    startTime: '2026-02-01',
    endTime: '2026-02-29',
    description: '春节优惠，全场8折'
  },
  {
    id: 2,
    type: 'package',
    discountRate: 0.9,
    startTime: '2026-01-01',
    endTime: '2026-12-31',
    description: '机票+酒店套餐，9折优惠'
  }
];

// 计算属性：星级显示
const starRating = computed(() => {
  if (!hotel.value) return [];
  return Array(5).fill(0).map((_, index) => index < hotel.value.starLevel);
});

// 计算属性：当前显示的图片
const currentImage = computed(() => {
  if (bannerImages.value.length === 0) return 'https://via.placeholder.com/800x500';
  return bannerImages.value[currentImageIndex.value];
});

// 加载酒店详情
const loadHotelDetail = async () => {
  loading.value = true;
  try {
    // 调用真实API
    const result = await hotelStore.getHotelDetail(hotelId);
    
    // 设置真实数据
    hotel.value = result.hotel;
    roomTypes.value = result.roomTypes;
    discounts.value = result.discounts;
    bannerImages.value = result.hotel.images || [];
    
    // 设置默认日期
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    
    checkIn.value = today.toISOString().split('T')[0];
    checkOut.value = tomorrow.toISOString().split('T')[0];
    
  } catch (error) {
    showToast('加载失败，请重试');
  } finally {
    loading.value = false;
  }
};

// 切换图片
const changeImage = (index) => {
  currentImageIndex.value = index;
};

// 日期选择
const showDatePicker = (type) => {
  // 这里可以使用Vant的日期选择器
  showToast('日期选择功能');
};

// 减少入住人数
const decreaseGuests = () => {
  if (guests.value > 1) {
    guests.value--;
  }
};

// 增加入住人数
const increaseGuests = () => {
  if (guests.value < 6) {
    guests.value++;
  }
};

// 预订房间
const bookRoom = (roomType) => {
  showToast(`预订${roomType.name}成功`);
};

// 返回列表页
const goBack = () => {
  router.push('/list');
};

// 生命周期钩子
onMounted(() => {
  loadHotelDetail();
});
</script>

<template>
  <div class="hotel-detail-container">
    <!-- 顶部导航头 -->
    <div class="nav-header">
      <button class="back-btn" @click="goBack">
        <i class="fas fa-arrow-left"></i>
      </button>
      <h1 class="hotel-name">{{ hotel?.name?.zh || hotel?.name }}</h1>
      <div class="nav-actions">
        <i class="fas fa-share-alt"></i>
        <i class="fas fa-heart"></i>
      </div>
    </div>
    
    <!-- 大图Banner -->
    <div class="banner-container">
      <div class="banner-image">
        <img :src="currentImage" alt="酒店图片">
      </div>
      <div class="banner-indicators">
        <span 
          v-for="(image, index) in bannerImages" 
          :key="index"
          class="indicator"
          :class="{ active: index === currentImageIndex }"
          @click="changeImage(index)"
        ></span>
      </div>
    </div>
    
    <!-- 酒店基础信息 -->
    <div class="hotel-info">
      <div class="hotel-name-section">
          <h2>{{ hotel?.name?.zh || hotel?.name }}</h2>
          <p class="hotel-name-en">{{ hotel?.name?.en || '' }}</p>
          <div class="hotel-stars">
            <i 
              v-for="(isActive, index) in starRating" 
              :key="index"
              class="fas fa-star"
              :class="{ 'active': isActive }"
            ></i>
          </div>
        </div>
        
        <div class="hotel-address-section">
          <i class="fas fa-map-marker-alt"></i>
          <span>{{ hotel?.address }}</span>
        </div>
      
      <div class="hotel-facilities-section">
        <h3>酒店设施</h3>
        <div class="facilities-list">
          <span 
            v-for="(facility, index) in hotel?.facilities" 
            :key="index"
            class="facility-tag"
          >
            {{ facility }}
          </span>
        </div>
      </div>
      
      <div class="hotel-nearby-section">
        <h3>附近景点</h3>
        <div class="nearby-list">
          <span 
            v-for="(attraction, index) in hotel?.attractions" 
            :key="index"
            class="attraction-tag"
          >
            {{ attraction }}
          </span>
        </div>
      </div>
      
      <div class="hotel-transport-section">
        <h3>交通信息</h3>
        <div class="transport-list">
          <span 
            v-for="(transport, index) in hotel?.transportation" 
            :key="index"
            class="transport-tag"
          >
            {{ transport }}
          </span>
        </div>
      </div>
      
      <div class="hotel-shopping-section">
        <h3>购物场所</h3>
        <div class="shopping-list">
          <span 
            v-for="(mall, index) in hotel?.shoppingMalls" 
            :key="index"
            class="shopping-tag"
          >
            {{ mall }}
          </span>
        </div>
      </div>
    </div>
    
    <!-- 日历+人间夜Banner -->
    <div class="date-guest-banner">
      <div class="date-section">
        <div class="date-item" @click="showDatePicker('checkIn')">
          <span class="date-label">入住</span>
          <span class="date-value">{{ checkIn }}</span>
        </div>
        <div class="date-divider"></div>
        <div class="date-item" @click="showDatePicker('checkOut')">
          <span class="date-label">离店</span>
          <span class="date-value">{{ checkOut }}</span>
        </div>
      </div>
      <div class="guest-section">
        <span class="guest-label">人数</span>
        <div class="guest-controls">
          <button class="guest-btn" @click="decreaseGuests">
            <i class="fas fa-minus"></i>
          </button>
          <span class="guest-count">{{ guests }}</span>
          <button class="guest-btn" @click="increaseGuests">
            <i class="fas fa-plus"></i>
          </button>
        </div>
      </div>
    </div>
    
    <!-- 酒店当前房型价格列表 -->
    <div class="room-types-section">
      <h3>选择房型</h3>
      <div 
        v-for="roomType in roomTypes" 
        :key="roomType._id || roomType.id"
        class="room-type-item"
      >
        <div class="room-type-info">
          <h4>{{ roomType.name }}</h4>
          <p class="room-type-description">{{ roomType.description }}</p>
          <div class="room-type-facilities">
            <span 
              v-for="(facility, index) in roomType.facilities" 
              :key="index"
              class="facility-tag"
            >
              {{ facility }}
            </span>
          </div>
        </div>
        <div class="room-type-price">
          <div class="price-section">
            <span class="price">¥{{ roomType.price }}</span>
            <span class="original-price">¥{{ roomType.originalPrice }}</span>
            <span class="price-unit">起/晚</span>
          </div>
          <button class="book-btn" @click="bookRoom(roomType)">
            立即预订
          </button>
        </div>
      </div>
    </div>
    
    <!-- 折扣信息 -->
    <div v-if="discounts.length > 0" class="discounts-section">
      <h3>优惠信息</h3>
      <div 
        v-for="discount in discounts" 
        :key="discount._id || discount.id"
        class="discount-item"
      >
        <i class="fas fa-tag"></i>
        <span class="discount-description">{{ discount.description }}</span>
      </div>
    </div>
    
    <!-- 加载状态 -->
    <div v-if="loading" class="loading-container">
      <div class="loading-spinner"></div>
      <span>加载中...</span>
    </div>
  </div>
</template>

<style scoped>
.hotel-detail-container {
  min-height: 100vh;
  background-color: #f0f2f5;
  width: 100%;
}

/* 顶部导航头样式 */
.nav-header {
  display: flex;
  align-items: center;
  padding: 16px 24px;
  background-color: white;
  position: sticky;
  top: 0;
  z-index: 100;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
}

.back-btn {
  background: none;
  border: none;
  font-size: 20px;
  color: #333;
  margin-right: 16px;
  cursor: pointer;
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 8px;
  transition: all 0.3s;
}

.back-btn:hover {
  background-color: #f5f5f5;
}

.hotel-name {
  flex: 1;
  font-size: 18px;
  font-weight: 600;
  color: #333;
  margin: 0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.nav-actions {
  display: flex;
  gap: 20px;
  font-size: 20px;
  color: #333;
}

.nav-actions i {
  cursor: pointer;
  transition: all 0.3s;
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 8px;
}

.nav-actions i:hover {
  background-color: #f5f5f5;
  color: #1890ff;
}

/* Banner样式 */
.banner-container {
  position: relative;
  height: 400px;
  overflow: hidden;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.banner-image {
  width: 100%;
  height: 100%;
}

.banner-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.banner-indicators {
  position: absolute;
  bottom: 20px;
  left: 0;
  right: 0;
  display: flex;
  justify-content: center;
  gap: 10px;
}

.indicator {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background-color: rgba(255, 255, 255, 0.5);
  cursor: pointer;
  transition: all 0.3s;
}

.indicator:hover {
  background-color: rgba(255, 255, 255, 0.8);
}

.indicator.active {
  background-color: white;
  width: 30px;
  border-radius: 5px;
}

/* 酒店信息样式 */
.hotel-info {
  background-color: white;
  padding: 24px 28px;
  margin: -40px 20px 20px;
  border-radius: 16px;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.08);
  position: relative;
  z-index: 10;
}

.hotel-name-section {
  margin-bottom: 20px;
}

.hotel-name-section h2 {
  font-size: 24px;
  font-weight: 700;
  color: #333;
  margin: 0 0 6px 0;
}

.hotel-name-en {
  font-size: 15px;
  color: #666;
  margin: 0 0 12px 0;
}

.hotel-stars {
  display: flex;
  gap: 4px;
  margin-top: 12px;
}

.hotel-stars i {
  font-size: 16px;
  color: #f0f0f0;
}

.hotel-stars i.active {
  color: #ffd700;
}

.hotel-address-section {
  display: flex;
  align-items: center;
  font-size: 14px;
  color: #666;
  margin-bottom: 16px;
  padding-bottom: 16px;
  border-bottom: 1px solid #f0f0f0;
}

.hotel-address-section i {
  margin-right: 8px;
  color: #1989fa;
}

.hotel-facilities-section,
.hotel-nearby-section {
  margin-bottom: 16px;
}

.hotel-facilities-section h3,
.hotel-nearby-section h3 {
  font-size: 14px;
  font-weight: 600;
  color: #333;
  margin: 0 0 12px 0;
}

.facilities-list,
.nearby-list,
.transport-list,
.shopping-list {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.facility-tag,
.attraction-tag,
.transport-tag,
.shopping-tag {
  padding: 6px 12px;
  background-color: #f5f5f5;
  border-radius: 12px;
  font-size: 12px;
  color: #666;
}

/* 日历+人间夜Banner样式 */
.date-guest-banner {
  background-color: white;
  padding: 16px;
  margin-bottom: 12px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.date-section {
  display: flex;
  border: 1px solid #f0f0f0;
  border-radius: 8px;
  overflow: hidden;
  margin-bottom: 16px;
}

.date-item {
  flex: 1;
  padding: 12px;
  text-align: center;
  cursor: pointer;
}

.date-label {
  display: block;
  font-size: 12px;
  color: #999;
  margin-bottom: 4px;
}

.date-value {
  display: block;
  font-size: 14px;
  color: #333;
}

.date-divider {
  width: 1px;
  background-color: #f0f0f0;
}

.guest-section {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.guest-label {
  font-size: 14px;
  color: #333;
}

.guest-controls {
  display: flex;
  align-items: center;
  gap: 12px;
}

.guest-btn {
  width: 24px;
  height: 24px;
  border: 1px solid #f0f0f0;
  border-radius: 4px;
  background-color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  font-size: 14px;
}

.guest-count {
  font-size: 14px;
  color: #333;
  min-width: 20px;
  text-align: center;
}

/* 房型价格列表样式 */
.room-types-section {
  background-color: white;
  padding: 16px;
  margin-bottom: 12px;
}

.room-types-section h3 {
  font-size: 16px;
  font-weight: 600;
  color: #333;
  margin: 0 0 16px 0;
}

.room-type-item {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  padding: 16px 0;
  border-bottom: 1px solid #f0f0f0;
}

.room-type-item:last-child {
  border-bottom: none;
}

.room-type-info {
  flex: 1;
  margin-right: 16px;
}

.room-type-info h4 {
  font-size: 16px;
  font-weight: 600;
  color: #333;
  margin: 0 0 8px 0;
}

.room-type-description {
  font-size: 12px;
  color: #666;
  margin: 0 0 12px 0;
  line-height: 1.4;
}

.room-type-facilities {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
}

.room-type-facilities .facility-tag {
  font-size: 10px;
  padding: 4px 8px;
}

.room-type-price {
  text-align: right;
  min-width: 120px;
}

.price-section {
  margin-bottom: 12px;
}

.price-section .price {
  font-size: 18px;
  font-weight: 600;
  color: #ff4757;
  margin-right: 4px;
}

.price-section .original-price {
  font-size: 12px;
  color: #999;
  text-decoration: line-through;
  margin-right: 4px;
}

.price-section .price-unit {
  font-size: 12px;
  color: #999;
}

.book-btn {
  padding: 8px 16px;
  background-color: #1989fa;
  color: white;
  border: none;
  border-radius: 4px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s;
}

.book-btn:hover {
  background-color: #007aff;
}

/* 折扣信息样式 */
.discounts-section {
  background-color: white;
  padding: 16px;
  margin-bottom: 12px;
}

.discounts-section h3 {
  font-size: 16px;
  font-weight: 600;
  color: #333;
  margin: 0 0 12px 0;
}

.discount-item {
  display: flex;
  align-items: center;
  padding: 8px 0;
  color: #ff6b6b;
  font-size: 14px;
}

.discount-item i {
  margin-right: 8px;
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

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

/* 桌面端样式 */
@media (min-width: 769px) {
  .hotel-detail-container {
    background: linear-gradient(135deg, #f0f2f5 0%, #e6f7ff 100%);
  }
  
  .nav-header {
    padding: 20px 32px;
  }
  
  .hotel-name {
    font-size: 20px;
  }
  
  .banner-container {
    height: 500px;
  }
  
  .hotel-info {
    margin: -60px auto 30px;
    max-width: 1200px;
    padding: 32px 40px;
  }
  
  .hotel-name-section h2 {
    font-size: 28px;
  }
  
  .hotel-name-en {
    font-size: 16px;
  }
  
  .date-guest-banner,
  .room-types-section,
  .discounts-section {
    margin: 0 auto 30px;
    max-width: 1200px;
    padding: 32px 40px;
  }
  
  .room-type-info h4 {
    font-size: 20px;
  }
  
  .price-section .price {
    font-size: 28px;
  }
}

/* 平板适配 */
@media (min-width: 769px) and (max-width: 1024px) {
  .banner-container {
    height: 400px;
  }
  
  .hotel-info {
    margin: -50px 24px 24px;
    padding: 24px 28px;
  }
  
  .date-guest-banner,
  .room-types-section,
  .discounts-section {
    margin: 0 24px 24px;
    padding: 24px 28px;
  }
}

/* 移动端适配 */
@media (max-width: 768px) {
  .hotel-detail-container {
    background-color: #f5f5f5;
  }
  
  .nav-header {
    padding: 12px 16px;
  }
  
  .hotel-name {
    font-size: 16px;
  }
  
  .back-btn,
  .nav-actions i {
    width: 36px;
    height: 36px;
    font-size: 18px;
  }
  
  .banner-container {
    height: 250px;
  }
  
  .hotel-info {
    margin: -30px 12px 16px;
    padding: 16px 20px;
    border-radius: 12px;
  }
  
  .hotel-name-section h2 {
    font-size: 20px;
  }
  
  .hotel-name-en {
    font-size: 14px;
  }
  
  .hotel-stars i {
    font-size: 14px;
  }
  
  .hotel-address-section {
    font-size: 14px;
    margin-bottom: 16px;
    padding-bottom: 16px;
  }
  
  .hotel-address-section i {
    font-size: 16px;
  }
  
  .hotel-facilities-section h3,
  .hotel-nearby-section h3,
  .hotel-transport-section h3,
  .hotel-shopping-section h3 {
    font-size: 14px;
  }
  
  .facility-tag,
  .attraction-tag,
  .transport-tag,
  .shopping-tag {
    font-size: 12px;
    padding: 6px 12px;
  }
  
  .date-guest-banner,
  .room-types-section,
  .discounts-section {
    margin: 0 12px 16px;
    padding: 16px 20px;
    border-radius: 12px;
  }
  
  .date-item {
    padding: 12px;
  }
  
  .date-label {
    font-size: 12px;
  }
  
  .date-value {
    font-size: 14px;
  }
  
  .guest-label {
    font-size: 14px;
  }
  
  .guest-btn {
    width: 32px;
    height: 32px;
    font-size: 14px;
  }
  
  .guest-count {
    font-size: 16px;
  }
  
  .room-types-section h3,
  .discounts-section h3 {
    font-size: 16px;
  }
  
  .room-type-item {
    flex-direction: column;
  }
  
  .room-type-info {
    margin-right: 0;
    margin-bottom: 16px;
  }
  
  .room-type-info h4 {
    font-size: 16px;
  }
  
  .room-type-description {
    font-size: 13px;
  }
  
  .room-type-price {
    text-align: left;
    min-width: auto;
    width: 100%;
  }
  
  .price-section .price {
    font-size: 20px;
  }
  
  .book-btn {
    width: 100%;
    padding: 12px;
  }
  
  .discount-item {
    font-size: 14px;
  }
  
  .loading-container {
    padding: 40px 0;
  }
  
  .loading-spinner {
    width: 30px;
    height: 30px;
    border-width: 3px;
  }
}
</style>