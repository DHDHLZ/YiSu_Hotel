<script setup>
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { useUserStore } from '../../store/user';
import { ElMessage, ElMessageBox } from 'element-plus';

const router = useRouter();
const userStore = useUserStore();

const hotels = ref([]);
const loading = ref(false);

const loadPendingHotels = async () => {
  loading.value = true;
  try {
    const response = await fetch('http://localhost:3000/api/hotels/pending', {
      headers: {
        'Authorization': `Bearer ${userStore.token}`
      }
    });
    const data = await response.json();
    if (data.success) {
      hotels.value = data.hotels;
    }
  } catch (error) {
    ElMessage.error('加载待审核酒店失败');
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
      loadPendingHotels();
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
      loadPendingHotels();
    } else {
      ElMessage.error(data.message || '拒绝失败');
    }
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('拒绝失败');
    }
  }
};

const goBack = () => {
  router.push('/admin');
};

onMounted(() => {
  loadPendingHotels();
});
</script>

<template>
  <div class="hotel-review">
    <div class="header">
      <h1>酒店审核</h1>
      <el-button @click="goBack">
        <i class="fas fa-arrow-left"></i>
        返回
      </el-button>
    </div>

    <div class="content">
      <div v-if="loading" class="loading-container">
        <el-icon class="is-loading"><loading /></el-icon>
        <span>加载中...</span>
      </div>

      <div v-else-if="hotels.length === 0" class="empty-container">
        <el-empty description="暂无待审核酒店"></el-empty>
      </div>

      <div v-else class="hotels-grid">
        <div v-for="hotel in hotels" :key="hotel.id" class="hotel-card">
          <div class="hotel-header">
            <h3>{{ hotel.name.zh }}</h3>
            <span class="hotel-id">ID: {{ hotel.id }}</span>
          </div>
          
          <div class="hotel-info">
            <p class="address">
              <i class="fas fa-map-marker-alt"></i>
              {{ hotel.address }}
            </p>
            <div class="details">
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
            <el-button type="success" size="small" @click="approveHotel(hotel)">
              <i class="fas fa-check"></i>
              通过
            </el-button>
            <el-button type="danger" size="small" @click="rejectHotel(hotel)">
              <i class="fas fa-times"></i>
              拒绝
            </el-button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.hotel-review {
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
  grid-template-columns: repeat(auto-fill, minmax(400px, 1fr));
  gap: 24px;
}

.hotel-card {
  background-color: white;
  border-radius: 12px;
  padding: 20px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
  transition: all 0.3s;
}

.hotel-card:hover {
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
  transform: translateY(-4px);
}

.hotel-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 16px;
  padding-bottom: 12px;
  border-bottom: 1px solid #f0f0f0;
}

.hotel-header h3 {
  margin: 0;
  font-size: 18px;
  color: #333;
}

.hotel-id {
  font-size: 12px;
  color: #999;
  background-color: #f5f5f5;
  padding: 2px 8px;
  border-radius: 4px;
}

.hotel-info {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-bottom: 20px;
}

.address {
  margin: 0;
  font-size: 14px;
  color: #666;
  display: flex;
  align-items: flex-start;
}

.address i {
  margin-right: 6px;
  color: #999;
  margin-top: 2px;
}

.details {
  display: flex;
  gap: 16px;
  font-size: 13px;
  color: #999;
}

.details span {
  display: flex;
  align-items: center;
}

.details i {
  margin-right: 4px;
}

.hotel-actions {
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
