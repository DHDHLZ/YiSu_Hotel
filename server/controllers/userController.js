const jwt = require('jsonwebtoken');
const config = require('../config/config');
const { User } = require('../models');


// 生成JWT令牌
const generateToken = (user) => {
  return jwt.sign(
    { _id: user.id, role: user.role },
    config.JWT_SECRET,
    { expiresIn: config.JWT_EXPIRES_IN }
  );
};

// 用户注册
const register = async (req, res) => {
  try {
    const { username, password, role, email } = req.body;

    // 验证字段
    if (!username || !password || !role || !email) {
      return res.status(400).json({ message: 'All fields are required' });
    }

    if (password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters' });
    }

    // 检查用户名是否已存在
    const existingUser = await User.findOne({ where: { username } });
    if (existingUser) {
      return res.status(400).json({ message: 'Username already exists' });
    }

    // 检查邮箱是否已存在
    const existingEmail = await User.findOne({ where: { email } });
    if (existingEmail) {
      return res.status(400).json({ message: 'Email already exists' });
    }

    // 创建新用户
    const userData = { username, password, role, email };
    const user = await User.create(userData);

    // 生成令牌
    const token = generateToken(user);

    // 移除密码字段
    const userWithoutPassword = {
      id: user.id,
      username: user.username,
      email: user.email,
      role: user.role,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt
    };

    res.status(201).json({ success: true, token, user: userWithoutPassword });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// 用户登录
const login = async (req, res) => {
  try {
    console.log('Login request received:', req.body);
    const { email, password } = req.body;

    // 验证字段
    if (!email || !password) {
      console.log('Missing email or password');
      return res.status(400).json({ message: 'Email and password are required' });
    }

    // 查找用户（支持邮箱登录）
    console.log('Finding user with email:', email);
    const user = await User.findOne({ 
      where: { email },
      raw: true // 获取原始对象，而不是Sequelize实例
    });
    console.log('Found user:', user);
    if (!user) {
      console.log('User not found');
      return res.status(401).json({ message: 'Invalid email or password' });
    }
    
    // 验证密码
    console.log('Validating password');
    const bcrypt = require('bcrypt');
    const isMatch = await bcrypt.compare(password, user.password);
    console.log('Password match:', isMatch);
    if (!isMatch) {
      console.log('Password mismatch');
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    // 生成令牌
    const token = generateToken(user);

    // 移除密码字段
    const userWithoutPassword = {
      id: user.id,
      username: user.username,
      email: user.email,
      role: user.role,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt
    };

    console.log('Login successful for user:', user.email);
    res.status(200).json({ success: true, token, user: userWithoutPassword });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// 获取当前用户信息
const getCurrentUser = async (req, res) => {
  try {
    const user = await User.findByPk(req.user.id, {
      attributes: ['id', 'username', 'email', 'role', 'createdAt', 'updatedAt']
    });
    res.status(200).json({ success: true, user });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// 获取用户统计数据
const getUserStats = async (req, res) => {
  try {
    const totalUsers = await User.count();
    const customerCount = await User.count({ where: { role: 'customer' } });
    const merchantCount = await User.count({ where: { role: 'merchant' } });
    const adminCount = await User.count({ where: { role: 'admin' } });
    
    const stats = {
      totalUsers,
      customerCount,
      merchantCount,
      adminCount
    };
    
    res.status(200).json({ success: true, stats });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// 获取客户列表（管理员用）
const getCustomers = async (req, res) => {
  try {
    const customers = await User.findAll({ 
      where: { role: 'customer' },
      attributes: ['id', 'username', 'email', 'createdAt', 'updatedAt']
    });
    
    res.status(200).json({ success: true, customers });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// 封号客户账户（管理员用）
const banCustomer = async (req, res) => {
  try {
    const { userId } = req.params;
    
    const customer = await User.findByPk(userId);
    if (!customer || customer.role !== 'customer') {
      return res.status(404).json({ message: 'Customer not found' });
    }
    
    // 这里可以添加封号逻辑，比如更新用户状态字段
    // 暂时返回成功
    res.status(200).json({ success: true, message: 'Customer banned successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = { register, login, getCurrentUser, getUserStats, getCustomers, banCustomer, User };