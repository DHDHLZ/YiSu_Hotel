<script setup>
import { ref, onMounted } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { useUserStore } from '../../store/user';
import { ElMessage } from 'element-plus';

const router = useRouter();
const route = useRoute();
const userStore = useUserStore();

const hotelId = route.params.id;
const formData = ref({
  name: { zh: '', en: '' },
  address: '',
  starLevel: 5,
  openingDate: '',
  images: [],
  attractions: [],
  transportation: [],
  shoppingMalls: []
});

const loading = ref(false);
const submitting = ref(false);

const loadHotel = async () => {
  loading.value = true;
  try {
    const response = await fetch(`http://localhost:3000/api/hotels/detail/${hotelId}`);
    const data = await response.json();
    if (data.success) {
      const hotel = data.hotel;
      formData.value = {
        name: hotel.name || { zh: '', en: '' },
        address: hotel.address || '',
        starLevel: hotel.starLevel || 5,
        openingDate: hotel.openingDate || '',
        images: hotel.images || [],
        attractions: hotel.attractions || [],
        transportation: hotel.transportation || [],
        shoppingMalls: hotel.shoppingMalls || []
      };
    }
  } catch (error) {
    ElMessage.error('加载酒店信息失败');
  } finally {
    loading.value = false;
  }
};

const submitForm = async () => {
  try {
    submitting.value = true;
    
    const response = await fetch(`http://localhost:3000/api/hotels/update/${hotelId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${userStore.token}`
      },
      body: JSON.stringify(formData.value)
    });
    
    const data = await response.json();
    if (data.success) {
      ElMessage.success('更新酒店信息成功');
      router.push('/merchant');
    } else {
      ElMessage.error(data.message || '更新酒店信息失败');
    }
  } catch (error) {
    ElMessage.error('更新酒店信息失败');
  } finally {
    submitting.value = false;
  }
};

const goBack = () => {
  router.push('/merchant');
};

onMounted(() => {
  loadHotel();
});
</script>

<template>
  <div class="hotel-edit">
    <div class="header">
      <h1>编辑酒店</h1>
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

      <div v-else class="form-container">
        <el-form :model="formData" label-width="120px">
          <el-form-item label="酒店名称（中文）">
            <el-input v-model="formData.name.zh" placeholder="请输入酒店名称（中文）"></el-input>
          </el-form-item>
          
          <el-form-item label="酒店名称（英文）">
            <el-input v-model="formData.name.en" placeholder="请输入酒店名称（英文）"></el-input>
          </el-form-item>
          
          <el-form-item label="酒店地址">
            <el-input v-model="formData.address" placeholder="请输入酒店地址"></el-input>
          </el-form-item>
          
          <el-form-item label="酒店星级">
            <el-rate v-model="formData.starLevel" :max="5" show-score></el-rate>
          </el-form-item>
          
          <el-form-item label="开业日期">
            <el-date-picker
              v-model="formData.openingDate"
              type="date"
              placeholder="选择开业日期"
              format="YYYY-MM-DD"
              value-format="YYYY-MM-DD"
              style="width: 100%"
            ></el-date-picker>
          </el-form-item>
          
          <el-form-item label="酒店图片">
            <el-input
              v-model="formData.images"
              type="textarea"
              placeholder="请输入酒店图片URL，多个URL用逗号分隔"
              :rows="3"
            ></el-input>
            <div class="form-tip">多个图片URL用逗号分隔</div>
          </el-form-item>
          
          <el-form-item label="附近景点">
            <el-input
              v-model="formData.attractions"
              type="textarea"
              placeholder="请输入附近景点，多个景点用逗号分隔"
              :rows="3"
            ></el-input>
          </el-form-item>
          
          <el-form-item label="交通信息">
            <el-input
              v-model="formData.transportation"
              type="textarea"
              placeholder="请输入交通信息，多条信息用逗号分隔"
              :rows="3"
            ></el-input>
          </el-form-item>
          
          <el-form-item label="购物中心">
            <el-input
              v-model="formData.shoppingMalls"
              type="textarea"
              placeholder="请输入购物中心，多个商场用逗号分隔"
              :rows="3"
            ></el-input>
          </el-form-item>
          
          <el-form-item>
            <el-button type="primary" :loading="submitting" @click="submitForm">
              <i class="fas fa-save"></i>
              保存
            </el-button>
            <el-button @click="goBack">
              <i class="fas fa-times"></i>
              取消
            </el-button>
          </el-form-item>
        </el-form>
      </div>
    </div>
  </div>
</template>

<style scoped>
.hotel-edit {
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

.form-container {
  background-color: white;
  border-radius: 12px;
  padding: 32px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
  max-width: 800px;
  margin: 0 auto;
}

.form-tip {
  font-size: 12px;
  color: #999;
  margin-top: 4px;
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

  .form-container {
    padding: 20px;
  }
}
</style>
