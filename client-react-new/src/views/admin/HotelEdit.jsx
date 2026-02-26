import React, { useState, useEffect } from 'react';
import { Card, Form, Input, Select, DatePicker, Button, message, Spin, Alert } from 'antd';
import { ArrowLeftOutlined, PlusOutlined, MinusOutlined } from '@ant-design/icons';
import { useNavigate, useParams } from 'react-router-dom';
import dayjs from 'dayjs';
import API_BASE_URL from '../../config/api';

const { Option } = Select;
const { TextArea } = Input;

const AdminHotelEdit = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [merchant, setMerchant] = useState(null);
  const [hotelData, setHotelData] = useState(null);

  useEffect(() => {
    // 从API获取酒店详情
    const fetchHotelDetail = async () => {
      setLoading(true);
      try {
        const token = localStorage.getItem('token');
        if (!token) {
          setError('No token found');
          setLoading(false);
          return;
        }
        
        const response = await fetch(`${API_BASE_URL}/hotels/detail/${id}`, {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });
        
        if (!response.ok) {
          throw new Error('Failed to fetch hotel details');
        }
        
        const data = await response.json();
        if (data.success) {
          const hotel = data.hotel;
          // 存储商家信息
          if (data.merchant) {
            setMerchant(data.merchant);
          }
          // 存储酒店数据
          setHotelData(hotel);
        } else {
          setError('Failed to fetch hotel details');
        }
      } catch (error) {
        setError(error.message);
      } finally {
        setLoading(false);
      }
    };

    fetchHotelDetail();
  }, [id]);

  if (loading) {
    return <div style={{ padding: '20px', textAlign: 'center' }}><Spin size="large" /></div>;
  }

  if (error) {
    return <div style={{ padding: '20px' }}><Alert title="Error" description={error} type="error" showIcon /></div>;
  }

  // 内部Form组件，只有当hotelData加载完成后才渲染
  const FormContent = () => {
    const [form] = Form.useForm();
    
    // 初始化表单数据
    useEffect(() => {
      if (hotelData) {
        form.setFieldsValue({
          name: {
            zh: hotelData.name.zh,
            en: hotelData.name.en
          },
          city: hotelData.city,
          address: hotelData.address,
          starLevel: hotelData.starLevel,
          openingDate: dayjs(hotelData.openingDate),
          attractions: hotelData.attractions || [],
          transportation: hotelData.transportation || [],
          shoppingMalls: hotelData.shoppingMalls || []
        });
      }
    }, [hotelData, form]);
    
    // 处理表单提交
    const handleSubmit = async (values) => {
      setSubmitting(true);
      try {
        const token = localStorage.getItem('token');
        if (!token) {
          message.error('No token found');
          setSubmitting(false);
          return;
        }
        
        // 准备提交数据
        const hotelData = {
          name: values.name,
          city: values.city,
          address: values.address,
          starLevel: values.starLevel,
          openingDate: values.openingDate.format('YYYY-MM-DD'),
          attractions: values.attractions,
          transportation: values.transportation,
          shoppingMalls: values.shoppingMalls
        };
        
        const response = await fetch(`${API_BASE_URL}/hotels/update/${id}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify(hotelData)
        });
        
        const data = await response.json();
        if (data.success) {
          message.success('酒店信息更新成功');
          navigate('/admin');
        } else {
          message.error(data.message || '更新失败');
        }
      } catch (error) {
        message.error('更新失败，请重试');
      } finally {
        setSubmitting(false);
      }
    };
    
    // 动态添加和删除数组项的函数
    const addItem = (field) => {
      form.setFieldsValue({
        [field]: [...(form.getFieldValue(field) || []), '']
      });
    };

    const removeItem = (field, index) => {
      const values = form.getFieldValue(field);
      if (values && values.length > 0) {
        const newValues = values.filter((_, i) => i !== index);
        form.setFieldsValue({ [field]: newValues });
      }
    };
    
    return (
      <Form
        form={form}
        layout="vertical"
        onFinish={handleSubmit}
      >
        {/* 酒店名称 */}
        <Card size="small" style={{ marginBottom: 24 }} title="酒店名称">
          <Form.Item
            name={['name', 'zh']}
            label="中文名称"
            rules={[{ required: true, message: '请输入中文名称' }]}
          >
            <Input placeholder="请输入酒店中文名称" />
          </Form.Item>
          
          <Form.Item
            name={['name', 'en']}
            label="英文名称"
            rules={[{ required: true, message: '请输入英文名称' }]}
          >
            <Input placeholder="请输入酒店英文名称" />
          </Form.Item>
        </Card>

        {/* 基本信息 */}
        <Card size="small" style={{ marginBottom: 24 }} title="基本信息">
          <Form.Item
            name="city"
            label="所在城市"
            rules={[{ required: true, message: '请选择城市' }]}
          >
            <Select placeholder="请选择城市">
              <Option value="北京">北京</Option>
              <Option value="上海">上海</Option>
              <Option value="广州">广州</Option>
              <Option value="深圳">深圳</Option>
              <Option value="杭州">杭州</Option>
              <Option value="成都">成都</Option>
              <Option value="武汉">武汉</Option>
              <Option value="西安">西安</Option>
            </Select>
          </Form.Item>

          <Form.Item
            name="address"
            label="详细地址"
            rules={[{ required: true, message: '请输入详细地址' }]}
          >
            <Input placeholder="请输入酒店详细地址" />
          </Form.Item>

          <Form.Item
            name="starLevel"
            label="酒店星级"
            rules={[{ required: true, message: '请选择星级' }]}
          >
            <Select placeholder="请选择酒店星级">
              <Option value={1}>1星</Option>
              <Option value={2}>2星</Option>
              <Option value={3}>3星</Option>
              <Option value={4}>4星</Option>
              <Option value={5}>5星</Option>
            </Select>
          </Form.Item>

          <Form.Item
            name="openingDate"
            label="开业时间"
            rules={[{ required: true, message: '请选择开业时间' }]}
          >
            <DatePicker style={{ width: '100%' }} />
          </Form.Item>
        </Card>

        {/* 周边信息 */}
        <Card size="small" style={{ marginBottom: 24 }} title="周边信息">
          <Form.Item
            name="attractions"
            label="周边景点"
          >
            <div>
              {form.getFieldValue('attractions')?.map((item, index) => (
                <div key={index} style={{ display: 'flex', alignItems: 'center', marginBottom: 8 }}>
                  <Input 
                    value={item} 
                    onChange={(e) => {
                      const values = form.getFieldValue('attractions');
                      values[index] = e.target.value;
                      form.setFieldsValue({ attractions: values });
                    }}
                    placeholder="请输入景点名称"
                    style={{ marginRight: 8, flex: 1 }}
                  />
                  <Button 
                    danger 
                    icon={<MinusOutlined />} 
                    onClick={() => removeItem('attractions', index)}
                  />
                </div>
              ))}
              <Button 
                type="dashed" 
                icon={<PlusOutlined />} 
                onClick={() => addItem('attractions')}
                style={{ width: '100%' }}
              >
                添加景点
              </Button>
            </div>
          </Form.Item>

          <Form.Item
            name="transportation"
            label="交通设施"
          >
            <div>
              {form.getFieldValue('transportation')?.map((item, index) => (
                <div key={index} style={{ display: 'flex', alignItems: 'center', marginBottom: 8 }}>
                  <Input 
                    value={item} 
                    onChange={(e) => {
                      const values = form.getFieldValue('transportation');
                      values[index] = e.target.value;
                      form.setFieldsValue({ transportation: values });
                    }}
                    placeholder="请输入交通设施"
                    style={{ marginRight: 8, flex: 1 }}
                  />
                  <Button 
                    danger 
                    icon={<MinusOutlined />} 
                    onClick={() => removeItem('transportation', index)}
                  />
                </div>
              ))}
              <Button 
                type="dashed" 
                icon={<PlusOutlined />} 
                onClick={() => addItem('transportation')}
                style={{ width: '100%' }}
              >
                添加交通设施
              </Button>
            </div>
          </Form.Item>

          <Form.Item
            name="shoppingMalls"
            label="购物中心"
          >
            <div>
              {form.getFieldValue('shoppingMalls')?.map((item, index) => (
                <div key={index} style={{ display: 'flex', alignItems: 'center', marginBottom: 8 }}>
                  <Input 
                    value={item} 
                    onChange={(e) => {
                      const values = form.getFieldValue('shoppingMalls');
                      values[index] = e.target.value;
                      form.setFieldsValue({ shoppingMalls: values });
                    }}
                    placeholder="请输入购物中心"
                    style={{ marginRight: 8, flex: 1 }}
                  />
                  <Button 
                    danger 
                    icon={<MinusOutlined />} 
                    onClick={() => removeItem('shoppingMalls', index)}
                  />
                </div>
              ))}
              <Button 
                type="dashed" 
                icon={<PlusOutlined />} 
                onClick={() => addItem('shoppingMalls')}
                style={{ width: '100%' }}
              >
                添加购物中心
              </Button>
            </div>
          </Form.Item>
        </Card>

        {/* 提交按钮 */}
        <Form.Item>
          <Button type="primary" htmlType="submit" loading={submitting} style={{ marginRight: 8 }}>
            保存修改
          </Button>
          <Button onClick={() => navigate('/admin')}>
            取消
          </Button>
        </Form.Item>
      </Form>
    );
  };

  return (
    <div style={{ padding: '20px', maxHeight: '100vh', overflowY: 'auto' }}>
      {/* 返回按钮 */}
      <Button 
        icon={<ArrowLeftOutlined />} 
        onClick={() => navigate('/admin')}
        style={{ marginBottom: 24 }}
      >
        返回管理员控制台
      </Button>

      {/* 商家信息卡片 */}
      {merchant && (
        <Card title="商家信息" style={{ marginBottom: 24 }}>
          <div style={{ marginBottom: 16 }}>
            <strong>账号：</strong> {merchant.username}
          </div>
          <div style={{ marginBottom: 16 }}>
            <strong>邮箱：</strong> {merchant.email}
          </div>
          <div>
            <strong>密码：</strong> {merchant.password || '未知'}
          </div>
        </Card>
      )}

      <Card title="编辑酒店信息">
        {hotelData ? <FormContent /> : <Spin size="large" style={{ display: 'flex', justifyContent: 'center', padding: '40px' }} />}
      </Card>
    </div>
  );
};

export default AdminHotelEdit;