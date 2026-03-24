import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import Home from "./pages/Home";
import ProductDetails from "./pages/ProductDetails";
import Admin from "./pages/Admin";
import Cart from "./pages/Cart";
import Checkout from "./pages/Checkout";
import Orders from "./pages/Orders";
import { AuthProvider } from "./context/AuthContext";
import { CartProvider } from "./context/CartContext";

export default function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <Router>
        <div className="min-h-screen bg-brand-light-gray flex flex-col">
          <Navbar />
          <main className="flex-grow">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/product/:id" element={<ProductDetails />} />
              <Route path="/admin" element={<Admin />} />
              <Route path="/cart" element={<Cart />} />
              <Route path="/checkout" element={<Checkout />} />
              <Route path="/orders" element={<Orders />} />
              {/* Add more routes as needed */}
            </Routes>
          </main>
          <footer className="bg-white border-t border-gray-200 py-8 mt-auto">
            <div className="max-w-7xl mx-auto px-4 text-center text-sm text-gray-500">
              <p>© 2026 MagaluDrop - Todos os direitos reservados.</p>
              <div className="flex justify-center gap-4 mt-4">
                <span className="hover:text-brand-gray cursor-pointer">Termos e condições</span>
                <span className="hover:text-brand-gray cursor-pointer">Privacidade</span>
                <span className="hover:text-brand-gray cursor-pointer">Ajuda</span>
              </div>
            </div>
          </footer>
        </div>
      </Router>
      </CartProvider>
    </AuthProvider>
  );
}
