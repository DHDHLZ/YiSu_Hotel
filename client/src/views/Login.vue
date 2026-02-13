<script setup>
import { ref, reactive, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { useUserStore } from '../store/user';
import { ElMessage } from 'element-plus';
import { deviceDetector } from '../utils/deviceDetector';

const router = useRouter();
const userStore = useUserStore();

const formData = reactive({
  email: '',
  password: ''
});

const loading = ref(false);
const rememberMe = ref(false);

const rules = {
  email: [
    { required: true, message: '请输入邮箱', trigger: 'blur' },
    { type: 'email', message: '请输入有效的邮箱地址', trigger: 'blur' }
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 6, message: '密码长度至少6位', trigger: 'blur' }
  ]
};

const loginFormRef = ref(null);

const login = async () => {
  if (!loginFormRef.value) return;
  
  try {
    await loginFormRef.value.validate();
    loading.value = true;
    
    const result = await userStore.login(formData.email, formData.password);
    
    ElMessage.success('登录成功');
    
    console.log('Login result:', result);
    
    // 直接从 userStore 中获取用户信息，而不是依赖 result
    const user = userStore.user;
    console.log('User from store:', user);
    
    if (user && user.role) {
      const isMobile = deviceDetector.isMobile();
      console.log('Device type:', isMobile ? 'Mobile' : 'Desktop');
      
      // 访问控制逻辑
      if (isMobile && (user.role === 'merchant' || user.role === 'admin')) {
        ElMessage.error('商家和管理员账号只能在PC端登录');
        userStore.logout();
        return;
      } else if (!isMobile && user.role === 'customer') {
        ElMessage.error('客户账号只能在手机端登录');
        userStore.logout();
        return;
      }
      
      if (user.role === 'customer') {
        console.log('Redirecting to customer page');
        // 使用 setTimeout 确保 localStorage 已更新
        setTimeout(() => {
          router.push('/customer');
        }, 100);
      } else if (user.role === 'merchant') {
        console.log('Redirecting to merchant page');
        setTimeout(() => {
          router.push('/merchant');
        }, 100);
      } else if (user.role === 'admin') {
        console.log('Redirecting to admin page');
        setTimeout(() => {
          router.push('/admin');
        }, 100);
      } else {
        console.log('Unknown user role:', user.role);
        ElMessage.error('未知用户角色');
      }
    } else {
      console.log('No user role found in store:', user);
      ElMessage.error('登录成功但无法获取用户信息');
    }
  } catch (error) {
    console.error('Login error:', error);
    ElMessage.error(error.message || '登录失败，请重试');
  } finally {
    loading.value = false;
  }
};

const goToRegister = () => {
  router.push('/register');
};

// 页面加载时检测设备类型
onMounted(() => {
  const isMobile = deviceDetector.isMobile();
  console.log('Device detected:', isMobile ? 'Mobile' : 'Desktop');
});
</script>

<template>
  <div class="login-container">
    <div class="login-background"></div>
    <div class="login-form-wrapper">
      <div class="login-header">
        <h1>易宿酒店预订平台</h1>
        <p>欢迎登录</p>
      </div>
      
      <el-form
        ref="loginFormRef"
        :model="formData"
        :rules="rules"
        class="login-form"
      >
        <el-form-item prop="email">
          <el-input
            v-model="formData.email"
            placeholder="请输入邮箱"
            prefix-icon="Message"
            size="large"
          ></el-input>
        </el-form-item>
        
        <el-form-item prop="password">
          <el-input
            v-model="formData.password"
            type="password"
            placeholder="请输入密码"
            prefix-icon="Lock"
            show-password
            size="large"
          ></el-input>
        </el-form-item>
        
        <el-form-item class="login-actions">
          <el-checkbox v-model="rememberMe">记住密码</el-checkbox>
          <el-link type="primary" :underline="false">忘记密码？</el-link>
        </el-form-item>
        
        <el-form-item>
          <el-button
            type="primary"
            class="login-btn"
            :loading="loading"
            @click="login"
          >
            立即登录
          </el-button>
        </el-form-item>
        
        <el-form-item class="register-link">
          <span>还没有账号？</span>
          <el-button type="text" @click="goToRegister">立即注册</el-button>
        </el-form-item>
      </el-form>
    </div>
  </div>
</template>

<style scoped>
.login-container {
  width: 100vw;
  height: 100vh;
  display: flex;
  justify-content: center;
  align-items: center;
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  overflow: hidden;
  background: #f0f2f5;
  margin: 0;
  padding: 0;
}

.login-background {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  z-index: 0;
}

.login-background::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: url('https://images.unsplash.com/photo-1566073771259-6a8506099945?w=1920&q=80') no-repeat center center;
  background-size: cover;
  opacity: 0.15;
}

.login-form-wrapper {
  width: 100%;
  max-width: 440px;
  padding: 50px 40px;
  background-color: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(20px) saturate(1.2);
  border: 1px solid rgba(255, 255, 255, 0.3);
  border-radius: 20px;
  position: relative;
  z-index: 2;
  text-align: center;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1),
              0 2px 8px rgba(0, 0, 0, 0.05),
              inset 0 1px 0 rgba(255, 255, 255, 0.2);
  animation: fadeInUp 0.4s ease-out;
}

@keyframes fadeInUp {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.login-header {
  margin-bottom: 40px;
}

.login-header h1 {
  font-size: 32px;
  font-weight: 700;
  color: #0a0a0a;
  margin: 0 0 12px 0;
  letter-spacing: 0.5px;
}

.login-header p {
  font-size: 15px;
  color: #666;
  margin: 0;
}

.login-form {
  margin-top: 20px;
}

.login-form :deep(.el-form-item) {
  margin-bottom: 24px;
}

.login-form :deep(.el-input__wrapper) {
  padding: 12px 16px;
  border-radius: 12px;
  box-shadow: 0 0 0 1px #d9d9d9 inset;
  transition: all 0.3s ease;
}

.login-form :deep(.el-input__wrapper:hover) {
  box-shadow: 0 0 0 1px #1890ff inset;
}

.login-form :deep(.el-input__wrapper.is-focus) {
  box-shadow: 0 0 0 2px #1890ff inset;
}

.login-form :deep(.el-input__inner) {
  font-size: 15px;
  color: #333;
}

.login-form :deep(.el-input__inner::placeholder) {
  color: #999;
}

.login-actions {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 30px;
  font-size: 15px;
}

.login-actions :deep(.el-checkbox__label) {
  font-size: 15px;
  color: #666;
}

.login-actions :deep(.el-link) {
  font-size: 15px;
  font-weight: 500;
}

.login-btn {
  width: 100%;
  height: 52px;
  background: linear-gradient(135deg, #1890ff 0%, #096dd9 100%) !important;
  border: none !important;
  border-radius: 12px !important;
  font-size: 17px !important;
  font-weight: 600 !important;
  color: #fff !important;
  box-shadow: 0 4px 12px rgba(24, 144, 255, 0.3);
  transition: all 0.3s ease;
}

.login-btn:hover {
  background: linear-gradient(135deg, #096dd9 0%, #0050b3 100%) !important;
  transform: translateY(-2px);
  box-shadow: 0 6px 16px rgba(24, 144, 255, 0.4);
}

.login-btn:active {
  transform: translateY(0);
  box-shadow: 0 2px 8px rgba(24, 144, 255, 0.3);
}

.register-link {
  text-align: center;
  margin-top: 24px;
  font-size: 15px;
  color: #666;
}

.register-link span {
  margin-right: 8px;
}

.register-link :deep(.el-button) {
  font-size: 15px;
  font-weight: 500;
  color: #1890ff;
}

.register-link :deep(.el-button:hover) {
  color: #096dd9;
}

/* 桌面端样式 */
@media (min-width: 769px) {
  .login-form-wrapper {
    max-width: 480px;
    padding: 60px 50px;
  }
  
  .login-header h1 {
    font-size: 36px;
  }
  
  .login-header p {
    font-size: 16px;
  }
  
  .login-form :deep(.el-input__wrapper) {
    padding: 14px 18px;
  }
  
  .login-form :deep(.el-input__inner) {
    font-size: 16px;
  }
  
  .login-actions {
    font-size: 16px;
  }
  
  .login-actions :deep(.el-checkbox__label) {
    font-size: 16px;
  }
  
  .login-actions :deep(.el-link) {
    font-size: 16px;
  }
  
  .login-btn {
    height: 56px;
    font-size: 18px !important;
  }
  
  .register-link {
    font-size: 16px;
  }
  
  .register-link :deep(.el-button) {
    font-size: 16px;
  }
}

/* 平板适配 */
@media (min-width: 769px) and (max-width: 1024px) {
  .login-form-wrapper {
    max-width: 420px;
    padding: 50px 40px;
  }
  
  .login-header h1 {
    font-size: 32px;
  }
}

/* 移动端适配 */
@media (max-width: 768px) {
  .login-form-wrapper {
    max-width: 90%;
    padding: 40px 30px;
    border-radius: 16px;
  }
  
  .login-header h1 {
    font-size: 26px;
  }
  
  .login-header p {
    font-size: 14px;
  }
  
  .login-form :deep(.el-input__wrapper) {
    padding: 10px 14px;
  }
  
  .login-form :deep(.el-input__inner) {
    font-size: 14px;
  }
  
  .login-actions {
    font-size: 14px;
    margin-bottom: 24px;
  }
  
  .login-actions :deep(.el-checkbox__label) {
    font-size: 14px;
  }
  
  .login-actions :deep(.el-link) {
    font-size: 14px;
  }
  
  .login-btn {
    height: 48px;
    font-size: 16px !important;
  }
  
  .register-link {
    font-size: 14px;
    margin-top: 20px;
  }
  
  .register-link :deep(.el-button) {
    font-size: 14px;
  }
}
</style>
