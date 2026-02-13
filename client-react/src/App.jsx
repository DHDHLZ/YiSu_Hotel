import React from 'react';
import { UserProvider, HotelProvider } from './context/index.jsx';
import AppRouter from './router/index.jsx';
import './index.css';

function App() {
  return (
    <UserProvider>
      <HotelProvider>
        <AppRouter />
      </HotelProvider>
    </UserProvider>
  );
}

export default App;