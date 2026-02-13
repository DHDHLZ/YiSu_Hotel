const express = require('express');
const router = express.Router();
const {
  createHotel,
  updateHotel,
  getMerchantHotels,
  getHotelDetail,
  getPendingHotels,
  reviewHotel,
  offlineHotel,
  onlineHotel,
  searchHotels,
  getHotelStats,
  getAllHotels
} = require('../controllers/hotelController');
const {
  createRoomType,
  updateRoomType,
  deleteRoomType,
  getHotelRoomTypes,
  getRoomTypeDetail
} = require('../controllers/roomTypeController');
const {
  createDiscount,
  updateDiscount,
  deleteDiscount,
  getHotelDiscounts
} = require('../controllers/discountController');
const { auth, adminAuth, merchantAuth } = require('../middleware/auth');

// 酒店相关路由
router.post('/create', auth, merchantAuth, createHotel);
router.put('/update/:id', auth, merchantAuth, updateHotel);
router.get('/merchant', auth, merchantAuth, getMerchantHotels);
router.get('/detail/:id', getHotelDetail);
router.get('/search', searchHotels);

// 管理员相关路由
router.get('/', auth, adminAuth, getAllHotels);
router.get('/stats', auth, adminAuth, getHotelStats);
router.get('/pending', auth, adminAuth, getPendingHotels);
router.put('/:id/review', auth, adminAuth, reviewHotel);
router.put('/:id/offline', auth, adminAuth, offlineHotel);
router.put('/:id/online', auth, adminAuth, onlineHotel);

// 房型相关路由
router.post('/room-type/create', auth, merchantAuth, createRoomType);
router.put('/room-type/update/:id', auth, merchantAuth, updateRoomType);
router.delete('/room-type/delete/:id', auth, merchantAuth, deleteRoomType);
router.get('/room-type/hotel/:hotelId', getHotelRoomTypes);
router.get('/room-type/detail/:id', getRoomTypeDetail);

// 折扣相关路由
router.post('/discount/create', auth, merchantAuth, createDiscount);
router.put('/discount/update/:id', auth, merchantAuth, updateDiscount);
router.delete('/discount/delete/:id', auth, merchantAuth, deleteDiscount);
router.get('/discount/hotel/:hotelId', getHotelDiscounts);

module.exports = router;