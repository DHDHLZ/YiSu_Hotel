<script setup>
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { useUserStore } from '../../store/user';
import { ElMessage } from 'element-plus';

const router = useRouter();
const userStore = useUserStore();

const hotels = ref([]);
const loading = ref(false);

const loadHotels = async () => {
  loading.value = true;
  try {
    const response = await fetch('http://localhost:3000/api/hotels/merchant', {
      headers: {
        'Authorization': `Bearer ${userStore.token}`
      }
    });
    const data = await response.json();
    if (data.success) {
      hotels.value = data.hotels;
    }
  } catch (error) {
    ElMessage.error('加载酒店列表失败');
  } finally {
    loading.value = false;
  }
};

const goToCreateHotel = () => {
  router.push('/merchant/hotel/create');
};

const goToEditHotel = (hotelId) => {
  router.push(`/merchant/hotel/edit/${hotelId}`);
};

const goToRoomTypes = (hotelId) => {
  router.push(`/merchant/hotel/roomtypes/${hotelId}`);
};

const goToDiscounts = (hotelId) => {
  router.push(`/merchant/hotel/discounts/${hotelId}`);
};

const getStatusText = (status) => {
  const statusMap = {
    'pending': '待审核',
    'approved': '已通过',
    'rejected': '已拒绝',
    'offline': '已下线'
  };
  return statusMap[status] || status;
};

const getStatusType = (status) => {
  const typeMap = {
    'pending': 'warning',
    'approved': 'success',
    'rejected': 'danger',
    'offline': 'info'
  };
  return typeMap[status] || '';
};

const logout = () => {
  userStore.logout();
  router.push('/');
};

onMounted(() => {
  loadHotels();
});
</script>

<template>
  <div class="merchant-home">
    <div class="header">
      <h1>商家管理后台</h1>
      <div class="header-actions">
        <el-button type="primary" @click="goToCreateHotel">
          <i class="fas fa-plus"></i>
          添加酒店
        </el-button>
        <el-button @click="logout">
          <i class="fas fa-sign-out-alt"></i>
          退出登录
        </el-button>
      </div>
    </div>

    <div class="content">
      <div v-if="loading" class="loading-container">
        <el-icon class="is-loading"><loading /></el-icon>
        <span>加载中...</span>
      </div>

      <div v-else-if="hotels.length === 0" class="empty-container">
        <el-empty description="暂无酒店，点击上方按钮添加酒店"></el-empty>
      </div>

      <div v-else class="hotels-grid">
        <div v-for="hotel in hotels" :key="hotel.id" class="hotel-card">
          <div class="hotel-image">
            <img :src="hotel.images?.[0] || 'https://via.placeholder.com/400x300'" :alt="hotel.name.zh">
            <el-tag :type="getStatusType(hotel.status)" class="status-tag">
              {{ getStatusText(hotel.status) }}
            </el-tag>
          </div>
          
          <div class="hotel-info">
            <h3>{{ hotel.name.zh }}</h3>
            <p class="hotel-address">
              <i class="fas fa-map-marker-alt"></i>
              {{ hotel.address }}
            </p>
            <div class="hotel-details">
              <span class="star-level">
                <i class="fas fa-star"></i>
                {{ hotel.starLevel }}星
              </span>
              <span class="opening-date">
                <i class="fas fa-calendar"></i>
                {{ hotel.openingDate }}
              </span>
            </div>
          </div>

          <div class="hotel-actions">
            <el-button type="primary" size="small" @click="goToEditHotel(hotel.id)">
              <i class="fas fa-edit"></i>
              编辑
            </el-button>
            <el-button type="success" size="small" @click="goToRoomTypes(hotel.id)">
              <i class="fas fa-bed"></i>
              房型
            </el-button>
            <el-button type="warning" size="small" @click="goToDiscounts(hotel.id)">
              <i class="fas fa-tags"></i>
              折扣
            </el-button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.merchant-home {
  min-height: 100vh;
  background-color: #f5f5f5;
}

.header {
  background-color: white;
  padding: 20px 40px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.header h1 {
  margin: 0;
  font-size: 24px;
  color: #333;
}

.header-actions {
  display: flex;
  gap: 12px;
}

.content {
  padding: 40px;
}

.loading-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 60px 20px;
  color: #999;
}

.loading-container .el-icon {
  font-size: 48px;
  margin-bottom: 16px;
}

.empty-container {
  padding: 60px 20px;
}

.hotels-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
  gap: 24px;
}

.hotel-card {
  background-color: white;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
  transition: all 0.3s;
}

.hotel-card:hover {
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
  transform: translateY(-4px);
}

.hotel-image {
  position: relative;
  height: 200px;
  overflow: hidden;
}

.hotel-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.status-tag {
  position: absolute;
  top: 12px;
  right: 12px;
}

.hotel-info {
  padding: 20px;
}

.hotel-info h3 {
  margin: 0 0 12px 0;
  font-size: 18px;
  color: #333;
}

.hotel-address {
  margin: 0 0 12px 0;
  font-size: 14px;
  color: #666;
  display: flex;
  align-items: center;
}

.hotel-address i {
  margin-right: 6px;
  color: #999;
}

.hotel-details {
  display: flex;
  gap: 16px;
  font-size: 13px;
  color: #999;
}

.hotel-details span {
  display: flex;
  align-items: center;
}

.hotel-details i {
  margin-right: 4px;
}

.hotel-actions {
  padding: 12px 20px;
  border-top: 1px solid #f0f0f0;
  display: flex;
  gap: 8px;
}

.hotel-actions .el-button {
  flex: 1;
}

@media (max-width: 768px) {
  .header {
    padding: 16px 20px;
    flex-direction: column;
    gap: 12px;
  }

  .header h1 {
    font-size: 20px;
  }

  .content {
    padding: 20px;
  }

  .hotels-grid {
    grid-template-columns: 1fr;
  }
}
</style>
