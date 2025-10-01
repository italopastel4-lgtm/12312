import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './index.css'
import { AuthProvider } from './contexts/AuthContext'
import { CartProvider } from './contexts/CartContext'
import { StoreProvider } from './contexts/StoreContext'
import { HelmetProvider } from 'react-helmet-async'
// import { MercadoPagoProvider } from '@mercadopago/sdk-react'

const root = ReactDOM.createRoot(document.getElementById('root'));

root.render(
  <React.StrictMode>
    <HelmetProvider>
      <AuthProvider>
        <StoreProvider>
          <CartProvider>
            {/* <MercadoPagoProvider options={{ publicKey }}> */}
              <App />
            {/* </MercadoPagoProvider> */}
          </CartProvider>
        </StoreProvider>
      </AuthProvider>
    </HelmetProvider>
  </React.StrictMode>
);