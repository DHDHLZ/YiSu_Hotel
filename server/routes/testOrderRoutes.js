const express = require('express');
const router = express.Router();
const { updateOrderStatus, testFunction } = require('../controllers/orderController');

// 测试路由
router.get('/test', testFunction);

// 更新订单状态（无认证中间件）
router.put('/:id/status', updateOrderStatus);

module.exports = router;
