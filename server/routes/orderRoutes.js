const express = require('express');
const router = express.Router();
const { auth } = require('../middleware/auth');
const { checkRoomAvailability, createOrder, getCustomerOrders, getMerchantOrders, getMerchantOrderStats, updateOrderStatus, clearAllOrders, cancelOrder, testFunction } = require('../controllers/orderController');

// 房间可用性检查
router.get('/check-availability', checkRoomAvailability);

// 创建订单（需要认证）
router.post('/', auth, createOrder);

// 获取客户订单（需要认证）
router.get('/customer', auth, getCustomerOrders);

// 获取商家订单和营业额统计（需要认证）
router.get('/merchant/stats', auth, getMerchantOrderStats);

// 获取商家订单（需要认证）
router.get('/merchant', auth, getMerchantOrders);

// 测试路由
router.get('/test', testFunction);

// 更新订单状态（需要认证）
router.put('/:id/status', auth, updateOrderStatus);

// 清空所有订单数据（需要认证）
router.delete('/clear-all', auth, clearAllOrders);

// 取消订单（需要认证）
router.put('/:id/cancel', auth, cancelOrder);

module.exports = router;