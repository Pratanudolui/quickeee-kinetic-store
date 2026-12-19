import React from 'react';
import { StoreProvider, useStore } from './context/StoreContext';
import Header from './components/Header';
import Footer from './components/Footer';
import Toast from './components/Toast';
import ProductListing from './components/ProductListing';
import BagScreen from './components/BagScreen';
import CouponsScreen from './components/CouponsScreen';
import CheckoutScreen from './components/CheckoutScreen';
import SuccessScreen from './components/SuccessScreen';

function AppShell() {
  const { screen } = useStore();

  return (
    <div className="flex min-h-screen flex-col bg-bone text-ink">
      <Header />
      <div className="flex-1">
        {screen === 'listing' && <ProductListing />}
        {screen === 'bag' && <BagScreen />}
        {screen === 'coupons' && <CouponsScreen />}
        {screen === 'checkout' && <CheckoutScreen />}
        {screen === 'success' && <SuccessScreen />}
      </div>
      <Footer />
      <Toast />
    </div>
  );
}

export default function App() {
  return (
    <StoreProvider>
      <AppShell />
    </StoreProvider>
  );
}
