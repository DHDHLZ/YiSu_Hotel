<script setup>
import { ref, onMounted } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { useUserStore } from '../../store/user';
import { ElMessage } from 'element-plus';

const router = useRouter();
const route = useRoute();
const userStore = useUserStore();

const hotelId = route.params.id;
const discounts = ref([]);
const loading = ref(false);
const dialogVisible = ref(false);
const formData = ref({
  type: 'festival',
  discountRate: '',
  startTime: '',
  endTime: '',
  description: ''
});

const typeOptions = [
  { label: '节日折扣', value: 'festival' },
  { label: '套餐优惠', value: 'package' },
  { label: '会员折扣', value: 'member' }
];

const loadDiscounts = async () => {
  loading.value = true;
  try {
    const response = await fetch(`http://localhost:3000/api/hotels/discount/hotel/${hotelId}`, {
      headers: {
        'Authorization': `Bearer ${userStore.token}`
      }
    });
    const data = await response.json();
    if (data.success) {
      discounts.value = data.discounts;
    }
  } catch (error) {
    ElMessage.error('加载折扣列表失败');
  } finally {
    loading.value = false;
  }
};

const openDialog = () => {
  dialogVisible.value = true;
  formData.value = {
    type: 'festival',
    discountRate: '',
    startTime: '',
    endTime: '',
    description: ''
  };
};

const createDiscount = async () => {
  try {
    const response = await fetch('http://localhost:3000/api/hotels/discount/create', {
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
      ElMessage.success('添加折扣成功');
      dialogVisible.value = false;
      loadDiscounts();
    } else {
      ElMessage.error(data.message || '添加折扣失败');
    }
  } catch (error) {
    ElMessage.error('添加折扣失败');
  }
};

const deleteDiscount = async (discountId) => {
  try {
    await ElMessageBox.confirm(
      '确定要删除这个折扣吗？',
      '确认删除',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    );
    
    const response = await fetch(`http://localhost:3000/api/hotels/discount/delete/${discountId}`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${userStore.token}`
      }
    });
    const data = await response.json();
    if (data.success) {
      ElMessage.success('删除折扣成功');
      loadDiscounts();
    } else {
      ElMessage.error(data.message || '删除折扣失败');
    }
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('删除折扣失败');
    }
  }
};

const getTypeText = (type) => {
  const typeMap = {
    'festival': '节日折扣',
    'package': '套餐优惠',
    'member': '会员折扣'
  };
  return typeMap[type] || type;
};

const goBack = () => {
  router.push('/merchant');
};

onMounted(() => {
  loadDiscounts();
});
</script>

<template>
  <div class="discounts">
    <div class="header">
      <h1>折扣管理</h1>
      <div class="header-actions">
        <el-button type="primary" @click="openDialog">
          <i class="fas fa-plus"></i>
          添加折扣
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

      <div v-else-if="discounts.length === 0" class="empty-container">
        <el-empty description="暂无折扣，点击上方按钮添加折扣"></el-empty>
      </div>

      <div v-else class="discounts-grid">
        <div v-for="discount in discounts" :key="discount.id" class="discount-card">
          <div class="discount-header">
            <h3>{{ getTypeText(discount.type) }}</h3>
            <el-button type="danger" size="small" @click="deleteDiscount(discount.id)">
              <i class="fas fa-trash"></i>
              删除
            </el-button>
          </div>
          
          <div class="discount-info">
            <div class="discount-rate">
              <span class="rate">{{ discount.discountRate * 10 }}</span>
              <span class="unit">折</span>
            </div>
            <div class="time-range">
              <i class="fas fa-calendar-alt"></i>
              <span>{{ discount.startTime }} - {{ discount.endTime }}</span>
            </div>
            <p v-if="discount.description" class="description">
              {{ discount.description }}
            </p>
          </div>
        </div>
      </div>
    </div>

    <el-dialog v-model="dialogVisible" title="添加折扣" width="500px">
      <el-form :model="formData" label-width="100px">
        <el-form-item label="折扣类型">
          <el-select v-model="formData.type" placeholder="请选择折扣类型">
            <el-option
              v-for="option in typeOptions"
              :key="option.value"
              :label="option.label"
              :value="option.value"
            ></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="折扣率">
          <el-input v-model="formData.discountRate" type="number" step="0.01" min="0.1" max="0.99" placeholder="请输入折扣率（0.1-0.99）"></el-input>
          <div class="form-tip">例如：0.8 表示 8 折</div>
        </el-form-item>
        <el-form-item label="开始时间">
          <el-date-picker
            v-model="formData.startTime"
            type="date"
            placeholder="选择开始时间"
            format="YYYY-MM-DD"
            value-format="YYYY-MM-DD"
            style="width: 100%"
          ></el-date-picker>
        </el-form-item>
        <el-form-item label="结束时间">
          <el-date-picker
            v-model="formData.endTime"
            type="date"
            placeholder="选择结束时间"
            format="YYYY-MM-DD"
            value-format="YYYY-MM-DD"
            style="width: 100%"
          ></el-date-picker>
        </el-form-item>
        <el-form-item label="描述">
          <el-input v-model="formData.description" type="textarea" placeholder="请输入折扣描述"></el-input>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="createDiscount">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.discounts {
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

.discounts-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
  gap: 24px;
}

.discount-card {
  background-color: white;
  border-radius: 12px;
  padding: 20px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
  transition: all 0.3s;
}

.discount-card:hover {
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
  transform: translateY(-4px);
}

.discount-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
  padding-bottom: 12px;
  border-bottom: 1px solid #f0f0f0;
}

.discount-header h3 {
  margin: 0;
  font-size: 18px;
  color: #333;
}

.discount-info {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.discount-rate {
  display: flex;
  align-items: baseline;
  gap: 4px;
}

.rate {
  font-size: 36px;
  font-weight: 600;
  color: #f56c6c;
}

.unit {
  font-size: 16px;
  color: #666;
}

.time-range {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  color: #666;
}

.time-range i {
  color: #999;
}

.description {
  margin: 0;
  font-size: 14px;
  color: #666;
  line-height: 1.6;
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

  .discounts-grid {
    grid-template-columns: 1fr;
  }
}
</style>
