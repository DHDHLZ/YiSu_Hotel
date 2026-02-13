<script setup>
import { ref, onMounted } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { useUserStore } from '../../store/user';
import { ElMessage, ElMessageBox } from 'element-plus';

const router = useRouter();
const route = useRoute();
const userStore = useUserStore();

const hotelId = route.params.id;
const roomTypes = ref([]);
const loading = ref(false);
const dialogVisible = ref(false);
const formData = ref({
  name: '',
  price: '',
  originalPrice: '',
  description: '',
  facilities: []
});

const facilitiesOptions = [
  { label: '免费WiFi', value: '免费WiFi' },
  { label: '空调', value: '空调' },
  { label: '电视', value: '电视' },
  { label: '冰箱', value: '冰箱' },
  { label: '洗衣机', value: '洗衣机' },
  { label: '热水器', value: '热水器' },
  { label: '吹风机', value: '吹风机' },
  { label: '浴缸', value: '浴缸' },
  { label: '阳台', value: '阳台' },
  { label: '厨房', value: '厨房' }
];

const loadRoomTypes = async () => {
  loading.value = true;
  try {
    const response = await fetch(`http://localhost:3000/api/hotels/room-type/hotel/${hotelId}`, {
      headers: {
        'Authorization': `Bearer ${userStore.token}`
      }
    });
    const data = await response.json();
    if (data.success) {
      roomTypes.value = data.roomTypes;
    }
  } catch (error) {
    ElMessage.error('加载房型列表失败');
  } finally {
    loading.value = false;
  }
};

const openDialog = () => {
  dialogVisible.value = true;
  formData.value = {
    name: '',
    price: '',
    originalPrice: '',
    description: '',
    facilities: []
  };
};

const createRoomType = async () => {
  try {
    const response = await fetch('http://localhost:3000/api/hotels/room-type/create', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${userStore.token}`
      },
      body: JSON.stringify({
        hotelId,
        ...formData.value
      })
    });
    const data = await response.json();
    if (data.success) {
      ElMessage.success('添加房型成功');
      dialogVisible.value = false;
      loadRoomTypes();
    } else {
      ElMessage.error(data.message || '添加房型失败');
    }
  } catch (error) {
    ElMessage.error('添加房型失败');
  }
};

const deleteRoomType = async (roomTypeId) => {
  try {
    await ElMessageBox.confirm(
      '确定要删除这个房型吗？',
      '确认删除',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    );
    
    const response = await fetch(`http://localhost:3000/api/hotels/room-type/delete/${roomTypeId}`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${userStore.token}`
      }
    });
    const data = await response.json();
    if (data.success) {
      ElMessage.success('删除房型成功');
      loadRoomTypes();
    } else {
      ElMessage.error(data.message || '删除房型失败');
    }
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('删除房型失败');
    }
  }
};

const goBack = () => {
  router.push('/merchant');
};

onMounted(() => {
  loadRoomTypes();
});
</script>

<template>
  <div class="room-types">
    <div class="header">
      <h1>房型管理</h1>
      <div class="header-actions">
        <el-button type="primary" @click="openDialog">
          <i class="fas fa-plus"></i>
          添加房型
        </el-button>
        <el-button @click="goBack">
          <i class="fas fa-arrow-left"></i>
          返回
        </el-button>
      </div>
    </div>

    <div class="content">
      <div v-if="loading" class="loading-container">
        <el-icon class="is-loading"><loading /></el-icon>
        <span>加载中...</span>
      </div>

      <div v-else-if="roomTypes.length === 0" class="empty-container">
        <el-empty description="暂无房型，点击上方按钮添加房型"></el-empty>
      </div>

      <div v-else class="room-types-grid">
        <div v-for="roomType in roomTypes" :key="roomType.id" class="room-type-card">
          <div class="room-type-header">
            <h3>{{ roomType.name }}</h3>
            <el-button type="danger" size="small" @click="deleteRoomType(roomType.id)">
              <i class="fas fa-trash"></i>
              删除
            </el-button>
          </div>
          
          <div class="room-type-info">
            <div class="price-section">
              <span class="current-price">¥{{ roomType.price }}</span>
              <span class="original-price">¥{{ roomType.originalPrice }}</span>
            </div>
            <p v-if="roomType.description" class="description">
              {{ roomType.description }}
            </p>
            <div v-if="roomType.facilities && roomType.facilities.length > 0" class="facilities">
              <el-tag v-for="facility in roomType.facilities" :key="facility" size="small">
                {{ facility }}
              </el-tag>
            </div>
          </div>
        </div>
      </div>
    </div>

    <el-dialog v-model="dialogVisible" title="添加房型" width="500px">
      <el-form :model="formData" label-width="100px">
        <el-form-item label="房型名称">
          <el-input v-model="formData.name" placeholder="请输入房型名称"></el-input>
        </el-form-item>
        <el-form-item label="价格">
          <el-input v-model="formData.price" type="number" placeholder="请输入价格"></el-input>
        </el-form-item>
        <el-form-item label="原价">
          <el-input v-model="formData.originalPrice" type="number" placeholder="请输入原价"></el-input>
        </el-form-item>
        <el-form-item label="描述">
          <el-input v-model="formData.description" type="textarea" placeholder="请输入房型描述"></el-input>
        </el-form-item>
        <el-form-item label="设施">
          <el-checkbox-group v-model="formData.facilities">
            <el-checkbox v-for="facility in facilitiesOptions" :key="facility.value" :label="facility.value">
              {{ facility.label }}
            </el-checkbox>
          </el-checkbox-group>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="createRoomType">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.room-types {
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

.room-types-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
  gap: 24px;
}

.room-type-card {
  background-color: white;
  border-radius: 12px;
  padding: 20px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
  transition: all 0.3s;
}

.room-type-card:hover {
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
  transform: translateY(-4px);
}

.room-type-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
  padding-bottom: 12px;
  border-bottom: 1px solid #f0f0f0;
}

.room-type-header h3 {
  margin: 0;
  font-size: 18px;
  color: #333;
}

.room-type-info {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.price-section {
  display: flex;
  align-items: baseline;
  gap: 12px;
}

.current-price {
  font-size: 24px;
  font-weight: 600;
  color: #f56c6c;
}

.original-price {
  font-size: 16px;
  color: #999;
  text-decoration: line-through;
}

.description {
  margin: 0;
  font-size: 14px;
  color: #666;
  line-height: 1.6;
}

.facilities {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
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

  .room-types-grid {
    grid-template-columns: 1fr;
  }
}
</style>
