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
import CustomerRoomTypeDetail from '../views/customer/RoomTypeDetail';
import CustomerOrders from '../views/customer/Orders';
import MerchantHome from '../views/merchant/Home';
import MerchantHotelCreate from '../views/merchant/HotelCreate';
import MerchantHotelDetail from '../views/merchant/HotelDetail';
import MerchantHotelEdit from '../views/merchant/HotelEdit';
import MerchantRoomTypes from '../views/merchant/RoomTypes';
import MerchantOrders from '../views/merchant/Orders';

// 导入路由保护组件
import ProtectedRoute from '../components/ProtectedRoute';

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
    path: '/login/*',
    element: <Login />
  },
  {
    path: '/register',
    element: <Register />
  },
  {
    path: '/admin',
    element: (
      <ProtectedRoute requiredRole="admin">
        <AdminHome />
      </ProtectedRoute>
    )
  },
  {
    path: '/admin/edit/:id',
    element: (
      <ProtectedRoute requiredRole="admin">
        <AdminHotelEdit />
      </ProtectedRoute>
    )
  },
  {
    path: '/customer',
    element: (
      <ProtectedRoute requiredRole="customer">
        <CustomerHome />
      </ProtectedRoute>
    )
  },
  {
    path: '/customer/list',
    element: (
      <ProtectedRoute requiredRole="customer">
        <CustomerHotelList />
      </ProtectedRoute>
    )
  },
  {
    path: '/detail/:id',
    element: (
      <ProtectedRoute requiredRole="customer">
        <CustomerHotelDetail />
      </ProtectedRoute>
    )
  },
  {
    path: '/customer/orders',
    element: (
      <ProtectedRoute requiredRole="customer">
        <CustomerOrders />
      </ProtectedRoute>
    )
  },
  {
    path: '/customer/room-type/:roomTypeId',
    element: (
      <ProtectedRoute requiredRole="customer">
        <CustomerRoomTypeDetail />
      </ProtectedRoute>
    )
  },
  {
    path: '/merchant',
    element: (
      <ProtectedRoute requiredRole="merchant">
        <MerchantHome />
      </ProtectedRoute>
    )
  },
  {
    path: '/merchant/create',
    element: (
      <ProtectedRoute requiredRole="merchant">
        <MerchantHotelCreate />
      </ProtectedRoute>
    )
  },
  {
    path: '/merchant/hotel/:id',
    element: (
      <ProtectedRoute requiredRole="merchant">
        <MerchantHotelDetail />
      </ProtectedRoute>
    )
  },
  {
    path: '/merchant/edit/:id',
    element: (
      <ProtectedRoute requiredRole="merchant">
        <MerchantHotelEdit />
      </ProtectedRoute>
    )
  },
  {
    path: '/merchant/hotel/:hotelId/room-types',
    element: (
      <ProtectedRoute requiredRole="merchant">
        <MerchantRoomTypes />
      </ProtectedRoute>
    )
  },
  {
    path: '/merchant/room-types',
    element: (
      <ProtectedRoute requiredRole="merchant">
        <div style={{ padding: '20px' }}><h2>房间类型管理</h2><p>房间类型管理功能开发中...</p></div>
      </ProtectedRoute>
    )
  },
  {
    path: '/merchant/discounts',
    element: (
      <ProtectedRoute requiredRole="merchant">
        <div style={{ padding: '20px' }}><h2>优惠活动管理</h2><p>优惠活动管理功能开发中...</p></div>
      </ProtectedRoute>
    )
  },
  {
    path: '/merchant/orders',
    element: (
      <ProtectedRoute requiredRole="merchant">
        <MerchantOrders />
      </ProtectedRoute>
    )
  },
  {
    path: '/merchant/bookings',
    element: (
      <ProtectedRoute requiredRole="merchant">
        <MerchantOrders />
      </ProtectedRoute>
    )
  }
]);

// 导出路由提供者
const AppRouter = () => {
  return <RouterProvider router={router} />;
};

export default AppRouter;