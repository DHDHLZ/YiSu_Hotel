const express = require('express');
const cors = require('cors');

const app = express();
const PORT = 3003;

// 中间件
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 订单状态更新路由
app.put('/api/orders/:id/status', (req, res) => {
  console.log('=== 收到订单状态更新请求 ===');
  console.log('Request params:', req.params);
  console.log('Request body:', req.body);
  console.log('Request path:', req.path);
  console.log('Request method:', req.method);
  console.log('Request headers:', req.headers);
  
  try {
    const { id } = req.params;
    const { status } = req.body;
    
    console.log('Order ID:', id);
    console.log('Status:', status);
    
    // 简单验证
    if (!id || !status) {
      console.log('缺少必要参数');
      return res.status(400).json({ error: 'Missing required parameters' });
    }
    
    // 直接返回成功响应
    console.log('返回成功响应');
    res.json({ 
      message: 'Order status updated successfully',
      order: {
        id: id,
        status: status
      }
    });
    
    console.log('=== 请求处理完成 ===');
  } catch (error) {
    console.error('=== 更新订单状态失败 ===');
    console.error('错误类型:', error.name);
    console.error('错误消息:', error.message);
    console.error('错误堆栈:', error.stack);
    res.status(500).json({ 
      error: 'Server error', 
      message: error.message,
      stack: error.stack
    });
  }
});

// 根路由
app.get('/', (req, res) => {
  res.json({ 
    message: 'Standalone test server is running',
    endpoints: {
      updateOrderStatus: 'PUT /api/orders/:id/status'
    }
  });
});

// 404路由
app.use((req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

// 错误处理中间件
app.use((err, req, res, next) => {
  console.error('Error caught by middleware:', err);
  console.error('Error stack:', err.stack);
  res.status(500).json({ 
    error: 'Server error', 
    message: err.message,
    stack: err.stack
  });
});

// 启动服务器
app.listen(PORT, '0.0.0.0', () => {
  console.log(`Standalone test server is running on port ${PORT}`);
  console.log(`Order status update endpoint: http://localhost:${PORT}/api/orders/:id/status`);
  console.log(`Root endpoint: http://localhost:${PORT}/`);
});
