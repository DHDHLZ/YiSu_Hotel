const jwt = require('jsonwebtoken');
const config = require('../config/config');
const { User } = require('../models');

const auth = async (req, res, next) => {
  try {
    console.log('=== 认证中间件 ===');
    console.log('请求路径:', req.path);
    console.log('请求方法:', req.method);
    
    // 检查Authorization header是否存在
    const authHeader = req.header('Authorization');
    console.log('Authorization Header:', authHeader);
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      console.log('认证失败: 没有有效的Authorization header');
      return res.status(401).json({ message: 'Please authenticate' });
    }

    const token = authHeader.replace('Bearer ', '');
    console.log('提取的Token:', token);
    
    const decoded = jwt.verify(token, config.JWT_SECRET);
    console.log('解码后的Token:', decoded);
    
    const user = await User.findByPk(decoded._id);
    console.log('找到的用户:', user ? { id: user.id, email: user.email, role: user.role } : '用户不存在');

    if (!user) {
      console.log('认证失败: 用户不存在');
      return res.status(401).json({ message: 'User not found' });
    }

    req.token = token;
    req.user = user;
    console.log('认证成功:', user.email);
    next();
  } catch (error) {
    console.log('认证错误:', error.message);
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({ message: 'Invalid token' });
    } else if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ message: 'Token expired' });
    }
    res.status(401).json({ message: 'Please authenticate' });
  }
};

const adminAuth = (req, res, next) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Access denied. Admin required.' });
  }
  next();
};

const merchantAuth = (req, res, next) => {
  if (req.user.role !== 'merchant' && req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Access denied. Merchant or Admin required.' });
  }
  next();
};

module.exports = { auth, adminAuth, merchantAuth };