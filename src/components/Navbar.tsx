import React, { useState } from "react";
import { Search, ShoppingCart, MapPin, User, LogOut, Settings } from "lucide-react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";

export default function Navbar() {
  const { user, profile, loginWithGoogle, logout, isAdmin } = useAuth();
  const { itemCount } = useCart();
  const [showUserMenu, setShowUserMenu] = useState(false);

  return (
    <header className="bg-brand-yellow pt-2 pb-3 sticky top-0 z-50 shadow-sm">
      <div className="max-w-7xl mx-auto px-4">
        {/* Top Section */}
        <div className="flex items-center gap-4 md:gap-8">
          {/* Logo */}
          <Link to="/" className="flex-shrink-0 flex items-center gap-2">
            <div className="w-10 h-10 bg-black rounded-md flex items-center justify-center overflow-hidden">
              <span className="text-white font-bold text-xl">JP</span>
            </div>
            <h1 className="text-2xl font-bold italic tracking-tighter text-brand-gray">
              JP<span className="text-brand-blue">vano</span>
            </h1>
          </Link>

          {/* Search Bar */}
          <div className="flex-grow max-w-2xl relative">
            <input
              type="text"
              placeholder="Buscar produtos, marcas e muito mais..."
              className="w-full bg-white h-10 px-4 pr-10 rounded-sm shadow-sm focus:outline-none text-sm"
            />
            <button className="absolute right-0 top-0 h-10 w-10 flex items-center justify-center border-l border-gray-200">
              <Search className="w-5 h-5 text-gray-400" />
            </button>
          </div>

          {/* Promo/Ad */}
          <div className="hidden lg:block text-xs font-medium text-brand-gray">
            <p>Frete grátis em milhares de produtos</p>
          </div>
        </div>

        {/* Bottom Section */}
        <div className="flex items-center justify-between mt-3 text-xs md:text-sm text-brand-gray/80">
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-1 cursor-pointer hover:text-brand-gray">
              <MapPin className="w-4 h-4" />
              <span className="hidden sm:inline">Enviar para São Paulo</span>
            </div>
            <nav className="hidden md:flex items-center gap-4">
              <Link to="/categories" className="hover:text-brand-gray">Categorias</Link>
              <Link to="/offers" className="hover:text-brand-gray">Ofertas</Link>
              <Link to="/history" className="hover:text-brand-gray">Histórico</Link>
              <Link to="/sell" className="hover:text-brand-gray">Vender</Link>
              <Link to="/help" className="hover:text-brand-gray">Contato</Link>
              {isAdmin && (
                <Link to="/admin" className="text-brand-blue font-bold hover:underline">Painel Admin</Link>
              )}
            </nav>
          </div>

          <div className="flex items-center gap-4 md:gap-6">
            {user ? (
              <div className="relative">
                <div 
                  className="flex items-center gap-2 cursor-pointer hover:text-brand-gray"
                  onClick={() => setShowUserMenu(!showUserMenu)}
                >
                  <img src={user.photoURL || ""} alt="" className="w-6 h-6 rounded-full" />
                  <span className="hidden sm:inline max-w-[100px] truncate">{user.displayName}</span>
                </div>
                
                {showUserMenu && (
                  <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg py-1 z-50 border border-gray-100">
                    <Link to="/profile" className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">
                      <User className="w-4 h-4" /> Meu Perfil
                    </Link>
                    <Link to="/orders" className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">
                      <ShoppingCart className="w-4 h-4" /> Meus Pedidos
                    </Link>
                    {isAdmin && (
                      <Link to="/admin" className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">
                        <Settings className="w-4 h-4" /> Configurações
                      </Link>
                    )}
                    <button 
                      onClick={() => logout()}
                      className="flex items-center gap-2 w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-gray-100"
                    >
                      <LogOut className="w-4 h-4" /> Sair
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-4">
                <button onClick={loginWithGoogle} className="hover:text-brand-gray">Entre</button>
                <button onClick={loginWithGoogle} className="hover:text-brand-gray">Crie a sua conta</button>
              </div>
            )}
            
            <Link to="/cart" className="relative p-1 hover:text-brand-gray transition-colors">
              <ShoppingCart className="w-5 h-5" />
              {itemCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-brand-blue text-white text-[10px] w-4 h-4 rounded-full flex items-center justify-center font-bold">
                  {itemCount}
                </span>
              )}
            </Link>
          </div>
        </div>
      </div>
    </header>
  );
}
