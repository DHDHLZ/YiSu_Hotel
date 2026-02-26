const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const Hotel = sequelize.define('Hotel', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  name: {
    type: DataTypes.JSON,
    allowNull: false,
    // 存储中文和英文名称 { zh: '酒店名称', en: 'Hotel Name' }
  },
  address: {
    type: DataTypes.STRING(255),
    allowNull: false
  },
  city: {
    type: DataTypes.STRING(50),
    allowNull: false
  },
  starLevel: {
    type: DataTypes.INTEGER,
    allowNull: false,
    validate: {
      min: 1,
      max: 5
    }
  },
  openingDate: {
    type: DataTypes.DATEONLY,
    allowNull: false
  },
  images: {
    type: DataTypes.JSON,
    allowNull: true,
    defaultValue: []
  },
  attractions: {
    type: DataTypes.JSON,
    allowNull: true,
    defaultValue: []
  },
  transportation: {
    type: DataTypes.JSON,
    allowNull: true,
    defaultValue: []
  },
  shoppingMalls: {
    type: DataTypes.JSON,
    allowNull: true,
    defaultValue: []
  },
  tags: {
    type: DataTypes.JSON,
    allowNull: true,
    defaultValue: []
  },
  status: {
    type: DataTypes.ENUM('pending', 'approved', 'rejected', 'offline'),
    defaultValue: 'pending'
  },
  rejectReason: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  rejectedBy: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: {
      model: 'users',
      key: 'id'
    }
  },
  offlineDate: {
    type: DataTypes.DATEONLY,
    allowNull: true
  },
  restoreDate: {
    type: DataTypes.DATEONLY,
    allowNull: true
  },
  createdBy: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'users',
      key: 'id'
    }
  },
  banner: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
    allowNull: false
  },
  bannerOrder: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
    allowNull: false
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
  tableName: 'hotels'
});

module.exports = Hotel;
