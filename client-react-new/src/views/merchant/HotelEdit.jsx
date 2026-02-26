import React, { useState, useEffect } from 'react';
import { Card, Form, Input, Select, DatePicker, Upload, Button, message, Spin, Alert, Space } from 'antd';
import { ArrowLeftOutlined, PlusOutlined, MinusOutlined, DeleteOutlined } from '@ant-design/icons';
import { useNavigate, useParams } from 'react-router-dom';
import dayjs from 'dayjs';
import API_BASE_URL from '../../config/api';

const { Option } = Select;
const { TextArea } = Input;

const MerchantHotelEdit = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [images, setImages] = useState([]);
  const [uploading, setUploading] = useState(false);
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
        
        console.log('=== 获取酒店详情 ===');
        console.log('酒店ID:', id);
        console.log('Token:', token);
        console.log('API地址:', `${API_BASE_URL}/hotels/detail/${id}`);
        
        const response = await fetch(`${API_BASE_URL}/hotels/detail/${id}`, {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });
        
        console.log('响应状态:', response.status);
        console.log('响应状态文本:', response.statusText);
        
        if (!response.ok) {
          const errorText = await response.text();
          console.error('响应错误:', errorText);
          throw new Error(`Failed to fetch hotel details: ${response.status} ${response.statusText}`);
        }
        
        const data = await response.json();
        console.log('响应数据:', data);
        
        if (data.success) {
          const hotel = data.hotel;
          // 存储酒店数据
          setHotelData(hotel);
          // 设置图片数据
          setImages(hotel.images || []);
        } else {
          console.error('API错误:', data.message);
          setError('Failed to fetch hotel details');
        }
      } catch (error) {
        console.error('获取酒店详情错误:', error);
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
  const FormContent = ({ id, images, setImages, uploading, setUploading }) => {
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
          tags: hotelData.tags || [],
          attractions: hotelData.attractions || [],
          transportation: hotelData.transportation || [],
          shoppingMalls: hotelData.shoppingMalls || []
        });
      }
    }, [hotelData, form]);
    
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
          tags: values.tags,
          attractions: values.attractions,
          transportation: values.transportation,
          shoppingMalls: values.shoppingMalls,
          images: images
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
          navigate(`/merchant/hotel/${id}`);
        } else {
          message.error(data.message || '更新失败');
        }
      } catch (error) {
        message.error('更新失败，请重试');
      } finally {
        setSubmitting(false);
      }
    };
    
    return (
      <Form
        form={form}
        layout="vertical"
        onFinish={handleSubmit}
      >
          {/* 酒店名称 */}
          <Card size="small" className="form-section-card" title="酒店名称">
            <Form.Item
              name={['name', 'zh']}
              label="中文名称"
              rules={[{ required: true, message: '请输入中文名称' }]}
            >
              <Input placeholder="请输入酒店中文名称" className="form-input" />
            </Form.Item>
            
            <Form.Item
              name={['name', 'en']}
              label="英文名称"
              rules={[{ required: true, message: '请输入英文名称' }]}
            >
              <Input placeholder="请输入酒店英文名称" className="form-input" />
            </Form.Item>
          </Card>

          {/* 基本信息 */}
          <Card size="small" className="form-section-card" title="基本信息">
            <Form.Item
              name="city"
              label="所在城市"
              rules={[{ required: true, message: '请选择城市' }]}
            >
              <Select placeholder="请选择城市" className="form-select">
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
              <Input placeholder="请输入酒店详细地址" className="form-input" />
            </Form.Item>

            <Form.Item
              name="starLevel"
              label="酒店星级"
              rules={[{ required: true, message: '请选择星级' }]}
            >
              <Select placeholder="请选择酒店星级" className="form-select">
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
              <DatePicker style={{ width: '100%' }} className="form-datepicker" />
            </Form.Item>
          </Card>

          {/* 酒店标签 */}
          <Card size="small" className="form-section-card" title="酒店标签">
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
          <Card size="small" className="form-section-card" title="周边信息">
            <Form.List
              name="attractions"
              initialValue={[]}
            >
              {(fields, { add, remove }) => (
                <>
                  {fields.map((field, index) => (
                    <div key={field.key} className="form-list-item">
                      <Form.Item
                        label={index === 0 ? '周边景点' : ''}
                        name={field.name}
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
                  ))}
                  {fields.length === 0 && (
                    <Button 
                      type="dashed" 
                      icon={<PlusOutlined />} 
                      onClick={() => add('')}
                      className="add-btn"
                    >
                      添加周边景点
                    </Button>
                  )}
                  {fields.length > 0 && (
                    <Button 
                      type="dashed" 
                      icon={<PlusOutlined />} 
                      onClick={() => add('')}
                      className="add-btn"
                    >
                      添加景点
                    </Button>
                  )}
                </>
              )}
            </Form.List>

            <Form.List
              name="transportation"
              initialValue={[]}
            >
              {(fields, { add, remove }) => (
                <>
                  {fields.map((field, index) => (
                    <div key={field.key} className="form-list-item">
                      <Form.Item
                        label={index === 0 ? '交通设施' : ''}
                        name={field.name}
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
                  ))}
                  {fields.length === 0 && (
                    <Button 
                      type="dashed" 
                      icon={<PlusOutlined />} 
                      onClick={() => add('')}
                      className="add-btn"
                    >
                      添加交通设施
                    </Button>
                  )}
                  {fields.length > 0 && (
                    <Button 
                      type="dashed" 
                      icon={<PlusOutlined />} 
                      onClick={() => add('')}
                      className="add-btn"
                    >
                      添加交通设施
                    </Button>
                  )}
                </>
              )}
            </Form.List>

            <Form.List
              name="shoppingMalls"
              initialValue={[]}
            >
              {(fields, { add, remove }) => (
                <>
                  {fields.map((field, index) => (
                    <div key={field.key} className="form-list-item">
                      <Form.Item
                        label={index === 0 ? '购物中心' : ''}
                        name={field.name}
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
                  ))}
                  {fields.length === 0 && (
                    <Button 
                      type="dashed" 
                      icon={<PlusOutlined />} 
                      onClick={() => add('')}
                      className="add-btn"
                    >
                      添加购物中心
                    </Button>
                  )}
                  {fields.length > 0 && (
                    <Button 
                      type="dashed" 
                      icon={<PlusOutlined />} 
                      onClick={() => add('')}
                      className="add-btn"
                    >
                      添加购物中心
                    </Button>
                  )}
                </>
              )}
            </Form.List>
          </Card>

          {/* 酒店图片 */}
          <Card size="small" className="form-section-card" title="酒店图片">
            {images.length > 0 && (
              <div className="existing-images">
                <h4 className="section-title">现有图片</h4>
                <div className="images-grid">
                  {images.map((image, index) => (
                    <div key={index} className="image-item">
                      <img 
                        src={image} 
                        alt={`Hotel image ${index + 1}`} 
                        className="hotel-image"
                      />
                      <Button
                        danger
                        icon={<DeleteOutlined />}
                        size="small"
                        className="delete-image-btn"
                        onClick={() => {
                          const newImages = [...images];
                          newImages.splice(index, 1);
                          setImages(newImages);
                        }}
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}
            
            <div className="upload-section">
              <h4 className="section-title">{images.length > 0 ? '上传新图片' : '上传图片'}</h4>
              <Upload
                name="image"
                action={`${API_BASE_URL}/hotels/upload-image`}
                method="post"
                headers={{
                  Authorization: `Bearer ${localStorage.getItem('token')}`
                }}
                data={{ hotelId: id }}
                listType="picture-card"
                className="image-upload"
                showUploadList={false}
                accept="image/*"
                beforeUpload={(file) => {
                  setUploading(true);
                  console.log('Uploading file:', file);
                  // 检查文件大小
                  if (file.size > 10 * 1024 * 1024) {
                    message.error('文件大小不能超过10MB');
                    setUploading(false);
                    return false;
                  }
                  return true;
                }}
                onChange={(info) => {
                  console.log('Upload change:', info);
                  if (info.file.status === 'done') {
                    console.log('Upload response:', info.file.response);
                    if (info.file.response && info.file.response.success) {
                      setImages([...images, info.file.response.imageUrl]);
                      message.success('图片上传成功');
                    } else {
                      message.error('图片上传失败: ' + (info.file.response?.message || '未知错误'));
                    }
                  } else if (info.file.status === 'error') {
                    console.log('Upload error:', info.file.error);
                    message.error('图片上传失败: ' + (info.file.error?.message || '网络错误'));
                  }
                  setUploading(false);
                }}
              >
                <Button loading={uploading} icon={<PlusOutlined />} className="upload-btn">
                  上传图片
                </Button>
              </Upload>
              <p className="upload-tip">
                支持 JPG、PNG、GIF、WEBP、BMP 格式，单张图片不超过 10MB
              </p>
            </div>
          </Card>

          {/* 提交按钮 */}
          <Form.Item>
            <Space className="form-actions" orientation="horizontal">
              <Button type="primary" htmlType="submit" loading={submitting} className="form-btn primary">
                保存修改
              </Button>
              <Button onClick={() => navigate(`/merchant/hotel/${id}`)} className="form-btn">
                取消
              </Button>
            </Space>
          </Form.Item>
        </Form>
      );
    };
  
  return (
    <div className="hotel-edit-container animate-fade-in">
      {/* 返回按钮 */}
      <Button 
        icon={<ArrowLeftOutlined />} 
        onClick={() => navigate(`/merchant/hotel/${id}`)}
        className="back-btn"
      >
        返回酒店详情
      </Button>

      <Card title="编辑酒店信息" className="edit-form-card">
        {hotelData ? <FormContent id={id} images={images} setImages={setImages} uploading={uploading} setUploading={setUploading} /> : <Spin size="large" style={{ display: 'flex', justifyContent: 'center', padding: '40px' }} />}
      </Card>
    </div>
  );
};

export default MerchantHotelEdit;