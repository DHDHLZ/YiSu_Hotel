const express = require('express');
const router = express.Router();
const { register, login, getCurrentUser, getUserStats, getCustomers, banCustomer } = require('../controllers/userController');
const { auth } = require('../middleware/auth');

// 用户注册
router.post('/register', register);

// 用户登录
router.post('/login', login);

// 获取当前用户信息（需要认证）
router.get('/me', auth, getCurrentUser);

// 获取用户统计数据（需要认证）
router.get('/stats', auth, getUserStats);

// 获取客户列表（需要认证，管理员用）
router.get('/customers', auth, getCustomers);

// 封号客户账户（需要认证，管理员用）
router.put('/customers/:userId/ban', auth, banCustomer);

module.exports = router;