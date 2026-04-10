import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { CartProvider } from './context/CartContext.jsx'
import './index.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>      {/* ✅ Router sab se upar */}
      <CartProvider>     {/* ✅ Context iske andar */}
        <App />          {/* ✅ Navbar yahan se aayega */}
      </CartProvider>
    </BrowserRouter>
  </StrictMode>,
)