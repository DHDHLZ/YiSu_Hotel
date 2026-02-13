<script setup>
import { ref, reactive } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { useHotelStore } from '../../store/hotel';
import { useUserStore } from '../../store/user';
import { ElMessage } from 'element-plus';

const router = useRouter();
const route = useRoute();
const hotelStore = useHotelStore();
const userStore = useUserStore();

// 酒店ID（编辑模式下使用）
const hotelId = route.params.id;

// 是否为编辑模式
const isEditMode = !!hotelId;

// 表单数据
const formData = reactive({
  name: {
    zh: '',
    en: ''
  },
  city: '',
  address: '',
  starLevel: 3,
  openingDate: '',
  images: [],
  amenities: [],
  attractions: [],
  transportation: [],
  shoppingMalls: []
});

// 新景点
const newAttraction = ref('');
// 新交通信息
const newTransportation = ref('');
// 新商场
const newShoppingMall = ref('');

// 加载状态
const loading = ref(false);

// 表单验证规则
const rules = {
  'name.zh': [
    { required: true, message: '请输入酒店名称', trigger: 'blur' }
  ],
  'name.en': [
    { required: true, message: '请输入酒店英文名称', trigger: 'blur' }
  ],
  city: [
    { required: true, message: '请选择城市', trigger: 'change' }
  ],
  address: [
    { required: true, message: '请输入酒店地址', trigger: 'blur' }
  ],
  starLevel: [
    { required: true, message: '请选择酒店星级', trigger: 'change' }
  ],
  openingDate: [
    { required: true, message: '请选择酒店开业时间', trigger: 'blur' }
  ]
};

// 表单引用
const hotelFormRef = ref(null);

// 设施选项
const facilityOptions = [
  { label: '免费停车', value: 'free_parking' },
  { label: '免费WiFi', value: 'wifi' },
  { label: '早餐', value: 'breakfast' },
  { label: '健身房', value: 'gym' },
  { label: '游泳池', value: 'pool' },
  { label: 'SPA', value: 'spa' },
  { label: '餐厅', value: 'restaurant' },
  { label: '酒吧', value: 'bar' },
  { label: '会议室', value: 'meeting_room' },
  { label: '商务中心', value: 'business_center' },
  { label: '洗衣服务', value: 'laundry' },
  { label: '24小时前台', value: '24h_front_desk' }
];

// 上传图片
const uploadImage = (file) => {
  // 模拟上传操作
  setTimeout(() => {
    // 生成模拟图片URL
    const imageUrl = `https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=hotel%20room%20interior&image_size=square&seed=${Math.random()}`;
    formData.images.push(imageUrl);
    ElMessage.success('图片上传成功');
  }, 1000);
};

// 删除图片
const deleteImage = (index) => {
  formData.images.splice(index, 1);
};

// 提交表单
const submitForm = async () => {
  if (!hotelFormRef.value) return;
  
  try {
    await hotelFormRef.value.validate();
    loading.value = true;
    
    // 获取token
    const token = userStore.token;
    console.log('=== 提交表单 ===');
    console.log('Token:', token);
    console.log('User Store:', userStore);
    console.log('Local Storage Token:', localStorage.getItem('token'));
    console.log('Local Storage User:', localStorage.getItem('user'));
    
    if (!token) {
      ElMessage.error('请先登录');
      router.push('/');
      return;
    }
    
    // 准备提交数据
    const hotelData = {
      ...formData,
      // 转换数据格式
      amenities: formData.amenities
    };
    
    console.log('提交的酒店数据:', hotelData);
    
    // 调用API
    if (isEditMode) {
      await hotelStore.updateHotel(hotelId, hotelData, token);
      ElMessage.success('更新成功');
    } else {
      await hotelStore.createHotel(hotelData, token);
      ElMessage.success('创建成功');
    }
    
    // 跳转到商家管理首页
    router.push('/merchant');
    
  } catch (error) {
    console.error('提交失败:', error);
    ElMessage.error(error.message || '提交失败，请重试');
  } finally {
    loading.value = false;
  }
};

// 取消操作
const cancel = () => {
  router.push('/merchant');
};

// 加载酒店信息（编辑模式下）
const loadHotelInfo = async () => {
  if (!isEditMode) return;
  
  loading.value = true;
  try {
    // 调用API获取酒店详情
    const result = await hotelStore.getHotelDetail(hotelId);
    
    // 设置表单数据
    formData.name = result.hotel.name || { zh: '', en: '' };
    formData.address = result.hotel.address || '';
    formData.starLevel = result.hotel.starLevel || 3;
    formData.openingDate = result.hotel.openingDate ? new Date(result.hotel.openingDate).toISOString().split('T')[0] : '';
    formData.images = result.hotel.images || [];
    formData.amenities = result.hotel.amenities || [];
    formData.attractions = result.hotel.attractions || [];
    formData.transportation = result.hotel.transportation || [];
    formData.shoppingMalls = result.hotel.shoppingMalls || [];
    
  } catch (error) {
    ElMessage.error(error.message || '加载失败，请重试');
  } finally {
    loading.value = false;
  }
};

// 初始化
loadHotelInfo();
</script>

<template>
  <div class="hotel-create-container">
    <!-- 顶部导航栏 -->
    <header class="admin-header">
      <div class="header-left">
        <h1>易宿酒店管理系统</h1>
      </div>
      <div class="header-right">
        <el-button type="text" @click="router.push('/admin')">返回首页</el-button>
      </div>
    </header>
    
    <!-- 主内容区 -->
    <main class="admin-content">
      <div class="content-header">
        <h2>{{ isEditMode ? '编辑酒店' : '添加酒店' }}</h2>
      </div>
      
      <div class="hotel-form-wrapper">
        <el-form
          ref="hotelFormRef"
          :model="formData"
          :rules="rules"
          label-width="120px"
          class="hotel-form"
        >
          <!-- 基本信息 -->
          <el-card class="form-section">
            <template #header>
              <div class="card-header">
                <span>基本信息</span>
              </div>
            </template>
            
            <el-form-item label="酒店名称" prop="name.zh">
              <el-input
                v-model="formData.name.zh"
                placeholder="请输入酒店名称"
              ></el-input>
            </el-form-item>
            
            <el-form-item label="英文名称" prop="name.en">
              <el-input
                v-model="formData.name.en"
                placeholder="请输入酒店英文名称"
              ></el-input>
            </el-form-item>
            
            <el-form-item label="所在城市" prop="city">
              <el-select
                v-model="formData.city"
                placeholder="请选择城市"
                filterable
              >
                <el-option label="北京市" value="北京市"></el-option>
                <el-option label="上海市" value="上海市"></el-option>
                <el-option label="广州市" value="广州市"></el-option>
                <el-option label="深圳市" value="深圳市"></el-option>
                <el-option label="杭州市" value="杭州市"></el-option>
                <el-option label="成都市" value="成都市"></el-option>
                <el-option label="重庆市" value="重庆市"></el-option>
                <el-option label="武汉市" value="武汉市"></el-option>
                <el-option label="南京市" value="南京市"></el-option>
                <el-option label="苏州市" value="苏州市"></el-option>
                <el-option label="西安市" value="西安市"></el-option>
                <el-option label="天津市" value="天津市"></el-option>
                <el-option label="郑州市" value="郑州市"></el-option>
                <el-option label="长沙市" value="长沙市"></el-option>
                <el-option label="青岛市" value="青岛市"></el-option>
                <el-option label="大连市" value="大连市"></el-option>
                <el-option label="厦门市" value="厦门市"></el-option>
                <el-option label="宁波市" value="宁波市"></el-option>
                <el-option label="无锡市" value="无锡市"></el-option>
                <el-option label="沈阳市" value="沈阳市"></el-option>
                <el-option label="长春市" value="长春市"></el-option>
                <el-option label="哈尔滨市" value="哈尔滨市"></el-option>
                <el-option label="济南市" value="济南市"></el-option>
                <el-option label="福州市" value="福州市"></el-option>
                <el-option label="合肥市" value="合肥市"></el-option>
                <el-option label="南昌市" value="南昌市"></el-option>
                <el-option label="石家庄市" value="石家庄市"></el-option>
                <el-option label="太原市" value="太原市"></el-option>
                <el-option label="呼和浩特市" value="呼和浩特市"></el-option>
                <el-option label="南宁市" value="南宁市"></el-option>
                <el-option label="海口市" value="海口市"></el-option>
                <el-option label="三亚市" value="三亚市"></el-option>
                <el-option label="贵阳市" value="贵阳市"></el-option>
                <el-option label="昆明市" value="昆明市"></el-option>
                <el-option label="拉萨市" value="拉萨市"></el-option>
                <el-option label="兰州市" value="兰州市"></el-option>
                <el-option label="西宁市" value="西宁市"></el-option>
                <el-option label="银川市" value="银川市"></el-option>
                <el-option label="乌鲁木齐市" value="乌鲁木齐市"></el-option>
                <el-option label="香港" value="香港"></el-option>
                <el-option label="澳门" value="澳门"></el-option>
              </el-select>
            </el-form-item>
            
            <el-form-item label="酒店地址" prop="address">
              <el-input
                v-model="formData.address"
                placeholder="请输入酒店地址"
              ></el-input>
            </el-form-item>
            
            <el-form-item label="酒店星级" prop="starLevel">
              <el-select
                v-model="formData.starLevel"
                placeholder="请选择酒店星级"
              >
                <el-option label="1星" value="1"></el-option>
                <el-option label="2星" value="2"></el-option>
                <el-option label="3星" value="3"></el-option>
                <el-option label="4星" value="4"></el-option>
                <el-option label="5星" value="5"></el-option>
              </el-select>
            </el-form-item>
            
            <el-form-item label="开业时间" prop="openingDate">
              <el-date-picker
                v-model="formData.openingDate"
                type="date"
                placeholder="请选择酒店开业时间"
                format="YYYY-MM-DD"
                value-format="YYYY-MM-DD"
              ></el-date-picker>
            </el-form-item>
          </el-card>
          
          <!-- 图片上传 -->
          <el-card class="form-section">
            <template #header>
              <div class="card-header">
                <span>酒店图片</span>
              </div>
            </template>
            
            <el-form-item>
              <el-upload
                class="image-uploader"
                action="#"
                :auto-upload="false"
                :on-change="(file) => uploadImage(file)"
                :limit="10"
                list-type="picture-card"
              >
                <i class="el-icon-plus"></i>
                <div class="el-upload__text">上传图片</div>
              </el-upload>
              
              <div class="image-list">
                <div 
                  v-for="(image, index) in formData.images" 
                  :key="index"
                  class="image-item"
                >
                  <img :src="image" alt="酒店图片">
                  <el-button
                    type="text"
                    class="image-delete"
                    @click="deleteImage(index)"
                  >
                    <i class="el-icon-delete"></i>
                  </el-button>
                </div>
              </div>
            </el-form-item>
          </el-card>
          
          <!-- 设施和附近景点 -->
          <el-card class="form-section">
            <template #header>
              <div class="card-header">
                <span>设施和附近景点</span>
              </div>
            </template>
            
            <el-form-item label="酒店设施">
              <el-checkbox-group v-model="formData.amenities">
                <el-checkbox 
                  v-for="option in facilityOptions" 
                  :key="option.value"
                  :label="option.value"
                  class="facility-checkbox"
                >
                  {{ option.label }}
                </el-checkbox>
              </el-checkbox-group>
            </el-form-item>
            
            <el-form-item label="附近景点">
              <el-tag
                v-for="(attraction, index) in formData.attractions" 
                :key="index"
                closable
                @close="formData.attractions.splice(index, 1)"
                class="attraction-tag"
              >
                {{ attraction }}
              </el-tag>
              <el-input
                v-model="newAttraction"
                placeholder="输入附近景点并按回车添加"
                @keyup.enter="formData.attractions.push(newAttraction); newAttraction = ''"
                style="width: 300px; margin-left: 10px"
              ></el-input>
            </el-form-item>
            
            <el-form-item label="交通信息">
              <el-tag
                v-for="(item, index) in formData.transportation" 
                :key="index"
                closable
                @close="formData.transportation.splice(index, 1)"
                class="attraction-tag"
              >
                {{ item }}
              </el-tag>
              <el-input
                v-model="newTransportation"
                placeholder="输入交通信息并按回车添加"
                @keyup.enter="formData.transportation.push(newTransportation); newTransportation = ''"
                style="width: 300px; margin-left: 10px"
              ></el-input>
            </el-form-item>
            
            <el-form-item label="附近商场">
              <el-tag
                v-for="(item, index) in formData.shoppingMalls" 
                :key="index"
                closable
                @close="formData.shoppingMalls.splice(index, 1)"
                class="attraction-tag"
              >
                {{ item }}
              </el-tag>
              <el-input
                v-model="newShoppingMall"
                placeholder="输入附近商场并按回车添加"
                @keyup.enter="formData.shoppingMalls.push(newShoppingMall); newShoppingMall = ''"
                style="width: 300px; margin-left: 10px"
              ></el-input>
            </el-form-item>
          </el-card>
          
          <!-- 操作按钮 -->
          <div class="form-actions">
            <el-button @click="cancel">取消</el-button>
            <el-button
              type="primary"
              :loading="loading"
              @click="submitForm"
            >
              {{ isEditMode ? '更新' : '提交' }}
            </el-button>
          </div>
        </el-form>
      </div>
    </main>
  </div>
</template>

<style scoped>
.hotel-create-container {
  height: 100vh;
  display: flex;
  flex-direction: column;
  background-color: #f5f5f5;
  overflow-x: hidden;
}

/* 顶部导航栏样式 */
.admin-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 24px;
  height: 64px;
  background-color: white;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  position: sticky;
  top: 0;
  z-index: 100;
}

.admin-header h1 {
  font-size: 20px;
  font-weight: 600;
  color: #333;
  margin: 0;
}

/* 主内容区样式 */
.admin-content {
  flex: 1;
  padding: 24px;
  overflow-y: auto;
  scroll-behavior: smooth;
}

.content-header {
  margin-bottom: 24px;
}

.content-header h2 {
  font-size: 18px;
  font-weight: 600;
  color: #333;
  margin: 0;
}

/* 表单包装器样式 */
.hotel-form-wrapper {
  background-color: white;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  padding: 24px;
  overflow: visible;
}

/* 表单部分样式 */
.form-section {
  margin-bottom: 24px;
  overflow: visible;
}

.card-header {
  font-size: 16px;
  font-weight: 600;
  color: #333;
}

/* 图片上传样式 */
.image-uploader {
  margin-bottom: 20px;
}

.image-list {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
}

.image-item {
  position: relative;
  width: 120px;
  height: 120px;
  border-radius: 8px;
  overflow: hidden;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.image-item img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.image-delete {
  position: absolute;
  top: 0;
  right: 0;
  background-color: rgba(0, 0, 0, 0.5);
  color: white;
  width: 30px;
  height: 30px;
  padding: 0;
  text-align: center;
  line-height: 30px;
}

.image-delete:hover {
  background-color: rgba(0, 0, 0, 0.7);
}

/* 设施复选框样式 */
.facility-checkbox {
  width: 120px;
  margin-right: 20px;
  margin-bottom: 10px;
}

/* 附近景点标签样式 */
.attraction-tag {
  margin-right: 10px;
  margin-bottom: 10px;
}

/* 操作按钮样式 */
.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 16px;
  margin-top: 32px;
  padding-top: 24px;
  border-top: 1px solid #f0f0f0;
}

/* 响应式样式 */
@media (max-width: 1200px) {
  .admin-content {
    padding: 16px;
  }
  
  .hotel-form-wrapper {
    padding: 16px;
  }
  
  .el-form {
    label-width: 100px !important;
  }
}

@media (max-width: 768px) {
  .admin-header {
    padding: 0 16px;
  }
  
  .admin-header h1 {
    font-size: 18px;
  }
  
  .content-header h2 {
    font-size: 16px;
  }
  
  .el-form {
    label-width: 80px !important;
  }
  
  .facility-checkbox {
    width: 100px;
    margin-right: 10px;
  }
}
</style>