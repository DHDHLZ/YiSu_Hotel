import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, Form, Input, Select, Upload, message, Card, Typography, Space, Divider, Row, Col } from 'antd';
import { PlusOutlined, UploadOutlined, HomeOutlined } from '@ant-design/icons';
import { createHotel } from '../../services/hotel';

const { Title, Text } = Typography;
const { Option } = Select;
const { TextArea } = Input;

const HotelCreate = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [form] = Form.useForm();
  const [fileList, setFileList] = useState([]);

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
      // 构建酒店数据，匹配后端API期望的格式
      const hotelData = {
        name: {
          zh: values.name,
          en: values.name
        },
        city: values.city,
        address: values.location,
        starLevel: values.starRating,
        openingDate: new Date().toISOString().split('T')[0], // 使用当前日期作为开业日期
        images: fileList.map(file => file.url || file.thumbUrl || 'https://via.placeholder.com/300x200'), // 假设文件上传后会返回url
        attractions: [],
        transportation: [],
        shoppingMalls: []
      };

      // 获取token
      const token = localStorage.getItem('token');
      if (!token) {
        message.error('请先登录');
        return;
      }

      // 调用API创建酒店
      await createHotel(hotelData, token);
      message.success('酒店创建成功');

      // 跳转到商家首页
      navigate('/merchant');
    } catch (error) {
      message.error('酒店创建失败: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  // 处理取消
  const handleCancel = () => {
    navigate('/merchant');
  };

  return (
    <div style={{ padding: '20px', maxHeight: '100vh', overflowY: 'auto' }}>
      <Title level={2}>
        <HomeOutlined style={{ marginRight: 8 }} />
        创建新酒店
      </Title>

      <Card style={{ maxWidth: 800, margin: '0 auto' }}>
        <Form
          form={form}
          layout="vertical"
          onFinish={onFinish}
        >
          {/* 酒店基本信息 */}
          <Card title="基本信息" style={{ marginBottom: 20 }}>
            <Row gutter={[16, 16]}>
              <Col span={24} md={12}>
                <Form.Item
                  name="name"
                  label="酒店名称"
                  rules={[{ required: true, message: '请输入酒店名称' }]}
                >
                  <Input placeholder="请输入酒店名称" />
                </Form.Item>
              </Col>
              <Col span={24} md={12}>
                <Form.Item
                  name="city"
                  label="城市"
                  rules={[{ required: true, message: '请选择城市' }]}
                >
                  <Select placeholder="请选择城市">
                    <Option value="北京市">北京市</Option>
                    <Option value="上海市">上海市</Option>
                    <Option value="广州市">广州市</Option>
                    <Option value="深圳市">深圳市</Option>
                    <Option value="杭州市">杭州市</Option>
                    <Option value="成都市">成都市</Option>
                    <Option value="重庆市">重庆市</Option>
                    <Option value="武汉市">武汉市</Option>
                  </Select>
                </Form.Item>
              </Col>
              <Col span={24}>
                <Form.Item
                  name="location"
                  label="详细地址"
                  rules={[{ required: true, message: '请输入详细地址' }]}
                >
                  <Input placeholder="请输入详细地址" />
                </Form.Item>
              </Col>
              <Col span={24}>
                <Form.Item
                  name="description"
                  label="酒店描述"
                  rules={[{ required: true, message: '请输入酒店描述' }]}
                >
                  <TextArea rows={4} placeholder="请输入酒店描述" />
                </Form.Item>
              </Col>
              <Col span={24} md={8}>
                <Form.Item
                  name="starRating"
                  label="星级"
                  rules={[{ required: true, message: '请选择星级' }]}
                >
                  <Select placeholder="请选择星级">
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
                  name="checkInTime"
                  label="入住时间"
                  rules={[{ required: true, message: '请输入入住时间' }]}
                >
                  <Input placeholder="例如: 14:00" />
                </Form.Item>
              </Col>
              <Col span={24} md={8}>
                <Form.Item
                  name="checkOutTime"
                  label="退房时间"
                  rules={[{ required: true, message: '请输入退房时间' }]}
                >
                  <Input placeholder="例如: 12:00" />
                </Form.Item>
              </Col>
              <Col span={24}>
                <Form.Item
                  name="cancellationPolicy"
                  label="取消政策"
                  rules={[{ required: true, message: '请输入取消政策' }]}
                >
                  <TextArea rows={2} placeholder="请输入取消政策" />
                </Form.Item>
              </Col>
            </Row>
          </Card>

          {/* 酒店设施 */}
          <Card title="酒店设施" style={{ marginBottom: 20 }}>
            <Form.Item
              name="amenities"
              label="设施列表"
              rules={[{ required: true, message: '请至少选择一项设施' }]}
            >
              <Select
                mode="multiple"
                placeholder="请选择酒店设施"
                style={{ width: '100%' }}
              >
                <Option value="免费WiFi">免费WiFi</Option>
                <Option value="免费停车">免费停车</Option>
                <Option value="游泳池">游泳池</Option>
                <Option value="健身房">健身房</Option>
                <Option value="餐厅">餐厅</Option>
                <Option value="会议室">会议室</Option>
                <Option value="洗衣服务">洗衣服务</Option>
                <Option value="24小时前台">24小时前台</Option>
                <Option value="行李寄存">行李寄存</Option>
                <Option value="接机服务">接机服务</Option>
              </Select>
            </Form.Item>
          </Card>

          {/* 酒店图片 */}
          <Card title="酒店图片" style={{ marginBottom: 20 }}>
            <Form.Item
              label="上传图片"
              rules={[{ required: true, message: '请至少上传一张图片' }]}
            >
              <Upload
                fileList={fileList}
                onChange={handleUpload}
                listType="picture-card"
                maxCount={5}
                beforeUpload={() => false} // 阻止自动上传，实际项目中需要配置上传地址
              >
                <div>
                  <PlusOutlined />
                  <div style={{ marginTop: 8 }}>上传</div>
                </div>
              </Upload>
              <Text type="secondary">最多上传5张图片，第一张将作为酒店封面</Text>
            </Form.Item>
          </Card>

          {/* 操作按钮 */}
          <Form.Item>
            <Space style={{ width: '100%', justifyContent: 'space-between' }}>
              <Button onClick={handleCancel}>取消</Button>
              <Button type="primary" htmlType="submit" loading={loading}>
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