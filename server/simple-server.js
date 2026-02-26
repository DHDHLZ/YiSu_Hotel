const express = require('express');
const cors = require('cors');

const app = express();

// 中间件
app.use(cors());
app.use(express.json());

// 简单的订单状态更新API
app.put('/api/orders/:id/status', (req, res) => {
  console.log('=== 简单服务器：开始更新订单状态 ===');
  console.log('Request params:', req.params);
  console.log('Request body:', req.body);
  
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
  
  console.log('=== 简单服务器：结束更新订单状态 ===');
});

// 测试路由
app.get('/api/orders/test', (req, res) => {
  console.log('=== 简单服务器：测试路由被调用 ===');
  res.json({ message: 'Test route works!' });
  console.log('=== 简单服务器：测试路由结束 ===');
});

// 启动服务器
const PORT = 3002;
app.listen(PORT, () => {
  console.log(`简单服务器运行在端口 ${PORT}`);
});
