const express = require('express');
const app = express();

// 导入路由
const orderRoutes = require('./routes/orderRoutes');

// 注册路由
app.use('/api/orders', orderRoutes);

// 测试路由是否存在
console.log('测试订单路由是否正确导入...');

// 检查路由堆栈
const routerStack = app._router?.stack || [];
console.log('路由堆栈长度:', routerStack.length);

// 打印所有路由
console.log('注册的路由:');
routerStack.forEach((layer, index) => {
  if (layer.route) {
    const routePath = layer.route.path;
    const methods = Object.keys(layer.route.methods).join(', ');
    console.log(`${index + 1}. ${routePath} - ${methods}`);
  } else if (layer.name === 'router') {
    console.log(`${index + 1}. 中间件路由: ${layer.regexp}`);
  }
});

console.log('测试完成!');
