<script setup>
import { ref, reactive, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { useUserStore } from '../../store/user';
import { ElMessage } from 'element-plus';
import { deviceDetector } from '../../utils/deviceDetector';

const router = useRouter();
const userStore = useUserStore();

// 表单数据
const formData = reactive({
  email: '',
  password: ''
});

// 加载状态
const loading = ref(false);

// 表单验证规则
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

// 表单引用
const loginFormRef = ref(null);

// 登录
const login = async () => {
  // 表单验证
  if (!loginFormRef.value) return;
  
  try {
    // 设备检测
    const isMobile = deviceDetector.isMobile();
    if (isMobile) {
      ElMessage.error('管理员账号只能在PC端登录');
      return;
    }
    
    await loginFormRef.value.validate();
    loading.value = true;
    
    // 调用登录接口
    const result = await userStore.login(formData.email, formData.password);
    
    // 登录成功
    ElMessage.success('登录成功');
    router.push('/admin');
  } catch (error) {
    // 登录失败
    ElMessage.error(error.message || '登录失败，请重试');
  } finally {
    loading.value = false;
  }
};

// 跳转到注册页面
const goToRegister = () => {
  router.push('/admin/register');
};

// 页面加载时检测设备类型
onMounted(() => {
  const isMobile = deviceDetector.isMobile();
  console.log('Device detected:', isMobile ? 'Mobile' : 'Desktop');
  if (isMobile) {
    ElMessage.warning('管理员后台建议在PC端访问');
  }
});
</script>

<template>
  <div class="login-container">
    <div class="login-form-wrapper">
      <div class="login-header">
        <h1>易宿酒店管理系统</h1>
        <p>欢迎登录管理后台</p>
      </div>
      
      <el-form
        ref="loginFormRef"
        :model="formData"
        :rules="rules"
        label-width="80px"
        class="login-form"
      >
        <el-form-item label="邮箱" prop="email">
          <el-input
            v-model="formData.email"
            placeholder="请输入邮箱"
            prefix-icon="el-icon-message"
          ></el-input>
        </el-form-item>
        
        <el-form-item label="密码" prop="password">
          <el-input
            v-model="formData.password"
            type="password"
            placeholder="请输入密码"
            prefix-icon="el-icon-lock"
            show-password
          ></el-input>
        </el-form-item>
        
        <el-form-item>
          <el-button
            type="primary"
            class="login-btn"
            :loading="loading"
            @click="login"
          >
            登录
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
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 20px;
}

.login-form-wrapper {
  width: 100%;
  max-width: 450px;
  background: white;
  border-radius: 12px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1);
  padding: 40px;
}

.login-header {
  text-align: center;
  margin-bottom: 30px;
}

.login-header h1 {
  font-size: 24px;
  font-weight: 600;
  color: #333;
  margin: 0 0 10px 0;
}

.login-header p {
  font-size: 14px;
  color: #666;
  margin: 0;
}

.login-form {
  margin-top: 20px;
}

.login-btn {
  width: 100%;
  padding: 12px;
  font-size: 16px;
  font-weight: 600;
}

.register-link {
  text-align: center;
  margin-top: 20px;
  font-size: 14px;
  color: #666;
}

.register-link span {
  margin-right: 8px;
}

/* 响应式样式 */
@media (max-width: 768px) {
  .login-form-wrapper {
    padding: 30px 20px;
  }
  
  .login-header h1 {
    font-size: 20px;
  }
}
</style>