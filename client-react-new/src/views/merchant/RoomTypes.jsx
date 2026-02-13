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
  const [form] = Form.useForm();

  useEffect(() => {
    fetchRoomTypes();
  }, [hotelId]);

  const fetchRoomTypes = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await getHotelRoomTypes(hotelId, token);
      setRoomTypes(response);
    } catch (error) {
      message.error('获取房型失败');
    } finally {
      setLoading(false);
    }
  };

  const handleAddRoomType = () => {
    setEditingRoomType(null);
    form.resetFields();
    setModalVisible(true);
  };

  const handleEditRoomType = (roomType) => {
    setEditingRoomType(roomType);
    // 处理设施字段，将数组转换为逗号分隔的字符串
    const roomTypeWithFacilitiesString = {
      ...roomType,
      facilities: Array.isArray(roomType.facilities) ? roomType.facilities.join(', ') : roomType.facilities
    };
    form.setFieldsValue(roomTypeWithFacilitiesString);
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

  const handleSubmit = async (values) => {
    try {
      const token = localStorage.getItem('token');
      // 处理设施字段，将字符串转换为数组
      const facilitiesArray = typeof values.facilities === 'string' 
        ? values.facilities.split(',').map(item => item.trim()).filter(item => item)
        : values.facilities || [];
      
      const roomTypeData = {
        ...values,
        facilities: facilitiesArray,
        hotelId: parseInt(hotelId)
      };

      if (editingRoomType) {
        await updateRoomType(editingRoomType.id, roomTypeData, token);
        message.success('更新成功');
      } else {
        await createRoomType(roomTypeData, token);
        message.success('创建成功');
      }

      setModalVisible(false);
      fetchRoomTypes();
    } catch (error) {
      message.error(editingRoomType ? '更新失败' : '创建失败');
    }
  };

  const columns = [
    {
      title: '房型名称',
      dataIndex: 'name',
      key: 'name',
    },
    {
      title: '价格',
      dataIndex: 'price',
      key: 'price',
      render: (price) => `$${price}`,
    },
    {
      title: '原价',
      dataIndex: 'originalPrice',
      key: 'originalPrice',
      render: (originalPrice) => `$${originalPrice}`,
    },
    {
      title: '设施',
      dataIndex: 'facilities',
      key: 'facilities',
      render: (facilities) => (
        <Space wrap>
          {Array.isArray(facilities) ? facilities.map((facility, index) => (
            <Tag key={index}>{facility}</Tag>
          )) : null}
        </Space>
      ),
    },
    {
      title: '操作',
      key: 'action',
      render: (_, record) => (
        <Space size="middle">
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

  return (
    <div style={{ padding: '20px', maxHeight: '100vh', overflowY: 'auto' }}>
      <Button 
        icon={<ArrowLeftOutlined />} 
        onClick={() => navigate(`/merchant/hotel/${hotelId}`)}
        style={{ marginBottom: 24 }}
      >
        返回酒店详情
      </Button>

      <Card
        title="房型管理"
        extra={
          <Button type="primary" icon={<PlusOutlined />} onClick={handleAddRoomType}>
            添加房型
          </Button>
        }
      >
        <Spin spinning={loading}>
          <Table
            dataSource={roomTypes}
            columns={columns}
            rowKey="id"
            pagination={{ pageSize: 10 }}
          />
        </Spin>
      </Card>

      <Modal
        title={editingRoomType ? '编辑房型' : '添加房型'}
        open={modalVisible}
        onCancel={() => setModalVisible(false)}
        footer={null}
      >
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
            <Input placeholder="请输入房型名称" />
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
            />
          </Form.Item>

          <Form.Item
            name="description"
            label="描述"
          >
            <TextArea rows={4} placeholder="请输入房型描述" />
          </Form.Item>

          <Form.Item
            name="facilities"
            label="设施"
          >
            <Input placeholder="请输入设施，用逗号分隔" />
          </Form.Item>

          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit">
                {editingRoomType ? '更新' : '创建'}
              </Button>
              <Button onClick={() => setModalVisible(false)}>
                取消
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default RoomTypes;