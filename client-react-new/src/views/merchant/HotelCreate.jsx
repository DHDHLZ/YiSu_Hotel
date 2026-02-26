import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, Form, Input, Select, Upload, message, Card, Typography, Space, Divider, Row, Col, DatePicker } from 'antd';
import { PlusOutlined, UploadOutlined, HomeOutlined, MinusOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import { createHotel } from '../../services/hotel';
import '../../App.css';

const { Title, Text } = Typography;
const { Option } = Select;
const { TextArea } = Input;

const HotelCreate = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [form] = Form.useForm();
  const [fileList, setFileList] = useState([]);
  
  // 城市选择弹窗状态
  const [showCityPicker, setShowCityPicker] = useState(false);
  
  // 省份和城市数据
  const [provinces, setProvinces] = useState([
    { id: 1, name: '北京市', cities: [{ id: 101, name: '北京市' }], expanded: false },
    { id: 2, name: '天津市', cities: [{ id: 201, name: '天津市' }], expanded: false },
    { id: 3, name: '河北省', cities: [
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
    ], expanded: false },
    { id: 4, name: '山西省', cities: [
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
    ], expanded: false },
    { id: 5, name: '内蒙古自治区', cities: [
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
    ], expanded: false },
    { id: 6, name: '辽宁省', cities: [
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
    ], expanded: false },
    { id: 7, name: '吉林省', cities: [
      { id: 701, name: '长春市' },
      { id: 702, name: '吉林市' },
      { id: 703, name: '四平市' },
      { id: 704, name: '辽源市' },
      { id: 705, name: '通化市' },
      { id: 706, name: '白山市' },
      { id: 707, name: '松原市' },
      { id: 708, name: '白城市' },
      { id: 709, name: '延边朝鲜族自治州' }
    ], expanded: false },
    { id: 8, name: '黑龙江省', cities: [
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
    ], expanded: false },
    { id: 9, name: '上海市', cities: [{ id: 901, name: '上海市' }], expanded: false },
    { id: 10, name: '江苏省', cities: [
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
    ], expanded: false },
    { id: 11, name: '浙江省', cities: [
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
    ], expanded: false },
    { id: 12, name: '安徽省', cities: [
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
    ], expanded: false },
    { id: 13, name: '福建省', cities: [
      { id: 1301, name: '福州市' },
      { id: 1302, name: '厦门市' },
      { id: 1303, name: '莆田市' },
      { id: 1304, name: '三明市' },
      { id: 1305, name: '泉州市' },
      { id: 1306, name: '漳州市' },
      { id: 1307, name: '南平市' },
      { id: 1308, name: '龙岩市' },
      { id: 1309, name: '宁德市' }
    ], expanded: false },
    { id: 14, name: '江西省', cities: [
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
    ], expanded: false },
    { id: 15, name: '山东省', cities: [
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
    ], expanded: false },
    { id: 16, name: '河南省', cities: [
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
    ], expanded: false },
    { id: 17, name: '湖北省', cities: [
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
    ], expanded: false },
    { id: 18, name: '湖南省', cities: [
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
    ], expanded: false },
    { id: 19, name: '广东省', cities: [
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
    ], expanded: false },
    { id: 20, name: '广西壮族自治区', cities: [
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
    ], expanded: false },
    { id: 21, name: '海南省', cities: [
      { id: 2101, name: '海口市' },
      { id: 2102, name: '三亚市' },
      { id: 2103, name: '三沙市' },
      { id: 2104, name: '儋州市' }
    ], expanded: false },
    { id: 22, name: '重庆市', cities: [{ id: 2201, name: '重庆市' }], expanded: false },
    { id: 23, name: '四川省', cities: [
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
    ], expanded: false },
    { id: 24, name: '贵州省', cities: [
      { id: 2401, name: '贵阳市' },
      { id: 2402, name: '六盘水市' },
      { id: 2403, name: '遵义市' },
      { id: 2404, name: '安顺市' },
      { id: 2405, name: '毕节市' },
      { id: 2406, name: '铜仁市' },
      { id: 2407, name: '黔西南布依族苗族自治州' },
      { id: 2408, name: '黔东南苗族侗族自治州' },
      { id: 2409, name: '黔南布依族苗族自治州' }
    ], expanded: false },
    { id: 25, name: '云南省', cities: [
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
    ], expanded: false },
    { id: 26, name: '西藏自治区', cities: [
      { id: 2601, name: '拉萨市' },
      { id: 2602, name: '日喀则市' },
      { id: 2603, name: '昌都市' },
      { id: 2604, name: '林芝市' },
      { id: 2605, name: '山南市' },
      { id: 2606, name: '那曲市' },
      { id: 2607, name: '阿里地区' }
    ], expanded: false },
    { id: 27, name: '陕西省', cities: [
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
    ], expanded: false },
    { id: 28, name: '甘肃省', cities: [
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
    ], expanded: false },
    { id: 29, name: '青海省', cities: [
      { id: 2901, name: '西宁市' },
      { id: 2902, name: '海东市' },
      { id: 2903, name: '海北藏族自治州' },
      { id: 2904, name: '黄南藏族自治州' },
      { id: 2905, name: '海南藏族自治州' },
      { id: 2906, name: '果洛藏族自治州' },
      { id: 2907, name: '玉树藏族自治州' },
      { id: 2908, name: '海西蒙古族藏族自治州' }
    ], expanded: false },
    { id: 30, name: '宁夏回族自治区', cities: [
      { id: 3001, name: '银川市' },
      { id: 3002, name: '石嘴山市' },
      { id: 3003, name: '吴忠市' },
      { id: 3004, name: '固原市' },
      { id: 3005, name: '中卫市' }
    ], expanded: false },
    { id: 31, name: '新疆维吾尔自治区', cities: [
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
    ], expanded: false }
  ]);
  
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

  // 处理文件上传
  const handleUpload = (info) => {
    let newFileList = [...info.fileList];
    newFileList = newFileList.slice(-5); // 最多上传5张图片
    setFileList(newFileList);
  };

  // 处理表单提交
  const onFinish = async (values) => {
    setLoading(true);
    try {
      console.log('表单提交的值:', values);
      
      // 构建酒店数据，匹配后端API期望的格式
      const hotelData = {
        name: values.name,
        city: values.city,
        address: values.location,
        starLevel: values.starRating,
        openingDate: values.openingDate ? values.openingDate.format('YYYY-MM-DD') : new Date().toISOString().split('T')[0],
        checkInTime: values.checkInTime,
        checkOutTime: values.checkOutTime,
        cancellationPolicy: values.cancellationPolicy,
        images: fileList.map(file => file.url || file.thumbUrl || 'https://via.placeholder.com/300x200'), // 假设文件上传后会返回url
        tags: values.tags || [],
        attractions: values.attractions || [],
        transportation: values.transportation || [],
        shoppingMalls: values.shoppingMalls || [],
        roomTypes: (values.roomTypes || []).map(roomType => ({
          ...roomType,
          price: parseFloat(roomType.price) || 0,
          originalPrice: parseFloat(roomType.originalPrice) || 0,
          roomCount: parseInt(roomType.roomCount) || 1
        }))
      };

      // 获取token
      const token = localStorage.getItem('token');
      if (!token) {
        message.error('请先登录');
        return;
      }

      // 调用API创建酒店
      console.log('提交的酒店数据:', hotelData);
      await createHotel(hotelData, token);
      message.success('酒店创建成功');

      // 跳转到商家首页
      navigate('/merchant');
    } catch (error) {
      console.error('酒店创建失败:', error);
      message.error('酒店创建失败: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  // 处理取消
  const handleCancel = () => {
    navigate('/merchant');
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
    form.setFieldsValue({ city: city.name });
    setShowCityPicker(false);
  };
  
  // 打开城市选择器
  const openCityPicker = () => {
    setShowCityPicker(true);
  };
  
  // 关闭城市选择器
  const closeCityPicker = () => {
    setShowCityPicker(false);
  };

  // 动态添加和删除数组项的函数
  const addItem = (field) => {
    try {
      const currentValue = form.getFieldValue(field) || [];
      const safeValue = Array.isArray(currentValue) ? currentValue : [];
      const newValue = [...safeValue, ''];
      form.setFieldsValue({ [field]: newValue });
    } catch (error) {
      console.error('Add item error:', error);
      // 发生错误时，直接设置为空数组加一个空字符串
      form.setFieldsValue({ [field]: [''] });
    }
  };

  const removeItem = (field, index) => {
    try {
      const values = form.getFieldValue(field) || [];
      if (Array.isArray(values) && values.length > 0) {
        const newValues = values.filter((_, i) => i !== index);
        form.setFieldsValue({ [field]: newValues });
      }
    } catch (error) {
      console.error('Remove item error:', error);
      // 发生错误时，直接设置为空数组
      form.setFieldsValue({ [field]: [] });
    }
  };

  // 房型管理函数
  const addRoomType = () => {
    try {
      const roomTypes = form.getFieldValue('roomTypes') || [];
      const safeRoomTypes = Array.isArray(roomTypes) ? roomTypes : [];
      const newRoomType = {
        name: '',
        price: 0,
        originalPrice: 0,
        description: '',
        facilities: [],
        roomCount: 1
      };
      const newValue = [...safeRoomTypes, newRoomType];
      form.setFieldsValue({ roomTypes: newValue });
      console.log('添加房型后的数据:', newValue);
    } catch (error) {
      console.error('Add room type error:', error);
      form.setFieldsValue({ roomTypes: [{ name: '', price: 0, originalPrice: 0, description: '', facilities: [], roomCount: 1 }] });
    }
  };

  return (
    <div className="hotel-create-container animate-fade-in">
      <Title level={2} className="page-title">
        <HomeOutlined style={{ marginRight: 8 }} />
        创建新酒店
      </Title>

      <Card className="create-form-card">
        <Form
          form={form}
          layout="vertical"
          onFinish={onFinish}
        >
          {/* 酒店基本信息 */}
          <Card title="基本信息" className="form-section-card">
            <Row gutter={[16, 16]}>
              <Col span={24}>
                <Card size="small" className="sub-section-card" title="酒店名称">
                  <Row gutter={[16, 16]}>
                    <Col span={24} md={12}>
                      <Form.Item
                        name={['name', 'zh']}
                        label="中文名称"
                        rules={[{ required: true, message: '请输入中文名称' }]}
                      >
                        <Input placeholder="请输入酒店中文名称" className="form-input" />
                      </Form.Item>
                    </Col>
                    <Col span={24} md={12}>
                      <Form.Item
                        name={['name', 'en']}
                        label="英文名称"
                        rules={[{ required: true, message: '请输入英文名称' }]}
                      >
                        <Input placeholder="请输入酒店英文名称" className="form-input" />
                      </Form.Item>
                    </Col>
                  </Row>
                </Card>
              </Col>
              <Col span={24} md={12}>
                <Form.Item
                  name="city"
                  label="城市"
                  rules={[{ required: true, message: '请选择城市' }]}
                >
                  <div>
                    <div 
                      className="location-section" 
                      onClick={openCityPicker}
                    >
                      <span>{form.getFieldValue('city') || '请选择城市'}</span>
                      <span className="arrow">▼</span>
                    </div>
                    
                    {/* 城市选择弹窗 */}
                    {showCityPicker && (
                      <div className="city-picker-overlay" onClick={closeCityPicker}>
                        <div className="city-picker-content" onClick={(e) => e.stopPropagation()}>
                          <div className="city-picker-header">
                            <h3>选择城市</h3>
                            <button className="close-btn" onClick={closeCityPicker}>
                              ✕
                            </button>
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
                  </div>
                </Form.Item>
              </Col>
              <Col span={24}>
                <Form.Item
                  name="location"
                  label="详细地址"
                  rules={[{ required: true, message: '请输入详细地址' }]}
                >
                  <Input placeholder="请输入详细地址" className="form-input" />
                </Form.Item>
              </Col>
              <Col span={24}>
                <Form.Item
                  name="description"
                  label="酒店描述"
                  rules={[{ required: true, message: '请输入酒店描述' }]}
                >
                  <TextArea rows={4} placeholder="请输入酒店描述" className="form-textarea" />
                </Form.Item>
              </Col>
              <Col span={24} md={8}>
                <Form.Item
                  name="starRating"
                  label="星级"
                  rules={[{ required: true, message: '请选择星级' }]}
                >
                  <Select placeholder="请选择星级" className="form-select">
                    <Option value={1}>1星</Option>
                    <Option value={2}>2星</Option>
                    <Option value={3}>3星</Option>
                    <Option value={4}>4星</Option>
                    <Option value={5}>5星</Option>
                  </Select>
                </Form.Item>
              </Col>
              <Col span={24} md={8}>
                <Form.Item
                  name="openingDate"
                  label="开业时间"
                  rules={[{ required: true, message: '请选择开业时间' }]}
                >
                  <DatePicker style={{ width: '100%' }} className="form-datepicker" />
                </Form.Item>
              </Col>
              <Col span={24} md={8}>
                <Form.Item
                  name="checkInTime"
                  label="入住时间"
                  rules={[{ required: true, message: '请输入入住时间' }]}
                >
                  <Input placeholder="例如: 14:00" className="form-input" />
                </Form.Item>
              </Col>
              <Col span={24} md={8}>
                <Form.Item
                  name="checkOutTime"
                  label="退房时间"
                  rules={[{ required: true, message: '请输入退房时间' }]}
                >
                  <Input placeholder="例如: 12:00" className="form-input" />
                </Form.Item>
              </Col>
              <Col span={24}>
                <Form.Item
                  name="cancellationPolicy"
                  label="取消政策"
                  rules={[{ required: true, message: '请输入取消政策' }]}
                >
                  <TextArea rows={2} placeholder="请输入取消政策" className="form-textarea" />
                </Form.Item>
              </Col>
            </Row>
          </Card>

          {/* 酒店标签 */}
          <Card title="酒店标签" className="form-section-card">
            <Form.Item
              name="tags"
              label="标签选择"
              rules={[{ required: true, message: '请至少选择一项标签' }]}
            >
              <Select
                mode="multiple"
                placeholder="请选择酒店标签"
                style={{ width: '100%' }}
                className="form-select"
              >
                <Option value="亲子酒店">亲子酒店</Option>
                <Option value="豪华酒店">豪华酒店</Option>
                <Option value="免费停车">免费停车</Option>
                <Option value="靠近地铁">靠近地铁</Option>
                <Option value="可携宠物">可携宠物</Option>
                <Option value="温泉酒店">温泉酒店</Option>
                <Option value="海景房">海景房</Option>
                <Option value="会议室">会议室</Option>
              </Select>
            </Form.Item>
          </Card>

          {/* 周边信息 */}
          <Card title="周边信息" className="form-section-card">
            <Form.List
              name="attractions"
              label="周边景点"
              initialValue={[]}
            >
              {(fields, { add, remove }) => (
                <>
                  {fields.map((field, index) => {
                    const { key, ...restField } = field;
                    return (
                      <div key={key} className="form-list-item">
                        <Form.Item
                          {...restField}
                        >
                          <Input 
                            placeholder="请输入景点名称"
                            className="form-input list-input"
                          />
                        </Form.Item>
                        <Button 
                          danger 
                          icon={<MinusOutlined />} 
                          onClick={() => remove(field.name)}
                          className="remove-btn"
                        />
                      </div>
                    );
                  })}
                  <Button 
                    type="default" 
                    icon={<PlusOutlined />} 
                    onClick={() => add('')}
                    className="add-btn"
                  >
                    添加景点
                  </Button>
                </>
              )}
            </Form.List>

            <Form.List
              name="transportation"
              label="交通设施"
              initialValue={[]}
            >
              {(fields, { add, remove }) => (
                <>
                  {fields.map((field, index) => {
                    const { key, ...restField } = field;
                    return (
                      <div key={key} className="form-list-item">
                        <Form.Item
                          {...restField}
                        >
                          <Input 
                            placeholder="请输入交通设施"
                            className="form-input list-input"
                          />
                        </Form.Item>
                        <Button 
                          danger 
                          icon={<MinusOutlined />} 
                          onClick={() => remove(field.name)}
                          className="remove-btn"
                        />
                      </div>
                    );
                  })} 
                  <Button 
                    type="default" 
                    icon={<PlusOutlined />} 
                    onClick={() => add('')}
                    className="add-btn"
                  >
                    添加交通设施
                  </Button>
                </>
              )}
            </Form.List>

            <Form.List
              name="shoppingMalls"
              label="购物中心"
              initialValue={[]}
            >
              {(fields, { add, remove }) => (
                <>
                  {fields.map((field, index) => {
                    const { key, ...restField } = field;
                    return (
                      <div key={key} className="form-list-item">
                        <Form.Item
                          {...restField}
                        >
                          <Input 
                            placeholder="请输入购物中心"
                            className="form-input list-input"
                          />
                        </Form.Item>
                        <Button 
                          danger 
                          icon={<MinusOutlined />} 
                          onClick={() => remove(field.name)}
                          className="remove-btn"
                        />
                      </div>
                    );
                  })} 
                  <Button 
                    type="default" 
                    icon={<PlusOutlined />} 
                    onClick={() => add('')}
                    className="add-btn"
                  >
                    添加购物中心
                  </Button>
                </>
              )}
            </Form.List>
          </Card>

          {/* 酒店图片 */}
          <Card title="酒店图片" className="form-section-card">
            <Form.Item
              label="上传图片"
              rules={[{ required: true, message: '请至少上传一张图片' }]}
            >
              <Upload
                fileList={fileList}
                onChange={handleUpload}
                listType="picture-card"
                maxCount={5}
                beforeUpload={() => false}
                className="image-upload"
              >
                <div className="upload-trigger">
                  <PlusOutlined />
                  <div style={{ marginTop: 8 }}>上传</div>
                </div>
              </Upload>
              <Text type="secondary">最多上传5张图片，第一张将作为酒店封面</Text>
            </Form.Item>
          </Card>

          {/* 房型信息 */}
          <Card title="房型信息" className="form-section-card">
            <Form.List
              name="roomTypes"
              label="房型列表"
              initialValue={[]}
            >
              {(fields, { add, remove }) => (
                <>
                  {fields.map((field, index) => {
                    const { key, ...restField } = field;
                    return (
                      <Card key={key} size="small" className="room-type-card" title={`房型 ${index + 1}`}>
                        <Row gutter={[16, 16]}>
                          <Col span={24} md={12} className="form-col">
                            <Form.Item
                              name={[field.name, 'name']}
                              label="房型名称"
                              rules={[{ required: true, message: '请输入房型名称' }]}
                            >
                              <Input placeholder="请输入房型名称" className="form-input" />
                            </Form.Item>
                          </Col>
                          <Col span={24} md={6} className="form-col">
                            <Form.Item
                              name={[field.name, 'price']}
                              label="价格"
                              rules={[{ required: true, message: '请输入价格' }]}
                            >
                              <Input type="number" placeholder="请输入价格" className="form-input" />
                            </Form.Item>
                          </Col>
                          <Col span={24} md={6} className="form-col">
                            <Form.Item
                              name={[field.name, 'originalPrice']}
                              label="原价"
                              rules={[{ required: true, message: '请输入原价' }]}
                            >
                              <Input type="number" placeholder="请输入原价" className="form-input" />
                            </Form.Item>
                          </Col>
                          <Col span={24} md={6} className="form-col">
                            <Form.Item
                              name={[field.name, 'roomCount']}
                              label="房间数量"
                              rules={[{ required: true, message: '请输入房间数量' }]}
                              getValueFromEvent={(e) => parseInt(e.target.value) || 0}
                            >
                              <Input type="number" placeholder="请输入房间数量" min="1" className="form-input" />
                            </Form.Item>
                          </Col>
                          <Col span={24} className="form-col">
                            <Form.Item
                              name={[field.name, 'description']}
                              label="房型描述"
                            >
                              <TextArea rows={2} placeholder="请输入房型描述" className="form-textarea" />
                            </Form.Item>
                          </Col>
                          <Col span={24} className="form-col">
                            <Form.Item
                              label="房型设施"
                            >
                              <div className="facilities-list">
                                {['空调', '电视', '冰箱', '洗衣机', 'WiFi', '独立卫浴', '阳台', '保险箱'].map(facility => (
                                  <div key={facility} className="facility-item">
                                    <input
                                      type="checkbox"
                                      checked={(() => {
                                        const roomType = form.getFieldValue(field.name);
                                        return roomType?.facilities?.includes(facility) || false;
                                      })()}
                                      onChange={(e) => {
                                        const roomType = form.getFieldValue(field.name);
                                        const currentFacilities = roomType?.facilities || [];
                                        let newFacilities;
                                        if (e.target.checked) {
                                          newFacilities = [...currentFacilities, facility];
                                        } else {
                                          newFacilities = currentFacilities.filter(f => f !== facility);
                                        }
                                        form.setFieldsValue({
                                          [field.name]: {
                                            ...roomType,
                                            facilities: newFacilities
                                          }
                                        });
                                      }}
                                    />
                                    <span>{facility}</span>
                                  </div>
                                ))}
                              </div>
                            </Form.Item>
                          </Col>
                          <Col span={24} className="form-col text-center">
                            <Button 
                              danger 
                              icon={<MinusOutlined />} 
                              onClick={() => remove(field.name)}
                              className="remove-room-btn"
                            >
                              删除房型
                            </Button>
                          </Col>
                        </Row>
                      </Card>
                    );
                  })} 
                  <Button 
                    type="default" 
                    icon={<PlusOutlined />} 
                    onClick={() => add({ name: '', price: 0, originalPrice: 0, description: '', facilities: [], roomCount: 1 })}
                    className="add-btn"
                  >
                    添加房型
                  </Button>
                </>
              )}
            </Form.List>
          </Card>

          {/* 操作按钮 */}
          <Form.Item>
            <Space className="form-actions" orientation="horizontal">
              <Button onClick={handleCancel} className="form-btn">取消</Button>
              <Button type="primary" htmlType="submit" loading={loading} className="form-btn primary">
                提交
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Card>
    </div>
  );
};

export default HotelCreate;