<script setup>
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { useUserStore } from '../../store/user';
import { ElMessage } from 'element-plus';

const router = useRouter();
const userStore = useUserStore();

const stats = ref({
  totalHotels: 0,
  pendingHotels: 0,
  approvedHotels: 0,
  rejectedHotels: 0
});

const loading = ref(false);

const loadStats = async () => {
  loading.value = true;
  try {
    const response = await fetch('http://localhost:3000/api/hotels/stats', {
      headers: {
        'Authorization': `Bearer ${userStore.token}`
      }
    });
    const data = await response.json();
    if (data.success) {
      stats.value = data.stats;
    }
  } catch (error) {
    ElMessage.error('加载统计数据失败');
  } finally {
    loading.value = false;
  }
};

const goToReview = () => {
  router.push('/admin/hotel/review');
};

const goToManage = () => {
  router.push('/admin/hotel/manage');
};

const logout = () => {
  userStore.logout();
  router.push('/');
};

onMounted(() => {
  loadStats();
});
</script>

<template>
  <div class="admin-home">
    <div class="header">
      <h1>管理员后台</h1>
      <div class="header-actions">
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

      <div v-else>
        <div class="stats-grid">
          <div class="stat-card">
            <div class="stat-icon total">
              <i class="fas fa-hotel"></i>
            </div>
            <div class="stat-info">
              <h3>{{ stats.totalHotels }}</h3>
              <p>总酒店数</p>
            </div>
          </div>

          <div class="stat-card">
            <div class="stat-icon pending">
              <i class="fas fa-clock"></i>
            </div>
            <div class="stat-info">
              <h3>{{ stats.pendingHotels }}</h3>
              <p>待审核</p>
            </div>
          </div>

          <div class="stat-card">
            <div class="stat-icon approved">
              <i class="fas fa-check-circle"></i>
            </div>
            <div class="stat-info">
              <h3>{{ stats.approvedHotels }}</h3>
              <p>已通过</p>
            </div>
          </div>

          <div class="stat-card">
            <div class="stat-icon rejected">
              <i class="fas fa-times-circle"></i>
            </div>
            <div class="stat-info">
              <h3>{{ stats.rejectedHotels }}</h3>
              <p>已拒绝</p>
            </div>
          </div>
        </div>

        <div class="actions-grid">
          <div class="action-card" @click="goToReview">
            <div class="action-icon">
              <i class="fas fa-clipboard-check"></i>
            </div>
            <h3>酒店审核</h3>
            <p>审核新提交的酒店信息</p>
          </div>

          <div class="action-card" @click="goToManage">
            <div class="action-icon">
              <i class="fas fa-cogs"></i>
            </div>
            <h3>酒店管理</h3>
            <p>管理所有酒店信息</p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.admin-home {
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

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 24px;
  margin-bottom: 40px;
}

.stat-card {
  background-color: white;
  border-radius: 12px;
  padding: 24px;
  display: flex;
  align-items: center;
  gap: 20px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
  transition: all 0.3s;
}

.stat-card:hover {
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
  transform: translateY(-4px);
}

.stat-icon {
  width: 60px;
  height: 60px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 28px;
}

.stat-icon.total {
  background-color: #e3f2fd;
  color: #1976d2;
}

.stat-icon.pending {
  background-color: #fff3e0;
  color: #f57c00;
}

.stat-icon.approved {
  background-color: #e8f5e9;
  color: #388e3c;
}

.stat-icon.rejected {
  background-color: #ffebee;
  color: #d32f2f;
}

.stat-info h3 {
  margin: 0 0 4px 0;
  font-size: 28px;
  color: #333;
}

.stat-info p {
  margin: 0;
  font-size: 14px;
  color: #999;
}

.actions-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 24px;
}

.action-card {
  background-color: white;
  border-radius: 12px;
  padding: 32px;
  text-align: center;
  cursor: pointer;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
  transition: all 0.3s;
}

.action-card:hover {
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
  transform: translateY(-4px);
}

.action-icon {
  width: 80px;
  height: 80px;
  border-radius: 50%;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 20px;
  font-size: 36px;
  color: white;
}

.action-card h3 {
  margin: 0 0 8px 0;
  font-size: 20px;
  color: #333;
}

.action-card p {
  margin: 0;
  font-size: 14px;
  color: #999;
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

  .stats-grid {
    grid-template-columns: 1fr;
  }

  .actions-grid {
    grid-template-columns: 1fr;
  }
}
</style>
