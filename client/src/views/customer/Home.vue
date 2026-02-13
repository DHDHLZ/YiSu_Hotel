<script setup>
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { useHotelStore } from '../../store/hotel';
import { showToast } from 'vant';

const router = useRouter();
const hotelStore = useHotelStore();

// 快捷标签
const quickTags = [
  { id: 1, name: '亲子酒店', icon: 'fa-child' },
  { id: 2, name: '豪华酒店', icon: 'fa-crown' },
  { id: 3, name: '免费停车', icon: 'fa-parking' },
  { id: 4, name: '靠近地铁', icon: 'fa-subway' },
  { id: 5, name: '可携宠物', icon: 'fa-dog' },
  { id: 6, name: '温泉酒店', icon: 'fa-hot-tub' },
  { id: 7, name: '海景房', icon: 'fa-water' },
  { id: 8, name: '会议室', icon: 'fa-chalkboard' }
];

// 热门城市列表
const hotCities = [
  { id: 1, name: '北京市' },
  { id: 2, name: '上海市' },
  { id: 3, name: '广州市' },
  { id: 4, name: '深圳市' },
  { id: 5, name: '杭州市' },
  { id: 6, name: '成都市' },
  { id: 7, name: '重庆市' },
  { id: 8, name: '武汉市' }
];

// 省份城市数据
const provinces = ref([
  {
    id: 1,
    name: '北京市',
    cities: [
      { id: 101, name: '北京市' }
    ],
    expanded: false
  },
  {
    id: 2,
    name: '上海市',
    cities: [
      { id: 201, name: '上海市' }
    ],
    expanded: false
  },
  {
    id: 3,
    name: '天津市',
    cities: [
      { id: 301, name: '天津市' }
    ],
    expanded: false
  },
  {
    id: 4,
    name: '重庆市',
    cities: [
      { id: 401, name: '重庆市' }
    ],
    expanded: false
  },
  {
    id: 5,
    name: '河北省',
    cities: [
      { id: 501, name: '石家庄市' },
      { id: 502, name: '唐山市' },
      { id: 503, name: '秦皇岛市' },
      { id: 504, name: '邯郸市' },
      { id: 505, name: '邢台市' }
    ],
    expanded: false
  },
  {
    id: 6,
    name: '山西省',
    cities: [
      { id: 601, name: '太原市' },
      { id: 602, name: '大同市' },
      { id: 603, name: '阳泉市' },
      { id: 604, name: '长治市' },
      { id: 605, name: '晋城市' }
    ],
    expanded: false
  },
  {
    id: 7,
    name: '辽宁省',
    cities: [
      { id: 701, name: '沈阳市' },
      { id: 702, name: '大连市' },
      { id: 703, name: '鞍山市' },
      { id: 704, name: '抚顺市' },
      { id: 705, name: '本溪市' }
    ],
    expanded: false
  },
  {
    id: 8,
    name: '吉林省',
    cities: [
      { id: 801, name: '长春市' },
      { id: 802, name: '吉林市' },
      { id: 803, name: '四平市' },
      { id: 804, name: '辽源市' },
      { id: 805, name: '通化市' }
    ],
    expanded: false
  },
  {
    id: 9,
    name: '黑龙江省',
    cities: [
      { id: 901, name: '哈尔滨市' },
      { id: 902, name: '齐齐哈尔市' },
      { id: 903, name: '鸡西市' },
      { id: 904, name: '鹤岗市' },
      { id: 905, name: '双鸭山市' }
    ],
    expanded: false
  },
  {
    id: 10,
    name: '江苏省',
    cities: [
      { id: 1001, name: '南京市' },
      { id: 1002, name: '苏州市' },
      { id: 1003, name: '无锡市' },
      { id: 1004, name: '常州市' },
      { id: 1005, name: '南通市' }
    ],
    expanded: false
  },
  {
    id: 11,
    name: '浙江省',
    cities: [
      { id: 1101, name: '杭州市' },
      { id: 1102, name: '宁波市' },
      { id: 1103, name: '温州市' },
      { id: 1104, name: '嘉兴市' },
      { id: 1105, name: '湖州市' }
    ],
    expanded: false
  },
  {
    id: 12,
    name: '安徽省',
    cities: [
      { id: 1201, name: '合肥市' },
      { id: 1202, name: '芜湖市' },
      { id: 1203, name: '蚌埠市' },
      { id: 1204, name: '淮南市' },
      { id: 1205, name: '马鞍山市' }
    ],
    expanded: false
  },
  {
    id: 13,
    name: '福建省',
    cities: [
      { id: 1301, name: '福州市' },
      { id: 1302, name: '厦门市' },
      { id: 1303, name: '莆田市' },
      { id: 1304, name: '三明市' },
      { id: 1305, name: '泉州市' }
    ],
    expanded: false
  },
  {
    id: 14,
    name: '江西省',
    cities: [
      { id: 1401, name: '南昌市' },
      { id: 1402, name: '九江市' },
      { id: 1403, name: '萍乡市' },
      { id: 1404, name: '新余市' },
      { id: 1405, name: '鹰潭市' }
    ],
    expanded: false
  },
  {
    id: 15,
    name: '山东省',
    cities: [
      { id: 1501, name: '济南市' },
      { id: 1502, name: '青岛市' },
      { id: 1503, name: '烟台市' },
      { id: 1504, name: '潍坊市' },
      { id: 1505, name: '临沂市' }
    ],
    expanded: false
  },
  {
    id: 16,
    name: '河南省',
    cities: [
      { id: 1601, name: '郑州市' },
      { id: 1602, name: '洛阳市' },
      { id: 1603, name: '开封市' },
      { id: 1604, name: '安阳市' },
      { id: 1605, name: '新乡市' }
    ],
    expanded: false
  },
  {
    id: 17,
    name: '湖北省',
    cities: [
      { id: 1701, name: '武汉市' },
      { id: 1702, name: '宜昌市' },
      { id: 1703, name: '襄阳市' },
      { id: 1704, name: '荆州市' },
      { id: 1705, name: '黄石市' }
    ],
    expanded: false
  },
  {
    id: 18,
    name: '湖南省',
    cities: [
      { id: 1801, name: '长沙市' },
      { id: 1802, name: '株洲市' },
      { id: 1803, name: '湘潭市' },
      { id: 1804, name: '衡阳市' },
      { id: 1805, name: '邵阳市' }
    ],
    expanded: false
  },
  {
    id: 19,
    name: '广东省',
    cities: [
      { id: 1901, name: '广州市' },
      { id: 1902, name: '深圳市' },
      { id: 1903, name: '东莞市' },
      { id: 1904, name: '佛山市' },
      { id: 1905, name: '珠海市' }
    ],
    expanded: false
  },
  {
    id: 20,
    name: '海南省',
    cities: [
      { id: 2001, name: '海口市' },
      { id: 2002, name: '三亚市' },
      { id: 2003, name: '三沙市' },
      { id: 2004, name: '儋州市' }
    ],
    expanded: false
  },
  {
    id: 21,
    name: '四川省',
    cities: [
      { id: 2101, name: '成都市' },
      { id: 2102, name: '绵阳市' },
      { id: 2103, name: '德阳市' },
      { id: 2104, name: '自贡市' },
      { id: 2105, name: '泸州市' }
    ],
    expanded: false
  },
  {
    id: 22,
    name: '贵州省',
    cities: [
      { id: 2201, name: '贵阳市' },
      { id: 2202, name: '六盘水市' },
      { id: 2203, name: '遵义市' },
      { id: 2204, name: '安顺市' },
      { id: 2205, name: '毕节市' }
    ],
    expanded: false
  },
  {
    id: 23,
    name: '云南省',
    cities: [
      { id: 2301, name: '昆明市' },
      { id: 2302, name: '曲靖市' },
      { id: 2303, name: '玉溪市' },
      { id: 2304, name: '保山市' },
      { id: 2305, name: '昭通市' }
    ],
    expanded: false
  },
  {
    id: 24,
    name: '陕西省',
    cities: [
      { id: 2401, name: '西安市' },
      { id: 2402, name: '铜川市' },
      { id: 2403, name: '宝鸡市' },
      { id: 2404, name: '咸阳市' },
      { id: 2405, name: '渭南市' }
    ],
    expanded: false
  },
  {
    id: 25,
    name: '甘肃省',
    cities: [
      { id: 2501, name: '兰州市' },
      { id: 2502, name: '嘉峪关市' },
      { id: 2503, name: '金昌市' },
      { id: 2504, name: '白银市' },
      { id: 2505, name: '天水市' }
    ],
    expanded: false
  },
  {
    id: 26,
    name: '青海省',
    cities: [
      { id: 2601, name: '西宁市' },
      { id: 2602, name: '海东市' }
    ],
    expanded: false
  },
  {
    id: 27,
    name: '台湾省',
    cities: [
      { id: 2701, name: '台北市' },
      { id: 2702, name: '高雄市' },
      { id: 2703, name: '台中市' },
      { id: 2704, name: '台南市' },
      { id: 2705, name: '新竹市' }
    ],
    expanded: false
  },
  {
    id: 28,
    name: '内蒙古自治区',
    cities: [
      { id: 2801, name: '呼和浩特市' },
      { id: 2802, name: '包头市' },
      { id: 2803, name: '乌海市' },
      { id: 2804, name: '赤峰市' },
      { id: 2805, name: '通辽市' }
    ],
    expanded: false
  },
  {
    id: 29,
    name: '广西壮族自治区',
    cities: [
      { id: 2901, name: '南宁市' },
      { id: 2902, name: '柳州市' },
      { id: 2903, name: '桂林市' },
      { id: 2904, name: '梧州市' },
      { id: 2905, name: '北海市' }
    ],
    expanded: false
  },
  {
    id: 30,
    name: '西藏自治区',
    cities: [
      { id: 3001, name: '拉萨市' },
      { id: 3002, name: '日喀则市' },
      { id: 3003, name: '昌都市' },
      { id: 3004, name: '林芝市' }
    ],
    expanded: false
  },
  {
    id: 31,
    name: '宁夏回族自治区',
    cities: [
      { id: 3101, name: '银川市' },
      { id: 3102, name: '石嘴山市' },
      { id: 3103, name: '吴忠市' },
      { id: 3104, name: '固原市' }
    ],
    expanded: false
  },
  {
    id: 32,
    name: '新疆维吾尔自治区',
    cities: [
      { id: 3201, name: '乌鲁木齐市' },
      { id: 3202, name: '克拉玛依市' },
      { id: 3203, name: '吐鲁番市' },
      { id: 3204, name: '哈密市' }
    ],
    expanded: false
  },
  {
    id: 33,
    name: '香港特别行政区',
    cities: [
      { id: 3301, name: '香港岛' },
      { id: 3302, name: '九龙' },
      { id: 3303, name: '新界' }
    ],
    expanded: false
  },
  {
    id: 34,
    name: '澳门特别行政区',
    cities: [
      { id: 3401, name: '澳门半岛' },
      { id: 3402, name: '氹仔岛' },
      { id: 3403, name: '路环岛' }
    ],
    expanded: false
  }
]);

// 展开/折叠省份
const toggleProvince = (province) => {
  province.expanded = !province.expanded;
};

// 表单数据
const formData = ref({
  location: '北京市',
  keyword: '',
  checkIn: '',
  checkOut: ''
});

// 城市选择弹窗
const showCityPicker = ref(false);

// 日期选择器
const minDate = new Date();
const maxDate = new Date();
maxDate.setFullYear(maxDate.getFullYear() + 1);

// 定位功能
const getLocation = () => {
  showToast('正在定位...');
  // 模拟定位成功
  setTimeout(() => {
    formData.value.location = '北京市朝阳区';
    showToast('定位成功');
  }, 1000);
};

// 打开城市选择器
const openCityPicker = () => {
  showCityPicker.value = true;
};

// 选择城市
const selectCity = (city) => {
  formData.value.location = city.name;
  showCityPicker.value = false;
  showToast(`已选择城市: ${city.name}`);
};

// 处理入住日期变化
const handleCheckInChange = (value) => {
  // 如果离店日期早于入住日期，自动更新离店日期
  if (formData.value.checkOut && new Date(formData.value.checkOut) <= new Date(value)) {
    const tomorrow = new Date(value);
    tomorrow.setDate(tomorrow.getDate() + 1);
    formData.value.checkOut = formatDate(tomorrow);
    showToast('离店日期已自动调整为入住日期的后一天');
  }
};

// 处理离店日期变化
const handleCheckOutChange = (value) => {
  // 验证离店日期是否晚于入住日期
  if (formData.value.checkIn && value && new Date(value) <= new Date(formData.value.checkIn)) {
    const tomorrow = new Date(formData.value.checkIn);
    tomorrow.setDate(tomorrow.getDate() + 1);
    formData.value.checkOut = formatDate(tomorrow);
    showToast('离店日期必须晚于入住日期');
  }
};

// 格式化日期
const formatDate = (date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

// 搜索酒店
const searchHotels = () => {
  // 验证表单
  if (!formData.value.checkIn || !formData.value.checkOut) {
    showToast('请选择入住和离店日期');
    return;
  }
  
  // 验证离店日期是否晚于入住日期
  if (new Date(formData.value.checkOut) <= new Date(formData.value.checkIn)) {
    showToast('离店日期必须晚于入住日期');
    return;
  }
  
  // 提取城市名称（从location中提取，如"北京市朝阳区"提取"北京市"）
  let cityName = formData.value.location;
  if (cityName.includes('市')) {
    cityName = cityName.substring(0, cityName.indexOf('市') + 1);
  }
  
  // 更新搜索参数
  hotelStore.updateSearchParams({
    keyword: formData.value.keyword,
    city: cityName,
    location: formData.value.location,
    checkIn: formData.value.checkIn,
    checkOut: formData.value.checkOut
  });
  
  // 跳转到酒店列表页
  router.push('/customer/list');
};

// 点击快捷标签
const selectQuickTag = (tag) => {
  formData.value.keyword = tag.name;
};
</script>

<template>
  <div class="home-container">
    <!-- 核心查询区域 -->
    <div class="search-container">
      <!-- 当前地点 -->
      <div class="location-section" @click="openCityPicker">
        <i class="fas fa-map-marker-alt"></i>
        <span>{{ formData.location }}</span>
        <i class="fas fa-chevron-down"></i>
      </div>
      
      <!-- 城市选择弹窗 -->
      <div v-if="showCityPicker" class="city-picker-overlay" @click="showCityPicker = false">
        <div class="city-picker-content" @click.stop>
          <div class="city-picker-header">
            <h3>选择城市</h3>
            <button class="close-btn" @click="showCityPicker = false">
              <i class="fas fa-times"></i>
            </button>
          </div>
          <div class="city-picker-body">
            <!-- 热门城市 -->
            <div class="city-section">
              <h4>热门城市</h4>
              <div class="city-list">
                <div 
                  v-for="city in hotCities" 
                  :key="city.id"
                  class="city-item"
                  @click="selectCity(city)"
                >
                  {{ city.name }}
                </div>
              </div>
            </div>
            
            <!-- 按省份选择城市 -->
            <div class="city-section">
              <h4>按省份选择</h4>
              <div class="province-list">
                <div 
                  v-for="province in provinces" 
                  :key="province.id"
                  class="province-item"
                >
                  <div class="province-header" @click="toggleProvince(province)">
                    <span>{{ province.name }}</span>
                    <i :class="province.expanded ? 'fas fa-chevron-up' : 'fas fa-chevron-down'"></i>
                  </div>
                  <div v-if="province.expanded" class="city-list">
                    <div 
                      v-for="city in province.cities" 
                      :key="city.id"
                      class="city-item"
                      @click="selectCity(city)"
                    >
                      {{ city.name }}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <!-- 关键字搜索 -->
      <div class="search-input">
        <i class="fas fa-search"></i>
        <input 
          type="text" 
          v-model="formData.keyword" 
          placeholder="搜索酒店名称、地址"
        >
      </div>
      
      <!-- 日期选择 -->
      <div class="date-section">
        <div class="date-item">
          <span class="date-label">入住</span>
          <el-date-picker
            v-model="formData.checkIn"
            type="date"
            placeholder="选择日期"
            format="YYYY-MM-DD"
            value-format="YYYY-MM-DD"
            :min-date="minDate"
            @change="handleCheckInChange"
          ></el-date-picker>
        </div>
        <div class="date-divider"></div>
        <div class="date-item">
          <span class="date-label">离店</span>
          <el-date-picker
            v-model="formData.checkOut"
            type="date"
            placeholder="选择日期"
            format="YYYY-MM-DD"
            value-format="YYYY-MM-DD"
            :min-date="formData.checkIn ? new Date(new Date(formData.checkIn).getTime() + 24 * 60 * 60 * 1000) : minDate"
            @change="handleCheckOutChange"
          ></el-date-picker>
        </div>
      </div>
      
      <!-- 快捷标签 -->
      <div class="quick-tags">
        <div 
          v-for="tag in quickTags" 
          :key="tag.id"
          class="quick-tag"
          @click="selectQuickTag(tag)"
        >
          <i :class="`fas ${tag.icon}`"></i>
          <span>{{ tag.name }}</span>
        </div>
      </div>
      
      <!-- 查询按钮 -->
      <button class="search-btn" @click="searchHotels">
        搜索酒店
      </button>
    </div>
  </div>
</template>

<style scoped>
.home-container {
  min-height: 100vh;
  background: linear-gradient(135deg, #f0f2f5 0%, #e6f7ff 100%);
  width: 100%;
  overflow-x: hidden;
  padding-top: 60px;
}

/* 搜索容器样式 */
.search-container {
  background-color: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(20px);
  border-radius: 20px;
  margin: 0 auto 30px;
  padding: 32px 40px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
  position: relative;
  z-index: 10;
  max-width: 900px;
  width: calc(100% - 40px);
  border: 1px solid rgba(255, 255, 255, 0.3);
}

/* 地点选择样式 */
.location-section {
  display: flex;
  align-items: center;
  padding: 18px 24px;
  background: linear-gradient(135deg, #f5f5f5 0%, #e8e8e8 100%);
  border-radius: 14px;
  margin-bottom: 24px;
  cursor: pointer;
  transition: all 0.3s;
  border: 2px solid transparent;
}

.location-section:hover {
  background: linear-gradient(135deg, #e6f7ff 0%, #d4e8ff 100%);
  border-color: #1890ff;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(24, 144, 255, 0.15);
}

.location-section i {
  margin-right: 14px;
  color: #1890ff;
  font-size: 20px;
}

.location-section span {
  flex: 1;
  font-size: 17px;
  font-weight: 600;
  color: #333;
}

.location-section i:last-child {
  margin-left: 14px;
  color: #999;
  font-size: 16px;
  transition: all 0.3s;
}

.location-section:hover i:last-child {
  color: #1890ff;
}

/* 搜索输入样式 */
.search-input {
  display: flex;
  align-items: center;
  background: linear-gradient(135deg, #f5f5f5 0%, #e8e8e8 100%);
  border-radius: 14px;
  padding: 18px 24px;
  margin-bottom: 24px;
  transition: all 0.3s;
  width: 100%;
  border: 2px solid transparent;
}

.search-input:hover {
  background: linear-gradient(135deg, #e6f7ff 0%, #d4e8ff 100%);
  border-color: #1890ff;
}

.search-input:focus-within {
  background: white;
  border-color: #1890ff;
  box-shadow: 0 0 0 4px rgba(24, 144, 255, 0.1);
}

.search-input i {
  margin-right: 14px;
  color: #999;
  font-size: 20px;
  flex-shrink: 0;
}

.search-input input {
  flex: 1;
  border: none;
  background: transparent;
  outline: none;
  font-size: 17px;
  color: #333;
  width: 100%;
}

.search-input input::placeholder {
  color: #999;
}

/* 日期选择样式 */
.date-section {
  display: flex;
  border: 2px solid #f0f0f0;
  border-radius: 14px;
  overflow: hidden;
  margin-bottom: 28px;
  transition: all 0.3s;
  background: linear-gradient(135deg, #f5f5f5 0%, #e8e8e8 100%);
}

.date-section:hover {
  border-color: #1890ff;
  background: linear-gradient(135deg, #e6f7ff 0%, #d4e8ff 100%);
}

.date-item {
  flex: 1;
  padding: 18px 24px;
  display: flex;
  flex-direction: column;
}

.date-label {
  display: block;
  font-size: 13px;
  color: #999;
  margin-bottom: 8px;
  font-weight: 600;
}

.date-item :deep(.el-date-editor) {
  width: 100%;
}

.date-item :deep(.el-input__wrapper) {
  width: 100%;
  box-shadow: none;
  border: none;
  background: transparent;
  padding: 0;
}

.date-item :deep(.el-input__inner) {
  font-size: 16px;
  color: #333;
  padding: 8px 0;
  border: none;
  background: transparent;
  font-weight: 600;
}

.date-divider {
  width: 2px;
  background-color: rgba(0, 0, 0, 0.08);
  margin: 18px 0;
  flex-shrink: 0;
}

/* 快捷标签样式 */
.quick-tags {
  display: grid;
  grid-template-columns: repeat(6, 1fr);
  gap: 12px;
  margin-bottom: 28px;
}

.quick-tag {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 16px 12px;
  background: linear-gradient(135deg, #f5f5f5 0%, #e8e8e8 100%);
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.3s;
  border: 2px solid transparent;
}

.quick-tag:hover {
  background: linear-gradient(135deg, #e6f7ff 0%, #d4e8ff 100%);
  border-color: #1890ff;
  transform: translateY(-4px);
  box-shadow: 0 6px 16px rgba(24, 144, 255, 0.2);
}

.quick-tag i {
  font-size: 24px;
  margin-bottom: 8px;
  color: #666;
  transition: all 0.3s;
}

.quick-tag:hover i {
  color: #1890ff;
  transform: scale(1.1);
}

.quick-tag span {
  font-size: 13px;
  color: #666;
  font-weight: 500;
}

.quick-tag:hover span {
  color: #1890ff;
}

/* 搜索按钮样式 */
.search-btn {
  width: 100%;
  padding: 16px;
  background: linear-gradient(135deg, #1890ff 0%, #096dd9 100%);
  color: white;
  border: none;
  border-radius: 14px;
  font-size: 18px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s;
  box-shadow: 0 4px 12px rgba(24, 144, 255, 0.3);
}

.search-btn:hover {
  background: linear-gradient(135deg, #096dd9 0%, #0050b3 100%);
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(24, 144, 255, 0.4);
}

.search-btn:active {
  transform: translateY(0);
}

/* 城市选择弹窗样式 */
.city-picker-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000;
  animation: fadeIn 0.3s ease;
}

@keyframes fadeIn {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

.city-picker-content {
  width: 90%;
  max-width: 800px;
  max-height: 80vh;
  background-color: white;
  border-radius: 16px;
  overflow: hidden;
  animation: slideUp 0.3s ease;
}

@keyframes slideUp {
  from {
    transform: translateY(20px);
    opacity: 0;
  }
  to {
    transform: translateY(0);
    opacity: 1;
  }
}

.city-picker-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 24px 28px;
  border-bottom: 1px solid #f0f0f0;
  background-color: #fafafa;
}

.city-picker-header h3 {
  font-size: 20px;
  font-weight: 600;
  color: #333;
  margin: 0;
}

.close-btn {
  background: none;
  border: none;
  font-size: 20px;
  color: #999;
  cursor: pointer;
  padding: 8px;
  border-radius: 8px;
  transition: all 0.3s;
}

.close-btn:hover {
  background-color: #f0f0f0;
  color: #333;
}

.city-picker-body {
  padding: 24px 28px;
  overflow-y: auto;
  max-height: calc(80vh - 80px);
}

.city-section {
  margin-bottom: 32px;
}

.city-section:last-child {
  margin-bottom: 0;
}

.city-section h4 {
  font-size: 16px;
  font-weight: 600;
  color: #333;
  margin: 0 0 16px 0;
}

.city-list {
  display: grid;
  grid-template-columns: repeat(6, 1fr);
  gap: 12px;
}

.city-item {
  padding: 14px 16px;
  background-color: #f5f5f5;
  border-radius: 10px;
  text-align: center;
  font-size: 14px;
  color: #333;
  cursor: pointer;
  transition: all 0.3s;
  font-weight: 500;
}

.city-item:hover {
  background-color: #e6f7ff;
  color: #1890ff;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(24, 144, 255, 0.15);
}

.province-list {
  margin-top: 16px;
}

.province-item {
  margin-bottom: 12px;
}

.province-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 20px;
  background-color: #f9f9f9;
  border-radius: 10px;
  cursor: pointer;
  transition: all 0.3s;
}

.province-header:hover {
  background-color: #e8f4ff;
}

.province-header span {
  font-size: 15px;
  font-weight: 600;
  color: #333;
}

.province-header i {
  font-size: 14px;
  color: #999;
  transition: all 0.3s;
}

.province-item .city-list {
  margin-top: 12px;
  margin-left: 16px;
  grid-template-columns: repeat(5, 1fr);
}

.province-item .city-item {
  font-size: 13px;
  padding: 12px 14px;
}

/* 桌面端样式 */
@media (min-width: 769px) {
  .home-container {
    background: linear-gradient(135deg, #f0f2f5 0%, #e6f7ff 100%);
    padding-top: 80px;
  }
  
  .search-container {
    margin: 0 auto 40px;
    padding: 40px 48px;
    box-shadow: 0 12px 48px rgba(0, 0, 0, 0.12);
    max-width: 1000px;
  }
  
  .location-section {
    padding: 20px 24px;
  }
  
  .location-section span {
    font-size: 18px;
  }
  
  .search-input {
    padding: 20px 24px;
  }
  
  .search-input input {
    font-size: 18px;
  }
  
  .date-item {
    padding: 20px 24px;
  }
  
  .quick-tags {
    grid-template-columns: repeat(8, 1fr);
    gap: 20px;
  }
  
  .quick-tag {
    padding: 24px 20px;
  }
  
  .quick-tag i {
    font-size: 28px;
  }
  
  .quick-tag span {
    font-size: 15px;
  }
  
  .search-btn {
    padding: 22px;
    font-size: 20px;
  }
  
  .city-picker-content {
    max-width: 1000px;
  }
  
  .city-picker-header {
    padding: 28px 32px;
  }
  
  .city-picker-header h3 {
    font-size: 22px;
  }
  
  .city-picker-body {
    padding: 28px 32px;
  }
  
  .city-section h4 {
    font-size: 18px;
  }
  
  .city-list {
    grid-template-columns: repeat(8, 1fr);
    gap: 16px;
  }
  
  .city-item {
    padding: 16px 20px;
    font-size: 15px;
  }
  
  .province-item .city-list {
    grid-template-columns: repeat(6, 1fr);
  }
}

/* 平板适配 */
@media (min-width: 769px) and (max-width: 1024px) {
  .search-container {
    max-width: 700px;
    padding: 32px 36px;
    margin: 0 auto 30px;
  }
  
  .quick-tags {
    grid-template-columns: repeat(4, 1fr);
  }
  
  .city-list {
    grid-template-columns: repeat(4, 1fr);
  }
  
  .province-item .city-list {
    grid-template-columns: repeat(4, 1fr);
  }
}

/* 移动端适配 */
@media (max-width: 768px) {
  .home-container {
    background-color: #f5f5f5;
    padding-top: 20px;
  }
  
  .search-container {
    margin: 0 12px 16px;
    padding: 20px 24px;
    box-shadow: 0 4px 16px rgba(0, 0, 0, 0.08);
    border-radius: 16px;
  }
  
  .location-section {
    padding: 14px 18px;
    margin-bottom: 18px;
    border-radius: 12px;
  }
  
  .location-section i {
    font-size: 18px;
  }
  
  .location-section span {
    font-size: 15px;
  }
  
  .search-input {
    padding: 14px 18px;
    margin-bottom: 18px;
    border-radius: 12px;
  }
  
  .search-input i {
    font-size: 18px;
  }
  
  .search-input input {
    font-size: 15px;
  }
  
  .date-section {
    margin-bottom: 20px;
    border-radius: 12px;
  }
  
  .date-item {
    padding: 14px 18px;
  }
  
  .date-label {
    font-size: 12px;
  }
  
  .date-item :deep(.el-input__inner) {
    font-size: 14px;
  }
  
  .date-divider {
    margin: 14px 0;
  }
  
  .quick-tags {
    grid-template-columns: repeat(4, 1fr);
    gap: 10px;
    margin-bottom: 20px;
  }
  
  .quick-tag {
    padding: 14px 10px;
    border-radius: 10px;
  }
  
  .quick-tag i {
    font-size: 20px;
    margin-bottom: 6px;
  }
  
  .quick-tag span {
    font-size: 11px;
  }
  
  .search-btn {
    padding: 14px;
    font-size: 16px;
    border-radius: 12px;
  }
  
  .city-picker-content {
    width: 95%;
    max-height: 85vh;
  }
  
  .city-picker-header {
    padding: 16px 20px;
  }
  
  .city-picker-header h3 {
    font-size: 16px;
  }
  
  .city-picker-body {
    padding: 16px 20px;
  }
  
  .city-section {
    margin-bottom: 24px;
  }
  
  .city-section h4 {
    font-size: 14px;
  }
  
  .city-list {
    grid-template-columns: repeat(3, 1fr);
    gap: 8px;
  }
  
  .city-item {
    padding: 10px 12px;
    font-size: 13px;
  }
  
  .province-item .city-list {
    grid-template-columns: repeat(3, 1fr);
  }
  
  .province-item .city-item {
    font-size: 12px;
    padding: 8px 10px;
  }
}
.city-picker-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: flex-end;
  justify-content: center;
  z-index: 1000;
}

.city-picker-content {
  background-color: white;
  border-radius: 16px 16px 0 0;
  width: 100%;
  max-height: 80vh;
  overflow-y: auto;
  padding: 16px;
}

.city-picker-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  padding-bottom: 12px;
  border-bottom: 1px solid #f0f0f0;
}

.city-picker-header h3 {
  font-size: 18px;
  font-weight: 600;
  color: #333;
  margin: 0;
}

.close-btn {
  background: none;
  border: none;
  font-size: 20px;
  color: #999;
  cursor: pointer;
  padding: 0;
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.city-section {
  margin-bottom: 24px;
}

.city-section h4 {
  font-size: 16px;
  font-weight: 600;
  color: #333;
  margin: 0 0 16px 0;
}

.city-list {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 12px;
  margin-bottom: 16px;
}

.city-item {
  padding: 12px;
  background-color: #f5f5f5;
  border-radius: 8px;
  text-align: center;
  font-size: 14px;
  color: #333;
  cursor: pointer;
  transition: all 0.3s;
}

.city-item:hover {
  background-color: #e6f7ff;
  color: #1989fa;
}

.province-list {
  margin-top: 8px;
}

.province-item {
  margin-bottom: 8px;
}

.province-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px;
  background-color: #f9f9f9;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s;
}

.province-header:hover {
  background-color: #f0f0f0;
}

.province-header span {
  font-size: 14px;
  font-weight: 500;
  color: #333;
}

.province-header i {
  font-size: 12px;
  color: #999;
  transition: all 0.3s;
}

.province-item .city-list {
  margin-top: 8px;
  margin-left: 12px;
  grid-template-columns: repeat(3, 1fr);
}

.province-item .city-item {
  font-size: 13px;
  padding: 10px;
}
</style>