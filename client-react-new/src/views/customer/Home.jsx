import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, Input, DatePicker, message, Space, Typography } from 'antd';
import { LogoutOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import { useHotel } from '../../context/UserContext';
import { useUser } from '../../context/UserContext';
import '../../App.css';

const { RangePicker } = DatePicker;
const { Text } = Typography;

const CustomerHome = () => {
  const navigate = useNavigate();
  const { updateSearchParams } = useHotel();
  const { user, logout } = useUser();

  // 处理登出
  const handleLogout = () => {
    logout();
    navigate('/login');
  };
  
  const [formData, setFormData] = useState({
    keyword: '',
    location: '北京市',
    checkIn: '',
    checkOut: ''
  });
  
  // 选中的标签状态
  const [selectedTags, setSelectedTags] = useState([]);
  
  // 城市选择弹窗状态
  const [showCityPicker, setShowCityPicker] = useState(false);
  
  // 省份和城市数据
  const [provinces, setProvinces] = useState([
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
      name: '天津市',
      cities: [
        { id: 201, name: '天津市' }
      ],
      expanded: false
    },
    {
      id: 3,
      name: '河北省',
      cities: [
        { id: 301, name: '石家庄市' },
        { id: 302, name: '唐山市' },
        { id: 303, name: '秦皇岛市' },
        { id: 304, name: '邯郸市' },
        { id: 305, name: '邢台市' },
        { id: 306, name: '保定市' },
        { id: 307, name: '张家口市' },
        { id: 308, name: '承德市' },
        { id: 309, name: '沧州市' },
        { id: 310, name: '廊坊市' },
        { id: 311, name: '衡水市' }
      ],
      expanded: false
    },
    {
      id: 4,
      name: '山西省',
      cities: [
        { id: 401, name: '太原市' },
        { id: 402, name: '大同市' },
        { id: 403, name: '阳泉市' },
        { id: 404, name: '长治市' },
        { id: 405, name: '晋城市' },
        { id: 406, name: '朔州市' },
        { id: 407, name: '晋中市' },
        { id: 408, name: '运城市' },
        { id: 409, name: '忻州市' },
        { id: 410, name: '临汾市' },
        { id: 411, name: '吕梁市' }
      ],
      expanded: false
    },
    {
      id: 5,
      name: '内蒙古自治区',
      cities: [
        { id: 501, name: '呼和浩特市' },
        { id: 502, name: '包头市' },
        { id: 503, name: '乌海市' },
        { id: 504, name: '赤峰市' },
        { id: 505, name: '通辽市' },
        { id: 506, name: '鄂尔多斯市' },
        { id: 507, name: '呼伦贝尔市' },
        { id: 508, name: '巴彦淖尔市' },
        { id: 509, name: '乌兰察布市' },
        { id: 510, name: '兴安盟' },
        { id: 511, name: '锡林郭勒盟' },
        { id: 512, name: '阿拉善盟' }
      ],
      expanded: false
    },
    {
      id: 6,
      name: '辽宁省',
      cities: [
        { id: 601, name: '沈阳市' },
        { id: 602, name: '大连市' },
        { id: 603, name: '鞍山市' },
        { id: 604, name: '抚顺市' },
        { id: 605, name: '本溪市' },
        { id: 606, name: '丹东市' },
        { id: 607, name: '锦州市' },
        { id: 608, name: '营口市' },
        { id: 609, name: '阜新市' },
        { id: 610, name: '辽阳市' },
        { id: 611, name: '盘锦市' },
        { id: 612, name: '铁岭市' },
        { id: 613, name: '朝阳市' },
        { id: 614, name: '葫芦岛市' }
      ],
      expanded: false
    },
    {
      id: 7,
      name: '吉林省',
      cities: [
        { id: 701, name: '长春市' },
        { id: 702, name: '吉林市' },
        { id: 703, name: '四平市' },
        { id: 704, name: '辽源市' },
        { id: 705, name: '通化市' },
        { id: 706, name: '白山市' },
        { id: 707, name: '松原市' },
        { id: 708, name: '白城市' },
        { id: 709, name: '延边朝鲜族自治州' }
      ],
      expanded: false
    },
    {
      id: 8,
      name: '黑龙江省',
      cities: [
        { id: 801, name: '哈尔滨市' },
        { id: 802, name: '齐齐哈尔市' },
        { id: 803, name: '鸡西市' },
        { id: 804, name: '鹤岗市' },
        { id: 805, name: '双鸭山市' },
        { id: 806, name: '大庆市' },
        { id: 807, name: '伊春市' },
        { id: 808, name: '佳木斯市' },
        { id: 809, name: '七台河市' },
        { id: 810, name: '牡丹江市' },
        { id: 811, name: '黑河市' },
        { id: 812, name: '绥化市' },
        { id: 813, name: '大兴安岭地区' }
      ],
      expanded: false
    },
    {
      id: 9,
      name: '上海市',
      cities: [
        { id: 901, name: '上海市' }
      ],
      expanded: false
    },
    {
      id: 10,
      name: '江苏省',
      cities: [
        { id: 1001, name: '南京市' },
        { id: 1002, name: '无锡市' },
        { id: 1003, name: '徐州市' },
        { id: 1004, name: '常州市' },
        { id: 1005, name: '苏州市' },
        { id: 1006, name: '南通市' },
        { id: 1007, name: '连云港市' },
        { id: 1008, name: '淮安市' },
        { id: 1009, name: '盐城市' },
        { id: 1010, name: '扬州市' },
        { id: 1011, name: '镇江市' },
        { id: 1012, name: '泰州市' },
        { id: 1013, name: '宿迁市' }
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
        { id: 1105, name: '湖州市' },
        { id: 1106, name: '绍兴市' },
        { id: 1107, name: '金华市' },
        { id: 1108, name: '衢州市' },
        { id: 1109, name: '舟山市' },
        { id: 1110, name: '台州市' },
        { id: 1111, name: '丽水市' }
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
        { id: 1205, name: '马鞍山市' },
        { id: 1206, name: '淮北市' },
        { id: 1207, name: '铜陵市' },
        { id: 1208, name: '安庆市' },
        { id: 1209, name: '黄山市' },
        { id: 1210, name: '滁州市' },
        { id: 1211, name: '阜阳市' },
        { id: 1212, name: '宿州市' },
        { id: 1213, name: '六安市' },
        { id: 1214, name: '亳州市' },
        { id: 1215, name: '池州市' },
        { id: 1216, name: '宣城市' }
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
        { id: 1305, name: '泉州市' },
        { id: 1306, name: '漳州市' },
        { id: 1307, name: '南平市' },
        { id: 1308, name: '龙岩市' },
        { id: 1309, name: '宁德市' }
      ],
      expanded: false
    },
    {
      id: 14,
      name: '江西省',
      cities: [
        { id: 1401, name: '南昌市' },
        { id: 1402, name: '九江市' },
        { id: 1403, name: '景德镇市' },
        { id: 1404, name: '萍乡市' },
        { id: 1405, name: '新余市' },
        { id: 1406, name: '鹰潭市' },
        { id: 1407, name: '赣州市' },
        { id: 1408, name: '宜春市' },
        { id: 1409, name: '上饶市' },
        { id: 1410, name: '吉安市' },
        { id: 1411, name: '抚州市' }
      ],
      expanded: false
    },
    {
      id: 15,
      name: '山东省',
      cities: [
        { id: 1501, name: '济南市' },
        { id: 1502, name: '青岛市' },
        { id: 1503, name: '淄博市' },
        { id: 1504, name: '枣庄市' },
        { id: 1505, name: '东营市' },
        { id: 1506, name: '烟台市' },
        { id: 1507, name: '潍坊市' },
        { id: 1508, name: '济宁市' },
        { id: 1509, name: '泰安市' },
        { id: 1510, name: '威海市' },
        { id: 1511, name: '日照市' },
        { id: 1512, name: '临沂市' },
        { id: 1513, name: '德州市' },
        { id: 1514, name: '聊城市' },
        { id: 1515, name: '滨州市' },
        { id: 1516, name: '菏泽市' }
      ],
      expanded: false
    },
    {
      id: 16,
      name: '河南省',
      cities: [
        { id: 1601, name: '郑州市' },
        { id: 1602, name: '开封市' },
        { id: 1603, name: '洛阳市' },
        { id: 1604, name: '平顶山市' },
        { id: 1605, name: '安阳市' },
        { id: 1606, name: '鹤壁市' },
        { id: 1607, name: '新乡市' },
        { id: 1608, name: '焦作市' },
        { id: 1609, name: '濮阳市' },
        { id: 1610, name: '许昌市' },
        { id: 1611, name: '漯河市' },
        { id: 1612, name: '三门峡市' },
        { id: 1613, name: '南阳市' },
        { id: 1614, name: '商丘市' },
        { id: 1615, name: '信阳市' },
        { id: 1616, name: '周口市' },
        { id: 1617, name: '驻马店市' },
        { id: 1618, name: '济源市' }
      ],
      expanded: false
    },
    {
      id: 17,
      name: '湖北省',
      cities: [
        { id: 1701, name: '武汉市' },
        { id: 1702, name: '黄石市' },
        { id: 1703, name: '十堰市' },
        { id: 1704, name: '宜昌市' },
        { id: 1705, name: '襄阳市' },
        { id: 1706, name: '鄂州市' },
        { id: 1707, name: '荆门市' },
        { id: 1708, name: '孝感市' },
        { id: 1709, name: '荆州市' },
        { id: 1710, name: '黄冈市' },
        { id: 1711, name: '咸宁市' },
        { id: 1712, name: '随州市' },
        { id: 1713, name: '恩施土家族苗族自治州' },
        { id: 1714, name: '仙桃市' },
        { id: 1715, name: '潜江市' },
        { id: 1716, name: '天门市' },
        { id: 1717, name: '神农架林区' }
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
        { id: 1805, name: '邵阳市' },
        { id: 1806, name: '岳阳市' },
        { id: 1807, name: '常德市' },
        { id: 1808, name: '张家界市' },
        { id: 1809, name: '益阳市' },
        { id: 1810, name: '郴州市' },
        { id: 1811, name: '永州市' },
        { id: 1812, name: '怀化市' },
        { id: 1813, name: '娄底市' },
        { id: 1814, name: '湘西土家族苗族自治州' }
      ],
      expanded: false
    },
    {
      id: 19,
      name: '广东省',
      cities: [
        { id: 1901, name: '广州市' },
        { id: 1902, name: '深圳市' },
        { id: 1903, name: '珠海市' },
        { id: 1904, name: '汕头市' },
        { id: 1905, name: '佛山市' },
        { id: 1906, name: '韶关市' },
        { id: 1907, name: '湛江市' },
        { id: 1908, name: '肇庆市' },
        { id: 1909, name: '江门市' },
        { id: 1910, name: '茂名市' },
        { id: 1911, name: '惠州市' },
        { id: 1912, name: '梅州市' },
        { id: 1913, name: '汕尾市' },
        { id: 1914, name: '河源市' },
        { id: 1915, name: '阳江市' },
        { id: 1916, name: '清远市' },
        { id: 1917, name: '东莞市' },
        { id: 1918, name: '中山市' },
        { id: 1919, name: '潮州市' },
        { id: 1920, name: '揭阳市' },
        { id: 1921, name: '云浮市' }
      ],
      expanded: false
    },
    {
      id: 20,
      name: '广西壮族自治区',
      cities: [
        { id: 2001, name: '南宁市' },
        { id: 2002, name: '柳州市' },
        { id: 2003, name: '桂林市' },
        { id: 2004, name: '梧州市' },
        { id: 2005, name: '北海市' },
        { id: 2006, name: '防城港市' },
        { id: 2007, name: '钦州市' },
        { id: 2008, name: '贵港市' },
        { id: 2009, name: '玉林市' },
        { id: 2010, name: '百色市' },
        { id: 2011, name: '贺州市' },
        { id: 2012, name: '河池市' },
        { id: 2013, name: '来宾市' },
        { id: 2014, name: '崇左市' }
      ],
      expanded: false
    },
    {
      id: 21,
      name: '海南省',
      cities: [
        { id: 2101, name: '海口市' },
        { id: 2102, name: '三亚市' },
        { id: 2103, name: '三沙市' },
        { id: 2104, name: '儋州市' }
      ],
      expanded: false
    },
    {
      id: 22,
      name: '重庆市',
      cities: [
        { id: 2201, name: '重庆市' }
      ],
      expanded: false
    },
    {
      id: 23,
      name: '四川省',
      cities: [
        { id: 2301, name: '成都市' },
        { id: 2302, name: '自贡市' },
        { id: 2303, name: '攀枝花市' },
        { id: 2304, name: '泸州市' },
        { id: 2305, name: '德阳市' },
        { id: 2306, name: '绵阳市' },
        { id: 2307, name: '广元市' },
        { id: 2308, name: '遂宁市' },
        { id: 2309, name: '内江市' },
        { id: 2310, name: '乐山市' },
        { id: 2311, name: '南充市' },
        { id: 2312, name: '眉山市' },
        { id: 2313, name: '宜宾市' },
        { id: 2314, name: '广安市' },
        { id: 2315, name: '达州市' },
        { id: 2316, name: '雅安市' },
        { id: 2317, name: '巴中市' },
        { id: 2318, name: '资阳市' },
        { id: 2319, name: '阿坝藏族羌族自治州' },
        { id: 2320, name: '甘孜藏族自治州' },
        { id: 2321, name: '凉山彝族自治州' }
      ],
      expanded: false
    },
    {
      id: 24,
      name: '贵州省',
      cities: [
        { id: 2401, name: '贵阳市' },
        { id: 2402, name: '六盘水市' },
        { id: 2403, name: '遵义市' },
        { id: 2404, name: '安顺市' },
        { id: 2405, name: '毕节市' },
        { id: 2406, name: '铜仁市' },
        { id: 2407, name: '黔西南布依族苗族自治州' },
        { id: 2408, name: '黔东南苗族侗族自治州' },
        { id: 2409, name: '黔南布依族苗族自治州' }
      ],
      expanded: false
    },
    {
      id: 25,
      name: '云南省',
      cities: [
        { id: 2501, name: '昆明市' },
        { id: 2502, name: '曲靖市' },
        { id: 2503, name: '玉溪市' },
        { id: 2504, name: '保山市' },
        { id: 2505, name: '昭通市' },
        { id: 2506, name: '丽江市' },
        { id: 2507, name: '普洱市' },
        { id: 2508, name: '临沧市' },
        { id: 2509, name: '德宏傣族景颇族自治州' },
        { id: 2510, name: '怒江傈僳族自治州' },
        { id: 2511, name: '迪庆藏族自治州' },
        { id: 2512, name: '大理白族自治州' },
        { id: 2513, name: '楚雄彝族自治州' },
        { id: 2514, name: '红河哈尼族彝族自治州' },
        { id: 2515, name: '文山壮族苗族自治州' },
        { id: 2516, name: '西双版纳傣族自治州' }
      ],
      expanded: false
    },
    {
      id: 26,
      name: '西藏自治区',
      cities: [
        { id: 2601, name: '拉萨市' },
        { id: 2602, name: '日喀则市' },
        { id: 2603, name: '昌都市' },
        { id: 2604, name: '林芝市' },
        { id: 2605, name: '山南市' },
        { id: 2606, name: '那曲市' },
        { id: 2607, name: '阿里地区' }
      ],
      expanded: false
    },
    {
      id: 27,
      name: '陕西省',
      cities: [
        { id: 2701, name: '西安市' },
        { id: 2702, name: '铜川市' },
        { id: 2703, name: '宝鸡市' },
        { id: 2704, name: '咸阳市' },
        { id: 2705, name: '渭南市' },
        { id: 2706, name: '延安市' },
        { id: 2707, name: '汉中市' },
        { id: 2708, name: '榆林市' },
        { id: 2709, name: '安康市' },
        { id: 2710, name: '商洛市' }
      ],
      expanded: false
    },
    {
      id: 28,
      name: '甘肃省',
      cities: [
        { id: 2801, name: '兰州市' },
        { id: 2802, name: '嘉峪关市' },
        { id: 2803, name: '金昌市' },
        { id: 2804, name: '白银市' },
        { id: 2805, name: '天水市' },
        { id: 2806, name: '武威市' },
        { id: 2807, name: '张掖市' },
        { id: 2808, name: '平凉市' },
        { id: 2809, name: '酒泉市' },
        { id: 2810, name: '庆阳市' },
        { id: 2811, name: '定西市' },
        { id: 2812, name: '陇南市' },
        { id: 2813, name: '临夏回族自治州' },
        { id: 2814, name: '甘南藏族自治州' }
      ],
      expanded: false
    },
    {
      id: 29,
      name: '青海省',
      cities: [
        { id: 2901, name: '西宁市' },
        { id: 2902, name: '海东市' },
        { id: 2903, name: '海北藏族自治州' },
        { id: 2904, name: '黄南藏族自治州' },
        { id: 2905, name: '海南藏族自治州' },
        { id: 2906, name: '果洛藏族自治州' },
        { id: 2907, name: '玉树藏族自治州' },
        { id: 2908, name: '海西蒙古族藏族自治州' }
      ],
      expanded: false
    },
    {
      id: 30,
      name: '宁夏回族自治区',
      cities: [
        { id: 3001, name: '银川市' },
        { id: 3002, name: '石嘴山市' },
        { id: 3003, name: '吴忠市' },
        { id: 3004, name: '固原市' },
        { id: 3005, name: '中卫市' }
      ],
      expanded: false
    },
    {
      id: 31,
      name: '新疆维吾尔自治区',
      cities: [
        { id: 3101, name: '乌鲁木齐市' },
        { id: 3102, name: '克拉玛依市' },
        { id: 3103, name: '吐鲁番市' },
        { id: 3104, name: '哈密市' },
        { id: 3105, name: '昌吉回族自治州' },
        { id: 3106, name: '博尔塔拉蒙古自治州' },
        { id: 3107, name: '巴音郭楞蒙古自治州' },
        { id: 3108, name: '阿克苏地区' },
        { id: 3109, name: '克孜勒苏柯尔克孜自治州' },
        { id: 3110, name: '喀什地区' },
        { id: 3111, name: '和田地区' },
        { id: 3112, name: '伊犁哈萨克自治州' },
        { id: 3113, name: '塔城地区' },
        { id: 3114, name: '阿勒泰地区' },
        { id: 3115, name: '石河子市' },
        { id: 3116, name: '阿拉尔市' },
        { id: 3117, name: '图木舒克市' },
        { id: 3118, name: '五家渠市' },
        { id: 3119, name: '北屯市' },
        { id: 3120, name: '铁门关市' },
        { id: 3121, name: '双河市' },
        { id: 3122, name: '可克达拉市' },
        { id: 3123, name: '昆玉市' },
        { id: 3124, name: '胡杨河市' },
        { id: 3125, name: '新星市' }
      ],
      expanded: false
    }
  ]);
  
  // 快捷标签
  const quickTags = [
    { id: 1, name: '亲子酒店', icon: '👶' },
    { id: 2, name: '豪华酒店', icon: '👑' },
    { id: 3, name: '免费停车', icon: '🚗' },
    { id: 4, name: '靠近地铁', icon: '🚇' },
    { id: 5, name: '可携宠物', icon: '🐶' },
    { id: 6, name: '温泉酒店', icon: '♨️' },
    { id: 7, name: '海景房', icon: '🌊' },
    { id: 8, name: '会议室', icon: '🏢' }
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

  // 处理日期选择
  const handleDateChange = (dates, dateStrings) => {
    if (dates) {
      setFormData(prev => ({
        ...prev,
        checkIn: dateStrings[0],
        checkOut: dateStrings[1]
      }));
    }
  };

  // 处理快捷标签点击
  const selectQuickTag = (tag) => {
    setSelectedTags(prev => {
      if (prev.includes(tag.name)) {
        return prev.filter(t => t !== tag.name);
      } else {
        return [...prev, tag.name];
      }
    });
  };

  // 处理省份展开/折叠
  const toggleProvince = (provinceId) => {
    setProvinces(prev => prev.map(province => 
      province.id === provinceId 
        ? { ...province, expanded: !province.expanded } 
        : province
    ));
  };

  // 处理城市选择
  const selectCity = (city) => {
    setFormData(prev => ({
      ...prev,
      location: city.name
    }));
    setShowCityPicker(false);
  };

  // 使用设备定位获取当前城市
  const getCurrentLocation = () => {
    console.log('=== 开始获取当前位置 ===');
    
    // 检查浏览器是否支持地理位置API
    if (!navigator || !navigator.geolocation) {
      console.error('浏览器不支持地理位置API');
      message.error('您的浏览器不支持定位功能，请手动选择城市');
      return;
    }
    
    console.log('浏览器支持地理位置API，开始获取位置...');
    
    const loadingMessage = message.loading('正在获取您的位置...', 0);
    
    // 设置定位超时
    const timeoutId = setTimeout(() => {
      console.error('定位超时');
      loadingMessage(); // 关闭loading
      message.error('定位超时，请手动选择城市');
    }, 10000); // 10秒超时，按照参考实现
    
    try {
      // 使用标准的Geolocation API调用
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          console.log('获取位置成功:', position);
          clearTimeout(timeoutId);
          loadingMessage(); // 关闭loading
          
          try {
            const lat = position.coords.latitude;
            const lng = position.coords.longitude;
            console.log(`纬度: ${lat}, 经度: ${lng}`);
            
            // 调用反向地理编码服务获取城市名称
            const city = await reverseGeocode(lat, lng);
            if (city) {
              console.log('获取城市成功:', city);
              setFormData(prev => ({
                ...prev,
                location: city
              }));
              message.success(`已定位到: ${city}`);
              setShowCityPicker(false);
            } else {
              console.log('无法获取城市信息');
              message.error('无法解析城市名称，请手动选择城市');
            }
          } catch (error) {
            console.error('处理位置数据时出错:', error);
            message.error('定位失败，请手动选择城市');
          }
        },
        (error) => {
          console.error('获取位置失败:', error);
          clearTimeout(timeoutId);
          loadingMessage(); // 关闭loading
          
          let msg = '';
          switch (error.code) {
            case error.PERMISSION_DENIED:
              msg = '您拒绝了位置请求，请手动选择城市';
              break;
            case error.POSITION_UNAVAILABLE:
              msg = '位置信息不可用，请手动选择城市';
              break;
            case error.TIMEOUT:
              msg = '定位超时，请手动选择城市';
              break;
            default:
              msg = '未知错误，请手动选择城市';
          }
          console.error(msg);
          message.error(msg);
        },
        {
          enableHighAccuracy: true,   // 使用高精度模式
          timeout: 10000,             // 10秒超时
          maximumAge: 0               // 不使用缓存的位置
        }
      );
    } catch (error) {
      console.error('调用地理位置API时出错:', error);
      clearTimeout(timeoutId);
      loadingMessage(); // 关闭loading
      message.error('定位失败，请手动选择城市');
    }
  };

  // 反向地理编码函数 - 根据用户提供的参考实现
  const reverseGeocode = async (lat, lng) => {
    const url = `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&accept-language=zh-CN&zoom=10&email=contact@example.com`;
    try {
      const response = await fetch(url, {
        headers: {
          'User-Agent': 'YiSu Hotel App/1.0 (contact@example.com)' // 按照参考实现设置User-Agent
        }
      });
      
      if (!response.ok) {
        throw new Error('反向地理编码API请求失败');
      }
      
      const data = await response.json();
      console.log('Nominatim API响应:', data);
      
      const address = data.address || {};
      // 按照参考实现，依次尝试不同的地址字段
      const city = address.city || address.town || address.village || address.county || address.province || address.state;
      
      if (city) {
        // 确保城市名称格式正确
        if (!city.includes('市') && !city.includes('省') && !city.includes('自治区') && !city.includes('特别行政区')) {
          // 对于中国的城市，添加"市"后缀
          if (address.country === '中国' || address.country === 'China') {
            return city + '市';
          }
        }
        return city;
      }
      return null;
    } catch (error) {
      console.error('反向地理编码失败:', error);
      return null;
    }
  };

  // 打开城市选择器
  const openCityPicker = () => {
    setShowCityPicker(true);
  };

  // 关闭城市选择器
  const closeCityPicker = () => {
    setShowCityPicker(false);
  };

  // 搜索酒店
  const handleSearch = () => {
    // 验证表单
    if (!formData.checkIn || !formData.checkOut) {
      message.error('请选择入住和离店日期');
      return;
    }
    
    // 验证离店日期是否晚于入住日期
    if (new Date(formData.checkOut) <= new Date(formData.checkIn)) {
      message.error('离店日期必须晚于入住日期');
      return;
    }
    
    // 提取城市名称（从location中提取，如"北京市朝阳区"提取"北京市"）
    let cityName = formData.location;
    if (cityName.includes('市')) {
      cityName = cityName.substring(0, cityName.indexOf('市') + 1);
    }
    
    // 构建查询参数
    const searchParams = new URLSearchParams({
      keyword: formData.keyword,
      city: cityName,
      location: formData.location,
      checkIn: formData.checkIn,
      checkOut: formData.checkOut
    });
    
    // 添加选中的标签到查询参数
    if (selectedTags.length > 0) {
      selectedTags.forEach(tag => {
        searchParams.append('tags', tag);
      });
    }
    
    // 跳转到酒店列表页
    navigate(`/customer/list?${searchParams.toString()}`);
  };

  // 轮播Banner状态
  const [currentSlide, setCurrentSlide] = useState(0);
  const [bannerImages, setBannerImages] = useState([]);
  
  // 占位图片路径 - 使用本地占位图片
  const placeholderImage = "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=no%20image%20available%20placeholder%20with%20simple%20design&image_size=landscape_16_9";
  
  // 从API获取酒店数据
  const fetchBannerHotels = async () => {
    try {
      // 调用新的Banner酒店API获取管理员选择的Banner酒店列表
      const response = await fetch('http://localhost:3001/api/hotels/banner');
      if (!response.ok) {
        throw new Error('Failed to fetch banner hotels');
      }
      const data = await response.json();
      
      if (data.success && data.hotels) {
        console.log('Banner hotels from API:', data.hotels);
        
        // 转换为Banner图片数据格式
        const bannerData = data.hotels.map((hotel, index) => {
          // 使用酒店的第一张图片，如果没有则根据酒店名称生成自定义图片
          let hotelImage;
          if (hotel.images && hotel.images.length > 0) {
            hotelImage = hotel.images[0];
          } else {
            // 根据酒店名称生成自定义图片，使用正确的API地址
            const hotelNameEncoded = encodeURIComponent(hotel.name.zh);
            hotelImage = `https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=${hotelNameEncoded}%20hotel%20modern%20exterior&image_size=landscape_16_9`;
          }
          
          return {
            id: index + 1,
            hotelId: hotel.id,
            url: hotelImage,
            alt: hotel.name.zh,
            hotelName: hotel.name.zh
          };
        });
        
        // 清除旧的localStorage数据，避免加载旧的图片URL
        localStorage.removeItem('bannerHotels');
        // 存储新的Banner数据到localStorage
        console.log('Storing banner hotels to localStorage:', bannerData);
        localStorage.setItem('bannerHotels', JSON.stringify(bannerData));
        // 设置Banner数据
        setBannerImages(bannerData);
        console.log('Banner images set successfully');
      } else {
        // 如果没有Banner酒店，使用默认数据
        console.log('No banner hotels found, using default data');
        throw new Error('No banner hotels found');
      }
    } catch (error) {
      console.error('Error fetching banner hotels:', error);
      // 如果API请求失败，使用默认的Banner数据
      const defaultBannerData = [
        {
          id: 1,
          hotelId: 1,
          url: "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=modern%20hotel%20exterior%20with%20city%20view&image_size=landscape_16_9",
          alt: "现代酒店外观",
          hotelName: "现代城市酒店"
        },
        {
          id: 2,
          hotelId: 2,
          url: "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=luxury%20hotel%20lobby%20with%20chandelier&image_size=landscape_16_9",
          alt: "豪华酒店大堂",
          hotelName: "豪华度假酒店"
        },
        {
          id: 3,
          hotelId: 3,
          url: "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=budget%20hotel%20room%20clean%20simple&image_size=landscape_16_9",
          alt: "经济型酒店房间",
          hotelName: "经济型快捷酒店"
        },
        {
          id: 4,
          hotelId: 4,
          url: "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=boutique%20hotel%20exterior%20modern%20design&image_size=landscape_16_9",
          alt: "精品酒店外观",
          hotelName: "精品设计酒店"
        },
        {
          id: 5,
          hotelId: 5,
          url: "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=business%20hotel%20with%20meeting%20rooms&image_size=landscape_16_9",
          alt: "商务酒店会议室",
          hotelName: "商务会议酒店"
        }
      ];
      // 清除旧的localStorage数据
      localStorage.removeItem('bannerHotels');
      // 存储默认数据到localStorage
      console.log('Storing default banner hotels to localStorage');
      localStorage.setItem('bannerHotels', JSON.stringify(defaultBannerData));
      setBannerImages(defaultBannerData);
      console.log('Default banner images set successfully');
    }
  };
  
  // 组件加载时获取酒店数据
  useEffect(() => {
    console.log('Component mounted, checking localStorage...');
    // 清除旧的localStorage数据，确保获取最新的酒店信息
    localStorage.removeItem('bannerHotels');
    console.log('Cleared old banner hotels data from localStorage');
    // 直接从API获取最新的酒店数据
    console.log('Fetching latest banner hotels from API');
    fetchBannerHotels();
  }, []);
  
  // 自动轮播效果
  useEffect(() => {
    if (bannerImages.length === 0) return;
    
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev === bannerImages.length - 1 ? 0 : prev + 1));
    }, 5000);
    
    return () => clearInterval(interval);
  }, [bannerImages]);
  
  // 处理图片点击，跳转到对应酒店详情页
  const handleBannerClick = (hotelId, hotelName) => {
    navigate(`/detail/${hotelId}?hotelName=${encodeURIComponent(hotelName)}`);
  };

  return (
    <div className="home-container">
      {/* 轮播Banner */}
      <div className="banner-container">
        <div 
          className="banner-slider"
          style={{ transform: `translateX(-${currentSlide * 100}%)` }}
        >
          {bannerImages.map((image) => (
            <div 
              key={image.id} 
              className="banner-slide"
              onClick={() => handleBannerClick(image.hotelId, image.hotelName)}
              style={{ cursor: 'pointer' }}
            >
              <img 
                src={image.url} 
                alt={image.alt} 
                className="banner-image"
              />
              {/* 酒店名称叠加层 */}
              <div className="banner-overlay">
                <div className="banner-hotel-name">{image.hotelName}</div>
              </div>
            </div>
          ))}
        </div>
        {/* 轮播指示器 */}
        <div className="banner-indicators">
          {bannerImages.map((_, index) => (
            <div 
              key={index} 
              className={`banner-indicator ${currentSlide === index ? 'active' : ''}`}
              onClick={() => setCurrentSlide(index)}
            />
          ))}
        </div>
      </div>
      
      {/* 用户信息和登出按钮 */}
      <div className="user-info-section">
        <Space size="middle">
          <Text style={{ fontSize: 14 }}>你好，{user?.username}</Text>
          <Button onClick={() => navigate('/customer/orders')} size="small">
            我的订单
          </Button>
          <Button danger icon={<LogoutOutlined />} onClick={handleLogout} size="small">
            登出
          </Button>
        </Space>
      </div>
      
      {/* 核心查询区域 */}
      <div className="search-container">
        {/* 当前地点 */}
        <div className="location-section" onClick={openCityPicker}>
          <span className="icon">📍</span>
          <span>{formData.location}</span>
          <span className="arrow">▼</span>
        </div>
        
        {/* 城市选择弹窗 */}
        {showCityPicker && (
          <div className="city-picker-overlay" onClick={closeCityPicker}>
            <div className="city-picker-content" onClick={(e) => e.stopPropagation()}>
              <div className="city-picker-header">
                <h3>选择城市</h3>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <Button 
                    type="link" 
                    size="small" 
                    onClick={getCurrentLocation}
                    style={{ color: '#1890ff', padding: '0 8px' }}
                  >
                    📍 使用当前位置
                  </Button>
                  <button className="close-btn" onClick={closeCityPicker}>
                    ✕
                  </button>
                </div>
              </div>
              <div className="city-picker-body">
                {/* 热门城市 */}
                <div className="city-section">
                  <h4>热门城市</h4>
                  <div className="city-list">
                    {hotCities.map(city => (
                      <div 
                        key={city.id}
                        className="city-item"
                        onClick={() => selectCity(city)}
                      >
                        {city.name}
                      </div>
                    ))}
                  </div>
                </div>
                
                {/* 按省份选择城市 */}
                <div className="city-section">
                  <h4>按省份选择</h4>
                  <div className="province-list">
                    {provinces.map(province => (
                      <div key={province.id} className="province-item">
                        <div 
                          className="province-header"
                          onClick={() => toggleProvince(province.id)}
                        >
                          <span>{province.name}</span>
                          <span className="province-arrow">
                            {province.expanded ? '▲' : '▼'}
                          </span>
                        </div>
                        {province.expanded && (
                          <div className="city-list">
                            {province.cities.map(city => (
                              <div 
                                key={city.id}
                                className="city-item"
                                onClick={() => selectCity(city)}
                              >
                                {city.name}
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
        
        {/* 关键词搜索 */}
        <div className="search-input">
          <span className="icon">🔍</span>
          <Input
            placeholder="请输入酒店名称、地标或商圈"
            value={formData.keyword}
            onChange={(e) => setFormData(prev => ({ ...prev, keyword: e.target.value }))}
            size="large"
          />
        </div>
        
        {/* 日期选择 */}
        <div className="date-section">
          <RangePicker
            style={{ width: '100%' }}
            size="large"
            onChange={handleDateChange}
            placeholder={['入住日期', '离店日期']}
            // 添加styles确保日历在手机端不会超出屏幕
            styles={{
              popup: {
                root: {
                  maxWidth: '90vw',
                  overflow: 'auto'
                }
              }
            }}
            // 设置只展示一个月的日历
            picker="date"
            format="YYYY-MM-DD"
            // 限制最小入住日期为今天
            disabledDate={(current) => {
              return current && current < dayjs().startOf('day');
            }}
            // 限制离店日期必须晚于入住日期
            presets={{
              '今天入住': [dayjs(), dayjs().add(1, 'day')],
              '明天入住': [dayjs().add(1, 'day'), dayjs().add(2, 'day')],
              '周末': [dayjs().startOf('week').add(5, 'day'), dayjs().startOf('week').add(7, 'day')]
            }}
          />
        </div>
        
        {/* 快捷标签 */}
        <div className="quick-tags">
          {quickTags.map(tag => (
            <div 
              key={tag.id}
              className={`quick-tag ${selectedTags.includes(tag.name) ? 'selected' : ''}`}
              onClick={() => selectQuickTag(tag)}
            >
              <span className="tag-icon">{tag.icon}</span>
              <span>{tag.name}</span>
            </div>
          ))}
        </div>
        
        {/* 查询按钮 */}
        <Button 
          type="primary" 
          className="search-btn"
          size="large"
          onClick={handleSearch}
        >
          搜索酒店
        </Button>
      </div>
      
      {/* 热门城市 */}
      <div className="hot-cities-section">
        <h3>热门城市</h3>
        <div className="cities-list">
          {hotCities.map(city => (
            <div 
              key={city.id}
              className="city-item"
              onClick={() => selectCity(city)}
            >
              {city.name}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default CustomerHome;