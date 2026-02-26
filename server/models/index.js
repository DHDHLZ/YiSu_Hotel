const User = require('./User');
const Hotel = require('./Hotel');
const RoomType = require('./RoomType');
const Discount = require('./Discount');
const Order = require('./Order');
const RoomBooking = require('./RoomBooking');

// 定义关联关系
User.hasMany(Hotel, {
  foreignKey: 'createdBy',
  as: 'hotels'
});

Hotel.belongsTo(User, {
  foreignKey: 'createdBy',
  as: 'creator'
});

Hotel.hasMany(RoomType, {
  foreignKey: 'hotelId',
  as: 'roomTypes'
});

RoomType.belongsTo(Hotel, {
  foreignKey: 'hotelId',
  as: 'hotel'
});

Hotel.hasMany(Discount, {
  foreignKey: 'hotelId',
  as: 'discounts'
});

Discount.belongsTo(Hotel, {
  foreignKey: 'hotelId',
  as: 'hotel'
});

// Order 关联
User.hasMany(Order, {
  foreignKey: 'customerId',
  as: 'orders'
});

Order.belongsTo(User, {
  foreignKey: 'customerId',
  as: 'customer'
});

Hotel.hasMany(Order, {
  foreignKey: 'hotelId',
  as: 'orders'
});

Order.belongsTo(Hotel, {
  foreignKey: 'hotelId',
  as: 'hotel'
});

RoomType.hasMany(Order, {
  foreignKey: 'roomTypeId',
  as: 'orders'
});

Order.belongsTo(RoomType, {
  foreignKey: 'roomTypeId',
  as: 'roomType'
});

// RoomBooking 关联
Order.hasMany(RoomBooking, {
  foreignKey: 'orderId',
  as: 'roomBookings'
});

RoomBooking.belongsTo(Order, {
  foreignKey: 'orderId',
  as: 'order'
});

RoomType.hasMany(RoomBooking, {
  foreignKey: 'roomTypeId',
  as: 'roomBookings'
});

RoomBooking.belongsTo(RoomType, {
  foreignKey: 'roomTypeId',
  as: 'roomType'
});

module.exports = {
  User,
  Hotel,
  RoomType,
  Discount,
  Order,
  RoomBooking
};
