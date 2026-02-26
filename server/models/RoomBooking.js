const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const RoomBooking = sequelize.define('RoomBooking', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  orderId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'orders',
      key: 'id'
    }
  },
  roomTypeId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'room_types',
      key: 'id'
    }
  },
  date: {
    type: DataTypes.DATEONLY,
    allowNull: false
  },
  status: {
    type: DataTypes.ENUM('reserved', 'checked_in', 'checked_out', 'cancelled'),
    allowNull: false,
    defaultValue: 'reserved'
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
  tableName: 'room_bookings',
  indexes: [
    {
      unique: true,
      fields: ['roomTypeId', 'date']
    }
  ]
});

module.exports = RoomBooking;
