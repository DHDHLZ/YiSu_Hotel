const express = require('express');
const cors = require('cors');
const path = require('path');
const config = require('./config/config');
const schedule = require('node-schedule');

// 导入数据库配置
const { sequelize, testConnection } = require('./config/db');
const { Op } = require('sequelize');

// 导入模型
const { User, Hotel, RoomType, Discount, Order, RoomBooking } = require('./models');

// 导入路由
const userRoutes = require('./routes/userRoutes');
const hotelRoutes = require('./routes/hotelRoutes');
const orderRoutes = require('./routes/orderRoutes');
const testOrderRoutes = require('./routes/testOrderRoutes');

// 初始化应用
const app = express();

// 中间件
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// 静态文件
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// 路由
app.use('/api/users', userRoutes);
app.use('/api/hotels', hotelRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/test-orders', testOrderRoutes);

// 根路由
app.get('/', (req, res) => {
  res.json({ message: 'Welcome to Yisu Hotel Booking API' });
});

// 404路由
app.use((req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

// 错误处理中间件
app.use((err, req, res, next) => {
  console.error('Error caught by middleware:', err);
  console.error('Error stack:', err.stack);
  // 返回详细的错误信息
  res.status(500).json({ 
    error: 'Server error', 
    message: err.message, 
    stack: process.env.NODE_ENV === 'development' ? err.stack : undefined 
  });
});

// 初始化数据库
const initDatabase = async () => {
  try {
    // 测试数据库连接
    await testConnection();
    
    // 同步数据库表结构
    console.log('同步数据库表结构...');
    await sequelize.sync({ force: false });
    console.log('数据库表结构同步完成');
    console.log('注意：保留现有数据，只同步新的表结构');
    
    // 检查是否存在管理员用户，如果不存在则创建
    const adminUser = await User.findOne({ where: { role: 'admin' } });
    if (!adminUser) {
      console.log('创建默认管理员用户...');
      await User.create({
        id: 1,
        username: 'admin',
        email: '123@qq.com',
        password: '123456',
        role: 'admin'
      });
      console.log('默认管理员用户创建完成');
      console.log('管理员账号: admin');
      console.log('管理员邮箱: 123@qq.com');
      console.log('管理员密码: 123456');
    }
    
    // 检查是否存在测试数据，如果不存在则创建
    const hotelCount = await Hotel.count();
    if (hotelCount === 0) {
      console.log('创建测试酒店数据...');
      
      // 定义要创建的城市列表（包含中国所有省份的所有地级市）
      const cities = [
        // 北京
        '北京',
        // 天津
        '天津',
        // 河北
        '石家庄', '唐山', '秦皇岛', '邯郸', '邢台', '保定', '张家口', '承德', '沧州', '廊坊', '衡水',
        // 山西
        '太原', '大同', '阳泉', '长治', '晋城', '朔州', '晋中', '运城', '忻州', '临汾', '吕梁',
        // 内蒙古
        '呼和浩特', '包头', '乌海', '赤峰', '通辽', '鄂尔多斯', '呼伦贝尔', '巴彦淖尔', '乌兰察布', '兴安盟', '锡林郭勒盟', '阿拉善盟',
        // 辽宁
        '沈阳', '大连', '鞍山', '抚顺', '本溪', '丹东', '锦州', '营口', '阜新', '辽阳', '盘锦', '铁岭', '朝阳', '葫芦岛',
        // 吉林
        '长春', '吉林', '四平', '辽源', '通化', '白山', '松原', '白城', '延边朝鲜族自治州',
        // 黑龙江
        '哈尔滨', '齐齐哈尔', '鸡西', '鹤岗', '双鸭山', '大庆', '伊春', '佳木斯', '七台河', '牡丹江', '黑河', '绥化', '大兴安岭地区',
        // 上海
        '上海',
        // 江苏
        '南京', '无锡', '徐州', '常州', '苏州', '南通', '连云港', '淮安', '盐城', '扬州', '镇江', '泰州', '宿迁',
        // 浙江
        '杭州', '宁波', '温州', '嘉兴', '湖州', '绍兴', '金华', '衢州', '舟山', '台州', '丽水',
        // 安徽
        '合肥', '芜湖', '蚌埠', '淮南', '马鞍山', '淮北', '铜陵', '安庆', '黄山', '滁州', '阜阳', '宿州', '巢湖', '六安', '亳州', '池州', '宣城',
        // 福建
        '福州', '厦门', '莆田', '三明', '泉州', '漳州', '南平', '龙岩', '宁德',
        // 江西
        '南昌', '景德镇', '萍乡', '九江', '新余', '鹰潭', '赣州', '吉安', '宜春', '抚州', '上饶',
        // 山东
        '济南', '青岛', '淄博', '枣庄', '东营', '烟台', '潍坊', '济宁', '泰安', '威海', '日照', '莱芜', '临沂', '德州', '聊城', '滨州', '菏泽',
        // 河南
        '郑州', '开封', '洛阳', '平顶山', '安阳', '鹤壁', '新乡', '焦作', '濮阳', '许昌', '漯河', '三门峡', '南阳', '商丘', '信阳', '周口', '驻马店',
        // 湖北
        '武汉', '黄石', '十堰', '宜昌', '襄阳', '鄂州', '荆门', '孝感', '荆州', '黄冈', '咸宁', '随州', '恩施土家族苗族自治州', '仙桃', '潜江', '天门', '神农架林区',
        // 湖南
        '长沙', '株洲', '湘潭', '衡阳', '邵阳', '岳阳', '常德', '张家界', '益阳', '郴州', '永州', '怀化', '娄底', '湘西土家族苗族自治州',
        // 广东
        '广州', '韶关', '深圳', '珠海', '汕头', '佛山', '江门', '湛江', '茂名', '肇庆', '惠州', '梅州', '汕尾', '河源', '阳江', '清远', '东莞', '中山', '潮州', '揭阳', '云浮',
        // 广西
        '南宁', '柳州', '桂林', '梧州', '北海', '防城港', '钦州', '贵港', '玉林', '百色', '贺州', '河池', '来宾', '崇左',
        // 海南
        '海口', '三亚', '三沙', '儋州', '五指山', '琼海', '文昌', '万宁', '东方', '定安', '屯昌', '澄迈', '临高', '白沙黎族自治县', '昌江黎族自治县', '乐东黎族自治县', '陵水黎族自治县', '保亭黎族苗族自治县', '琼中黎族苗族自治县',
        // 重庆
        '重庆',
        // 四川
        '成都', '自贡', '攀枝花', '泸州', '德阳', '绵阳', '广元', '遂宁', '内江', '乐山', '南充', '眉山', '宜宾', '广安', '达州', '雅安', '巴中', '资阳', '阿坝藏族羌族自治州', '甘孜藏族自治州', '凉山彝族自治州',
        // 贵州
        '贵阳', '六盘水', '遵义', '安顺', '毕节', '铜仁', '黔西南布依族苗族自治州', '黔东南苗族侗族自治州', '黔南布依族苗族自治州',
        // 云南
        '昆明', '曲靖', '玉溪', '保山', '昭通', '丽江', '普洱', '临沧', '楚雄彝族自治州', '红河哈尼族彝族自治州', '文山壮族苗族自治州', '西双版纳傣族自治州', '大理白族自治州', '德宏傣族景颇族自治州', '怒江傈僳族自治州', '迪庆藏族自治州',
        // 西藏
        '拉萨', '昌都', '山南', '日喀则', '那曲', '阿里地区', '林芝',
        // 陕西
        '西安', '铜川', '宝鸡', '咸阳', '渭南', '延安', '汉中', '榆林', '安康', '商洛',
        // 甘肃
        '兰州', '嘉峪关', '金昌', '白银', '天水', '武威', '张掖', '平凉', '酒泉', '庆阳', '定西', '陇南', '临夏回族自治州', '甘南藏族自治州',
        // 青海
        '西宁', '海东', '海北藏族自治州', '黄南藏族自治州', '海南藏族自治州', '果洛藏族自治州', '玉树藏族自治州', '海西蒙古族藏族自治州',
        // 宁夏
        '银川', '石嘴山', '吴忠', '固原', '中卫',
        // 新疆
        '乌鲁木齐', '克拉玛依', '吐鲁番', '哈密', '昌吉回族自治州', '博尔塔拉蒙古自治州', '巴音郭楞蒙古自治州', '阿克苏地区', '克孜勒苏柯尔克孜自治州', '喀什地区', '和田地区', '伊犁哈萨克自治州', '塔城地区', '阿勒泰地区', '石河子', '阿拉尔', '图木舒克', '五家渠', '北屯', '铁门关', '双河', '可克达拉', '昆玉', '胡杨河', '新星'
      ];
      
      // 创建测试商家用户
      const merchants = [];
      for (let i = 1; i <= 50; i++) {
        let merchant = await User.findOne({ where: { email: `merchant${i}@example.com` } });
        if (!merchant) {
          merchant = await User.create({
            username: `merchant${i}`,
            email: `merchant${i}@example.com`,
            password: '123456',
            role: 'merchant'
          });
          console.log(`创建了商家用户: merchant${i}`);
        } else {
          console.log(`商家用户已存在: merchant${i}`);
        }
        merchants.push(merchant);
      }
      
      console.log(`共使用了 ${merchants.length} 个商家用户`);
      
      // 定义酒店类型和房型
      const hotelTypes = ['豪华', '国际', '花园', '海景', '西湖', '商务', '度假', '精品', '主题', '快捷', '连锁', '星级', '商务', '会议', '温泉'];
      const roomTypes = [
        { name: '标准间', price: 388, originalPrice: 588, roomCount: 20 },
        { name: '豪华间', price: 588, originalPrice: 888, roomCount: 15 },
        { name: '行政间', price: 888, originalPrice: 1288, roomCount: 10 },
        { name: '套房', price: 1288, originalPrice: 1888, roomCount: 5 },
        { name: '家庭间', price: 688, originalPrice: 988, roomCount: 8 },
        { name: '大床房', price: 488, originalPrice: 688, roomCount: 15 }
      ];
      
      // 定义8个快捷标签
      const quickTags = ['亲子酒店', '豪华酒店', '免费停车', '靠近地铁', '可携宠物', '温泉酒店', '海景房', '会议室'];
      
      let totalHotels = 0;
      let merchantIndex = 0;
      
      // 为每个城市创建2-3家酒店
      for (const city of cities) {
        const hotelsPerCity = Math.floor(Math.random() * 2) + 2; // 2-3家酒店
        console.log(`为 ${city} 创建 ${hotelsPerCity} 家酒店`);
        
        for (let i = 1; i <= hotelsPerCity; i++) {
          // 循环使用商家
          const merchant = merchants[merchantIndex % merchants.length];
          merchantIndex++;
          
          // 随机选择酒店类型
          const hotelType = hotelTypes[Math.floor(Math.random() * hotelTypes.length)];
          const starLevel = Math.floor(Math.random() * 3) + 3; // 3-5星级
          
          // 创建酒店
          // 随机设置一些酒店为Banner酒店（每10家酒店中设置1家为Banner）
          const isBanner = Math.random() < 0.1;
          const bannerOrder = isBanner ? totalHotels % 100 : 0;
          
          // 为酒店随机分配1-8个标签
          const tagCount = Math.floor(Math.random() * 8) + 1; // 1-8个标签
          const shuffledTags = [...quickTags].sort(() => 0.5 - Math.random());
          const selectedTags = shuffledTags.slice(0, tagCount);
          
          const hotel = await Hotel.create({
            name: {
              zh: `${city}${hotelType}酒店${i}`,
              en: `${city} ${hotelType} Hotel ${i}`
            },
            city: city,
            address: `${city}市${Math.floor(Math.random() * 100) + 1}号路${Math.floor(Math.random() * 1000) + 1}号`,
            starLevel: starLevel,
            openingDate: '2024-01-01',
            images: [`https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=modern%20${city}%20hotel%20exterior&image_size=square_hd`],
            tags: selectedTags,
            status: 'approved',
            createdBy: merchant.id,
            banner: isBanner,
            bannerOrder: bannerOrder
          });
          
          // 记录Banner酒店
          if (isBanner) {
            console.log(`已设置 ${city}${hotelType}酒店${i} 为Banner酒店，顺序: ${bannerOrder}`);
          }
          
          // 为酒店创建2-4种房型
          const roomTypesCount = Math.floor(Math.random() * 3) + 2; // 2-4种房型
          for (let j = 0; j < roomTypesCount; j++) {
            const roomType = roomTypes[j];
            await RoomType.create({
              hotelId: hotel.id,
              name: roomType.name,
              price: roomType.price + Math.floor(Math.random() * 200),
              originalPrice: roomType.originalPrice + Math.floor(Math.random() * 300),
              description: `${roomType.name}，配备齐全，舒适宽敞`,
              facilities: ['空调', 'WiFi', '电视', '独立卫浴'],
              roomCount: roomType.roomCount
            });
          }
          
          totalHotels++;
        }
      }
      
      console.log(`测试酒店数据创建完成，共创建了 ${totalHotels} 家酒店`);
    }
  } catch (error) {
    console.error('数据库初始化失败:', error);
    process.exit(1);
  }
};

// 启动服务器
const startServer = async () => {
  try {
    // 初始化数据库
    await initDatabase();
    
    // 启动服务器
    app.listen(config.PORT, '0.0.0.0', () => {
      console.log(`Server is running on port ${config.PORT}`);
    });
  } catch (error) {
    console.error('服务器启动失败:', error);
    process.exit(1);
  }
};

// 添加定时任务，每天凌晨0点检查酒店下线日期
const checkHotelOfflineDates = async () => {
  try {
    console.log('Running daily hotel offline check...');
    
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    // 查找所有状态为approved且offlineDate等于今天的酒店
    const hotelsToOffline = await Hotel.findAll({
      where: {
        status: 'approved',
        offlineDate: {
          [Op.lte]: today
        }
      }
    });
    
    console.log(`Found ${hotelsToOffline.length} hotels to set offline`);
    
    // 将这些酒店的状态改为offline
    for (const hotel of hotelsToOffline) {
      hotel.status = 'offline';
      await hotel.save();
      console.log(`Hotel ${hotel.name.zh} (ID: ${hotel.id}) has been set to offline`);
    }
    
  } catch (error) {
    console.error('Error checking hotel offline dates:', error);
  }
};

// 每天凌晨0点运行定时任务
schedule.scheduleJob('0 0 * * *', checkHotelOfflineDates);

// 启动服务器时先运行一次检查
startServer().then(() => {
  checkHotelOfflineDates();
});

module.exports = app;