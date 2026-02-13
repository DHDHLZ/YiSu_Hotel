import React from 'react';
import { createBrowserRouter, RouterProvider } from 'react-router-dom';

// 导入页面组件
import Login from '../views/Login';
import Register from '../views/Register';
import AdminHome from '../views/admin/Home';
import AdminHotelEdit from '../views/admin/HotelEdit';
import CustomerHome from '../views/customer/Home';
import CustomerHotelList from '../views/customer/HotelList';
import CustomerHotelDetail from '../views/customer/HotelDetail';
import MerchantHome from '../views/merchant/Home';
import MerchantHotelCreate from '../views/merchant/HotelCreate';
import MerchantHotelDetail from '../views/merchant/HotelDetail';
import MerchantHotelEdit from '../views/merchant/HotelEdit';
import MerchantRoomTypes from '../views/merchant/RoomTypes';

// 创建路由
const router = createBrowserRouter([
  {
    path: '/',
    element: <Login />
  },
  {
    path: '/login',
    element: <Login />
  },
  {
    path: '/register',
    element: <Register />
  },
  {
    path: '/admin',
    element: <AdminHome />
  },
  {
    path: '/admin/edit/:id',
    element: <AdminHotelEdit />
  },
  {
    path: '/customer',
    element: <CustomerHome />
  },
  {
    path: '/customer/list',
    element: <CustomerHotelList />
  },
  {
    path: '/detail/:id',
    element: <CustomerHotelDetail />
  },
  {
    path: '/merchant',
    element: <MerchantHome />
  },
  {
    path: '/merchant/create',
    element: <MerchantHotelCreate />
  },
  {
    path: '/merchant/hotel/:id',
    element: <MerchantHotelDetail />
  },
  {
    path: '/merchant/edit/:id',
    element: <MerchantHotelEdit />
  },
  {
    path: '/merchant/hotel/:hotelId/room-types',
    element: <MerchantRoomTypes />
  },
  {
    path: '/merchant/room-types',
    element: <div style={{ padding: '20px' }}><h2>房间类型管理</h2><p>房间类型管理功能开发中...</p></div>
  },
  {
    path: '/merchant/discounts',
    element: <div style={{ padding: '20px' }}><h2>优惠活动管理</h2><p>优惠活动管理功能开发中...</p></div>
  },
  {
    path: '/merchant/bookings',
    element: <div style={{ padding: '20px' }}><h2>订单管理</h2><p>订单管理功能开发中...</p></div>
  }
]);

// 导出路由提供者
const AppRouter = () => {
  return <RouterProvider router={router} />;
};

export default AppRouter;