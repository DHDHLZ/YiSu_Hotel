const User = require('./User');
const Hotel = require('./Hotel');
const RoomType = require('./RoomType');
const Discount = require('./Discount');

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

module.exports = {
  User,
  Hotel,
  RoomType,
  Discount
};
