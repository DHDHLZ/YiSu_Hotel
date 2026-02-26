const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');
const bcrypt = require('bcrypt');

const User = sequelize.define('User', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  username: {
    type: DataTypes.STRING(50),
    allowNull: false,
    unique: true
  },
  email: {
    type: DataTypes.STRING(100),
    allowNull: false,
    unique: true,
    validate: {
      isEmail: true
    }
  },
  password: {
    type: DataTypes.STRING(100),
    allowNull: false
  },
  role: {
    type: DataTypes.ENUM('admin', 'merchant', 'customer'),
    allowNull: false
  },
  loginAttempts: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  lockUntil: {
    type: DataTypes.DATE
  },
  createdAt: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  },
  updatedAt: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  }
}, {
  tableName: 'users',
  hooks: {
    // 在创建用户前加密密码
    beforeCreate: async (user) => {
      if (user.password) {
        const salt = await bcrypt.genSalt(10);
        user.password = await bcrypt.hash(user.password, salt);
      }
    },
    // 在更新用户前加密密码
    beforeUpdate: async (user) => {
      if (user.changed('password')) {
        const salt = await bcrypt.genSalt(10);
        user.password = await bcrypt.hash(user.password, salt);
      }
    }
  }
});

// 添加密码验证方法
User.prototype.matchPassword = async function(password) {
  return await bcrypt.compare(password, this.password);
};

// 检查账号是否被锁定
User.prototype.isLocked = function() {
  // 如果没有锁定时间，返回false
  if (!this.lockUntil) return false;
  
  // 检查锁定时间是否在当前时间之后
  return new Date() < this.lockUntil;
};

// 增加登录尝试次数
User.prototype.incrementLoginAttempts = async function() {
  // 如果锁定时间已过，重置登录尝试次数
  if (this.isLocked() && new Date() > this.lockUntil) {
    return await this.update({
      loginAttempts: 1,
      lockUntil: null
    });
  }
  
  // 计算新的登录尝试次数
  const attempts = this.loginAttempts + 1;
  
  // 如果登录尝试次数达到5次，锁定账号1分钟
  if (attempts >= 5) {
    const lockUntil = new Date();
    lockUntil.setMinutes(lockUntil.getMinutes() + 1);
    
    return await this.update({
      loginAttempts: 0,
      lockUntil: lockUntil
    });
  }
  
  // 否则只是增加登录尝试次数
  return await this.update({
    loginAttempts: attempts
  });
};

// 重置登录尝试次数
User.prototype.resetLoginAttempts = async function() {
  return await this.update({
    loginAttempts: 0,
    lockUntil: null
  });
};

module.exports = User;
