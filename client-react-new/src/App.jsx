import React from 'react';
import AppRouter from './router/index.jsx';
import { UserProvider, HotelProvider } from './context/UserContext.jsx';
import './App.css';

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
