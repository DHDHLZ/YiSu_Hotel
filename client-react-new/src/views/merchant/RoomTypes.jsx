import React, { useState, useEffect } from 'react';
import { Card, Button, Table, Form, Input, InputNumber, Modal, message, Spin, Space, Tag } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined, ArrowLeftOutlined } from '@ant-design/icons';
import { useNavigate, useParams } from 'react-router-dom';
import { createRoomType, updateRoomType, deleteRoomType, getHotelRoomTypes } from '../../services/roomType';

const { TextArea } = Input;

const RoomTypes = () => {
  const navigate = useNavigate();
  const { hotelId } = useParams();
  const [roomTypes, setRoomTypes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingRoomType, setEditingRoomType] = useState(null);

  useEffect(() => {
    fetchRoomTypes();
  }, [hotelId]);

  const fetchRoomTypes = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await getHotelRoomTypes(hotelId, token);
      console.log('获取到的房型列表:', response);
      // 确保 roomTypes 是一个数组
      setRoomTypes(Array.isArray(response) ? response : []);
    } catch (error) {
      console.error('获取房型失败:', error);
      message.error('获取房型失败');
      // 在获取失败时，确保 roomTypes 是一个空数组
      setRoomTypes([]);
    } finally {
      setLoading(false);
    }
  };

  const handleAddRoomType = () => {
    setEditingRoomType(null);
    setModalVisible(true);
  };

  const handleEditRoomType = (roomType) => {
    setEditingRoomType(roomType);
    setModalVisible(true);
  };

  const handleDeleteRoomType = async (id) => {
    if (window.confirm('确定要删除这个房型吗？')) {
      try {
        const token = localStorage.getItem('token');
        await deleteRoomType(id, token);
        message.success('删除成功');
        fetchRoomTypes();
      } catch (error) {
        message.error('删除失败');
      }
    }
  };

  const columns = [
    {
      title: '房型',
      dataIndex: 'name',
      key: 'name',
      width: 150,
    },
    {
      title: '现价',
      dataIndex: 'price',
      key: 'price',
      width: 120,
      render: (price) => `$${price}`,
    },
    {
      title: '房间数量',
      dataIndex: 'roomCount',
      key: 'roomCount',
      width: 100,
      render: (roomCount) => `${roomCount}间`,
    },
    {
      title: '操作',
      key: 'action',
      width: 200,
      render: (_, record) => (
        <Space size="middle">
          <Button type="primary" onClick={() => navigate(`/merchant/hotel/${hotelId}/room-type/${record.id}`)}>
            立即预定
          </Button>
          <Button icon={<EditOutlined />} onClick={() => handleEditRoomType(record)}>
            编辑
          </Button>
          <Button danger icon={<DeleteOutlined />} onClick={() => handleDeleteRoomType(record.id)}>
            删除
          </Button>
        </Space>
      ),
    },
  ];

  // 内部Form组件，只有当Modal打开时才渲染
  const RoomTypeForm = () => {
    const [form] = Form.useForm();
    
    // 当editingRoomType变化时，设置表单值
    useEffect(() => {
      if (editingRoomType) {
        // 处理设施字段，将数组转换为逗号分隔的字符串
        const roomTypeWithFacilitiesString = {
          ...editingRoomType,
          facilities: Array.isArray(editingRoomType.facilities) ? editingRoomType.facilities.join(', ') : editingRoomType.facilities
        };
        form.setFieldsValue(roomTypeWithFacilitiesString);
      } else {
        form.resetFields();
      }
    }, [editingRoomType, form]);
    
    const handleSubmit = async (values) => {
      try {
        const token = localStorage.getItem('token');
        // 处理设施字段，将字符串转换为数组
        const facilitiesArray = typeof values.facilities === 'string' 
          ? values.facilities.split(',').map(item => item.trim()).filter(item => item)
          : values.facilities || [];
        
        // 确保roomCount是数字类型
        const roomCount = typeof values.roomCount === 'number' 
          ? values.roomCount 
          : parseInt(values.roomCount) || 1;
        
        const roomTypeData = {
          ...values,
          facilities: facilitiesArray,
          hotelId: parseInt(hotelId),
          roomCount: roomCount
        };

        console.log('提交的房间类型数据:', roomTypeData);

        if (editingRoomType) {
          const updatedRoomType = await updateRoomType(editingRoomType.id, roomTypeData, token);
          console.log('更新后的房间类型:', updatedRoomType);
          message.success('更新成功');
        } else {
          const createdRoomType = await createRoomType(roomTypeData, token);
          console.log('创建的房间类型:', createdRoomType);
          message.success('创建成功');
        }

        // 强制重新获取房型列表，确保数据更新
        await fetchRoomTypes();
        console.log('重新获取房型列表完成');
        
        setModalVisible(false);
      } catch (error) {
        console.error('提交失败:', error);
        message.error(editingRoomType ? '更新失败' : '创建失败');
      }
    };
    
    return (
      <Form
        form={form}
        layout="vertical"
        onFinish={handleSubmit}
      >
        <Form.Item
          name="name"
          label="房型名称"
          rules={[{ required: true, message: '请输入房型名称' }]}
        >
          <Input placeholder="请输入房型名称" className="form-input" />
        </Form.Item>

        <Form.Item
          name="price"
          label="价格"
          rules={[{ required: true, message: '请输入价格' }]}
        >
          <InputNumber
            style={{ width: '100%' }}
            placeholder="请输入价格"
            min={0}
            step={10}
            formatter={(value) => `$ ${value}`}
            parser={(value) => value.replace(/^\$\s*/, '')}
            className="form-input"
          />
        </Form.Item>

        <Form.Item
          name="originalPrice"
          label="原价"
          rules={[{ required: true, message: '请输入原价' }]}
        >
          <InputNumber
            style={{ width: '100%' }}
            placeholder="请输入原价"
            min={0}
            step={10}
            formatter={(value) => `$ ${value}`}
            parser={(value) => value.replace(/^\$\s*/, '')}
            className="form-input"
          />
        </Form.Item>

        <Form.Item
          name="description"
          label="描述"
        >
          <TextArea rows={4} placeholder="请输入房型描述" className="form-textarea" />
        </Form.Item>

        <Form.Item
          name="facilities"
          label="设施"
        >
          <Input placeholder="请输入设施，用逗号分隔" className="form-input" />
        </Form.Item>

        <Form.Item
          name="roomCount"
          label="房间数量"
          rules={[{ required: true, message: '请输入房间数量' }]}
        >
          <InputNumber
            style={{ width: '100%' }}
            placeholder="请输入房间数量"
            min={1}
            step={1}
            className="form-input"
          />
        </Form.Item>

        <Form.Item>
          <Space className="form-actions" orientation="horizontal">
            <Button type="primary" htmlType="submit" className="form-btn primary">
              {editingRoomType ? '更新' : '创建'}
            </Button>
            <Button onClick={() => setModalVisible(false)} className="form-btn">
              取消
            </Button>
          </Space>
        </Form.Item>
      </Form>
    );
  };

  return (
    <div className="room-types-container animate-fade-in">
      <Button 
        icon={<ArrowLeftOutlined />} 
        onClick={() => navigate(`/merchant/hotel/${hotelId}`)}
        className="back-btn"
      >
        返回酒店详情
      </Button>

      <Card
        title="房型管理"
        extra={
          <Button type="primary" icon={<PlusOutlined />} onClick={handleAddRoomType} className="add-room-btn">
            添加房型
          </Button>
        }
        className="room-types-card"
      >
        <Spin spinning={loading}>
          <Table
            dataSource={roomTypes}
            columns={columns}
            rowKey="id"
            pagination={{ pageSize: 10 }}
            className="room-types-table"
          />
        </Spin>
      </Card>

      <Modal
        title={editingRoomType ? '编辑房型' : '添加房型'}
        open={modalVisible}
        onCancel={() => setModalVisible(false)}
        footer={null}
        className="room-type-modal"
      >
        <RoomTypeForm />
      </Modal>
    </div>
  );
};

export default RoomTypes;