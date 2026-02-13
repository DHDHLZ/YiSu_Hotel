<script setup>
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { useUserStore } from '../../store/user';
import { ElMessage, ElMessageBox } from 'element-plus';

const router = useRouter();
const userStore = useUserStore();

const hotels = ref([]);
const loading = ref(false);
const activeTab = ref('all');

const loadHotels = async () => {
  loading.value = true;
  try {
    let url = 'http://localhost:3000/api/hotels';
    if (activeTab.value === 'pending') {
      url += '?status=pending';
    } else if (activeTab.value === 'approved') {
      url += '?status=approved';
    } else if (activeTab.value === 'rejected') {
      url += '?status=rejected';
    } else if (activeTab.value === 'offline') {
      url += '?status=offline';
    }
    
    const response = await fetch(url, {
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

const approveHotel = async (hotel) => {
  try {
    await ElMessageBox.confirm(
      `确定要通过酒店"${hotel.name.zh}"的审核吗？`,
      '确认通过',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'success'
      }
    );
    
    const response = await fetch(`http://localhost:3000/api/hotels/${hotel.id}/review`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${userStore.token}`
      },
      body: JSON.stringify({ status: 'approved' })
    });
    
    const data = await response.json();
    if (data.success) {
      ElMessage.success('审核通过成功');
      loadHotels();
    } else {
      ElMessage.error(data.message || '审核失败');
    }
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('审核失败');
    }
  }
};

const rejectHotel = async (hotel) => {
  try {
    const { value } = await ElMessageBox.prompt(
      `请输入拒绝酒店"${hotel.name.zh}"的原因：`,
      '拒绝酒店',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        inputPattern: /.+/,
        inputErrorMessage: '请输入拒绝原因'
      }
    );
    
    const response = await fetch(`http://localhost:3000/api/hotels/${hotel.id}/review`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${userStore.token}`
      },
      body: JSON.stringify({ status: 'rejected', rejectReason: value })
    });
    
    const data = await response.json();
    if (data.success) {
      ElMessage.success('拒绝成功');
      loadHotels();
    } else {
      ElMessage.error(data.message || '拒绝失败');
    }
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('拒绝失败');
    }
  }
};

const offlineHotel = async (hotel) => {
  try {
    await ElMessageBox.confirm(
      `确定要让酒店"${hotel.name.zh}"下线吗？`,
      '确认下线',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    );
    
    const response = await fetch(`http://localhost:3000/api/hotels/${hotel.id}/offline`, {
      method: 'PUT',
      headers: {
        'Authorization': `Bearer ${userStore.token}`
      }
    });
    
    const data = await response.json();
    if (data.success) {
      ElMessage.success('下线成功');
      loadHotels();
    } else {
      ElMessage.error(data.message || '下线失败');
    }
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('下线失败');
    }
  }
};

const onlineHotel = async (hotel) => {
  try {
    await ElMessageBox.confirm(
      `确定要让酒店"${hotel.name.zh}"上线吗？`,
      '确认上线',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'success'
      }
    );
    
    const response = await fetch(`http://localhost:3000/api/hotels/${hotel.id}/online`, {
      method: 'PUT',
      headers: {
        'Authorization': `Bearer ${userStore.token}`
      }
    });
    
    const data = await response.json();
    if (data.success) {
      ElMessage.success('上线成功');
      loadHotels();
    } else {
      ElMessage.error(data.message || '上线失败');
    }
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('上线失败');
    }
  }
};

const goToDetail = (hotelId) => {
  router.push(`/admin/hotel/detail/${hotelId}`);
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

onMounted(() => {
  loadHotels();
});
</script>

<template>
  <div class="hotel-manage">
    <div class="header">
      <h1>酒店管理</h1>
      <el-button @click="router.push('/admin')">
        <i class="fas fa-arrow-left"></i>
        返回
      </el-button>
    </div>

    <div class="content">
      <el-tabs v-model="activeTab" @tab-change="loadHotels">
        <el-tab-pane label="全部" name="all"></el-tab-pane>
        <el-tab-pane label="待审核" name="pending"></el-tab-pane>
        <el-tab-pane label="已通过" name="approved"></el-tab-pane>
        <el-tab-pane label="已拒绝" name="rejected"></el-tab-pane>
        <el-tab-pane label="已下线" name="offline"></el-tab-pane>
      </el-tabs>

      <div v-if="loading" class="loading-container">
        <el-icon class="is-loading"><loading /></el-icon>
        <span>加载中...</span>
      </div>

      <div v-else-if="hotels.length === 0" class="empty-container">
        <el-empty description="暂无酒店数据"></el-empty>
      </div>

      <div v-else class="hotels-grid">
        <div v-for="hotel in hotels" :key="hotel.id" class="hotel-card">
          <div class="hotel-image">
            <img :src="Array.isArray(hotel.images) && hotel.images.length > 0 ? hotel.images[0] : 'https://via.placeholder.com/400x300'" :alt="hotel.name?.zh || hotel.name || '酒店'">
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
            <p v-if="hotel.rejectReason" class="reject-reason">
              <i class="fas fa-exclamation-circle"></i>
              拒绝原因: {{ hotel.rejectReason }}
            </p>
          </div>

          <div class="hotel-actions">
            <el-button type="primary" size="small" @click="goToDetail(hotel.id)">
              <i class="fas fa-eye"></i>
              查看详情
            </el-button>
            
            <template v-if="hotel.status === 'pending'">
              <el-button type="success" size="small" @click="approveHotel(hotel)">
                <i class="fas fa-check"></i>
                通过
              </el-button>
              <el-button type="danger" size="small" @click="rejectHotel(hotel)">
                <i class="fas fa-times"></i>
                拒绝
              </el-button>
            </template>
            
            <template v-if="hotel.status === 'approved'">
              <el-button type="warning" size="small" @click="offlineHotel(hotel)">
                <i class="fas fa-power-off"></i>
                下线
              </el-button>
            </template>
            
            <template v-if="hotel.status === 'offline'">
              <el-button type="success" size="small" @click="onlineHotel(hotel)">
                <i class="fas fa-power-off"></i>
                上线
              </el-button>
            </template>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.hotel-manage {
  height: 100vh;
  display: flex;
  flex-direction: column;
  background-color: #f5f5f5;
  overflow-x: hidden;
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

.content {
  flex: 1;
  padding: 40px;
  overflow-y: auto;
  scroll-behavior: smooth;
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
  grid-template-columns: repeat(auto-fill, minmax(400px, 1fr));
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
  margin-bottom: 12px;
}

.hotel-details span {
  display: flex;
  align-items: center;
}

.hotel-details i {
  margin-right: 4px;
}

.reject-reason {
  margin: 0;
  font-size: 13px;
  color: #f56c6c;
  display: flex;
  align-items: center;
  padding: 8px;
  background-color: #fef0f0;
  border-radius: 4px;
}

.reject-reason i {
  margin-right: 6px;
}

.hotel-actions {
  padding: 12px 20px;
  border-top: 1px solid #f0f0f0;
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.hotel-actions .el-button {
  flex: 1;
  min-width: 80px;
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
