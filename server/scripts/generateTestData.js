const { sequelize } = require('../config/db');
const User = require('../models/User');
const Hotel = require('../models/Hotel');
const RoomType = require('../models/RoomType');
const bcrypt = require('bcrypt');

// 全国主要城市列表
const cities = [
  '北京市', '上海市', '广州市', '深圳市', '杭州市', '成都市', '重庆市', '武汉市', '南京市', '天津市',
  '苏州市', '西安市', '长沙市', '沈阳市', '青岛市', '宁波市', '东莞市', '无锡市', '福州市', '厦门市',
  '哈尔滨市', '济南市', '大连市', '昆明市', '南昌市', '太原市', '南宁市', '贵阳市', '福州市', '合肥市',
  '乌鲁木齐市', '兰州市', '西宁市', '银川市', '拉萨市', '呼和浩特市', '海口市', '三亚市', '石家庄市',
  '唐山市', '秦皇岛市', '邯郸市', '邢台市', '保定市', '张家口市', '承德市', '沧州市', '廊坊市', '衡水市',
  '太原市', '大同市', '阳泉市', '长治市', '晋城市', '朔州市', '晋中市', '运城市', '忻州市', '临汾市', '吕梁市',
  '呼和浩特市', '包头市', '乌海市', '赤峰市', '通辽市', '鄂尔多斯市', '呼伦贝尔市', '巴彦淖尔市', '乌兰察布市',
  '沈阳市', '大连市', '鞍山市', '抚顺市', '本溪市', '丹东市', '锦州市', '营口市', '阜新市', '辽阳市', '盘锦市', '铁岭市', '朝阳市', '葫芦岛市',
  '长春市', '吉林市', '四平市', '辽源市', '通化市', '白山市', '松原市', '白城市', '延边朝鲜族自治州',
  '哈尔滨市', '齐齐哈尔市', '鸡西市', '鹤岗市', '双鸭山市', '大庆市', '伊春市', '佳木斯市', '七台河市', '牡丹江市', '黑河市', '绥化市',
  '南京市', '无锡市', '徐州市', '常州市', '苏州市', '南通市', '连云港市', '淮安市', '盐城市', '扬州市', '镇江市', '泰州市', '宿迁市',
  '杭州市', '宁波市', '温州市', '嘉兴市', '湖州市', '绍兴市', '金华市', '衢州市', '舟山市', '台州市', '丽水市',
  '合肥市', '芜湖市', '蚌埠市', '淮南市', '马鞍山市', '淮北市', '铜陵市', '安庆市', '黄山市', '滁州市', '阜阳市', '宿州市', '六安市', '亳州市', '池州市', '宣城市',
  '福州市', '厦门市', '莆田市', '三明市', '泉州市', '漳州市', '南平市', '龙岩市', '宁德市',
  '南昌市', '九江市', '景德镇市', '萍乡市', '新余市', '鹰潭市', '赣州市', '宜春市', '上饶市', '吉安市', '抚州市',
  '济南市', '青岛市', '淄博市', '枣庄市', '东营市', '烟台市', '潍坊市', '济宁市', '泰安市', '威海市', '日照市', '临沂市', '德州市', '聊城市', '滨州市', '菏泽市',
  '郑州市', '开封市', '洛阳市', '平顶山市', '安阳市', '鹤壁市', '新乡市', '焦作市', '濮阳市', '许昌市', '漯河市', '三门峡市', '南阳市', '商丘市', '信阳市', '周口市', '驻马店市',
  '武汉市', '黄石市', '十堰市', '宜昌市', '襄阳市', '鄂州市', '荆门市', '孝感市', '荆州市', '黄冈市', '咸宁市', '随州市',
  '长沙市', '株洲市', '湘潭市', '衡阳市', '邵阳市', '岳阳市', '常德市', '张家界市', '益阳市', '郴州市', '永州市', '怀化市', '娄底市',
  '广州市', '深圳市', '珠海市', '汕头市', '佛山市', '韶关市', '湛江市', '肇庆市', '江门市', '茂名市', '惠州市', '梅州市', '汕尾市', '河源市', '阳江市', '清远市', '东莞市', '中山市', '潮州市', '揭阳市', '云浮市',
  '南宁市', '柳州市', '桂林市', '梧州市', '北海市', '防城港市', '钦州市', '贵港市', '玉林市', '百色市', '贺州市', '河池市', '来宾市', '崇左市',
  '海口市', '三亚市', '三沙市', '儋州市',
  '重庆市',
  '成都市', '自贡市', '攀枝花市', '泸州市', '德阳市', '绵阳市', '广元市', '遂宁市', '内江市', '乐山市', '南充市', '眉山市', '宜宾市', '广安市', '达州市', '雅安市', '巴中市', '资阳市',
  '贵阳市', '六盘水市', '遵义市', '安顺市', '毕节市', '铜仁市',
  '昆明市', '曲靖市', '玉溪市', '保山市', '昭通市', '丽江市', '普洱市', '临沧市',
  '拉萨市', '日喀则市', '昌都市', '林芝市', '山南市', '那曲市',
  '西安市', '铜川市', '宝鸡市', '咸阳市', '渭南市', '延安市', '汉中市', '榆林市', '安康市', '商洛市',
  '兰州市', '嘉峪关市', '金昌市', '白银市', '天水市', '武威市', '张掖市', '平凉市', '酒泉市', '庆阳市', '定西市', '陇南市',
  '西宁市',
  '银川市', '石嘴山市', '吴忠市', '固原市', '中卫市',
  '乌鲁木齐市', '克拉玛依市', '吐鲁番市', '哈密市'
];

// 酒店名称前缀
const hotelNamePrefixes = ['豪华', '精品', '商务', '快捷', '度假', '温泉', '海景', '山景', '城市', '花园', '环球', '国际', '世纪', '时代', '东方'];

// 酒店名称后缀
const hotelNameSuffixes = ['酒店', '饭店', '宾馆', '旅馆', '度假村', '山庄', '公寓', '客栈', '民宿', '会所'];

// 房型名称
const roomTypes = ['标准间', '大床房', '豪华间', '行政房', '套房', '家庭房', '商务房', '总统套房'];

// 酒店设施
const hotelFacilities = ['免费WiFi', '免费停车', '健身房', '游泳池', '餐厅', '酒吧', '会议室', '商务中心', '洗衣服务', '24小时前台'];

// 生成随机字符串
const generateRandomString = (length) => {
  const chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let result = '';
  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
};

// 生成随机邮箱
const generateEmail = (username) => {
  const domains = ['gmail.com', 'yahoo.com', 'hotmail.com', 'outlook.com', '163.com', 'qq.com', 'gmail.com'];
  return `${username}@${domains[Math.floor(Math.random() * domains.length)]}`;
};

// 生成随机地址
const generateAddress = (city) => {
  const districts = ['东城区', '西城区', '朝阳区', '海淀区', '丰台区', '石景山区', '门头沟区', '房山区', '通州区', '顺义区', '昌平区', '大兴区', '怀柔区', '平谷区', '密云区', '延庆区'];
  const streets = ['大街', '路', '街', '大道', '巷', '胡同'];
  const numbers = Math.floor(Math.random() * 1000) + 1;
  return `${city}${districts[Math.floor(Math.random() * districts.length)]}${Math.floor(Math.random() * 100) + 1}${streets[Math.floor(Math.random() * streets.length)]}${numbers}号`;
};

// 生成随机酒店名称
const generateHotelName = () => {
  const prefix = hotelNamePrefixes[Math.floor(Math.random() * hotelNamePrefixes.length)];
  const suffix = hotelNameSuffixes[Math.floor(Math.random() * hotelNameSuffixes.length)];
  const middle = ['阳光', '世纪', '时代', '东方', '环球', '国际', '花园', '城市', '海景', '山景'][Math.floor(Math.random() * 10)];
  return {
    zh: `${prefix}${middle}${suffix}`,
    en: `${prefix} ${middle} ${suffix}`
  };
};

// 生成随机酒店图片
const generateHotelImages = () => {
  const images = [];
  const count = Math.floor(Math.random() * 5) + 3; // 3-8张图片
  for (let i = 0; i < count; i++) {
    images.push(`https://neeko-copilot.bytedance.net/api/text2image?prompt=modern%20hotel%20exterior%20and%20interior&size=800x600`);
  }
  return images;
};

// 生成随机设施列表
const generateFacilities = () => {
  const selected = [];
  const count = Math.floor(Math.random() * 5) + 3;
  for (let i = 0; i < count; i++) {
    const facility = hotelFacilities[Math.floor(Math.random() * hotelFacilities.length)];
    if (!selected.includes(facility)) {
      selected.push(facility);
    }
  }
  return selected;
};

// 生成随机价格
const generatePrice = () => {
  return (Math.floor(Math.random() * 900) + 100).toFixed(2);
};

// 主函数
const generateTestData = async () => {
  try {
    // 同步数据库
    await sequelize.sync();
    console.log('数据库同步完成');

    // 生成商家用户
    const merchants = [];
    
    // 获取现有商家数量
    const existingMerchants = await User.findAll({ where: { role: 'merchant' } });
    let startIndex = existingMerchants.length > 0 ? existingMerchants.length + 1 : 1;
    
    const merchantCount = Math.ceil(cities.length * 4 / 2); // 每个商家管理1-3家酒店，平均2家
    console.log(`现有商家: ${existingMerchants.length} 个，需要生成 ${merchantCount} 个商家`);

    for (let i = 0; i < merchantCount; i++) {
      const username = `merchant${startIndex + i}`;
      const password = 'password123'; // 直接使用明文密码，让模型的beforeCreate钩子来哈希
      const email = generateEmail(username);

      try {
        const user = await User.create({
          username,
          email,
          password,
          role: 'merchant'
        });

        merchants.push(user);
        console.log(`创建商家: ${username}`);
      } catch (error) {
        if (error.name === 'SequelizeUniqueConstraintError') {
          console.log(`商家 ${username} 已存在，跳过`);
        } else {
          throw error;
        }
      }
    }

    // 如果生成的商家不足，使用现有商家
    if (merchants.length === 0) {
      console.log('使用现有商家');
      merchants.push(...existingMerchants);
    }

    console.log(`共创建 ${merchants.length} 个商家`);

    // 为每个城市生成酒店
    let hotelCount = 0;
    let merchantIndex = 0;

    for (const city of cities) {
      const hotelsPerCity = Math.floor(Math.random() * 3) + 3; // 3-5家酒店
      console.log(`为 ${city} 创建 ${hotelsPerCity} 家酒店`);

      for (let i = 0; i < hotelsPerCity; i++) {
        const merchant = merchants[merchantIndex];
        merchantIndex = (merchantIndex + 1) % merchants.length;

        const hotel = await Hotel.create({
          name: generateHotelName(),
          address: generateAddress(city),
          city,
          starLevel: Math.floor(Math.random() * 5) + 1,
          openingDate: new Date(Math.floor(Math.random() * (new Date().getTime() - new Date('2010-01-01').getTime()) + new Date('2010-01-01').getTime())),
          images: generateHotelImages(),
          attractions: ['景点1', '景点2', '景点3'],
          transportation: ['公交站', '地铁站', '火车站'],
          shoppingMalls: ['商场1', '商场2'],
          status: 'approved', // 默认审核通过
          createdBy: merchant.id
        });

        // 为酒店生成房型
        const roomCount = Math.floor(Math.random() * 3) + 2; // 2-4种房型
        for (let j = 0; j < roomCount; j++) {
          const basePrice = parseFloat(generatePrice());
          await RoomType.create({
            hotelId: hotel.id,
            name: roomTypes[j % roomTypes.length],
            price: basePrice,
            originalPrice: (basePrice * (Math.random() * 0.3 + 1)).toFixed(2),
            description: `这是一间舒适的${roomTypes[j % roomTypes.length]}，配备齐全的设施。`,
            facilities: generateFacilities()
          });
        }

        hotelCount++;
        console.log(`创建酒店: ${hotel.name.zh} (${city})`);
      }
    }

    console.log(`共创建 ${hotelCount} 家酒店`);
    console.log('测试数据生成完成！');
  } catch (error) {
    console.error('生成测试数据失败:', error);
  } finally {
    await sequelize.close();
  }
};

generateTestData();
