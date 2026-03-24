import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { Trash2, Plus, Minus, ShoppingBag, ArrowLeft, ShieldCheck } from "lucide-react";
import { useCart } from "../context/CartContext";

export default function Cart() {
  const { cart, removeFromCart, updateQuantity, cartTotal, itemCount } = useCart();
  const navigate = useNavigate();

  if (cart.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center">
        <div className="bg-white p-12 rounded-lg shadow-sm border border-gray-100 max-w-md mx-auto">
          <ShoppingBag className="w-16 h-16 mx-auto mb-6 text-gray-200" />
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Seu carrinho está vazio</h2>
          <p className="text-gray-500 mb-8">Parece que você ainda não adicionou nenhum produto ao seu carrinho.</p>
          <Link 
            to="/" 
            className="bg-brand-blue text-white px-8 py-3 rounded-md font-semibold hover:bg-blue-600 transition-colors inline-block"
          >
            Começar a comprar
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-8 flex items-center gap-2">
        Carrinho <span className="text-gray-400 font-normal">({itemCount} {itemCount === 1 ? 'item' : 'itens'})</span>
      </h1>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Cart Items */}
        <div className="lg:col-span-8">
          <div className="bg-white rounded-lg shadow-sm border border-gray-100 overflow-hidden">
            {cart.map((item) => (
              <div key={item.id} className="p-6 border-b border-gray-50 last:border-0 flex flex-col sm:flex-row gap-6">
                <div className="w-24 h-24 flex-shrink-0 border rounded-md overflow-hidden">
                  <img src={item.images[0]} alt={item.title} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                </div>
                
                <div className="flex-grow">
                  <div className="flex justify-between gap-4 mb-2">
                    <Link to={`/product/${item.id}`} className="text-sm font-medium text-gray-800 hover:text-brand-blue line-clamp-2">
                      {item.title}
                    </Link>
                    <button 
                      onClick={() => removeFromCart(item.id!)}
                      className="text-gray-400 hover:text-red-500 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  
                  <div className="text-xs text-gray-500 mb-4">
                    Vendido por <span className="text-brand-blue">JPvano Oficial</span>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center border rounded-md">
                      <button 
                        onClick={() => updateQuantity(item.id!, item.quantity - 1)}
                        className="p-2 hover:bg-gray-50 text-gray-500"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="px-4 text-sm font-medium">{item.quantity}</span>
                      <button 
                        onClick={() => updateQuantity(item.id!, item.quantity + 1)}
                        className="p-2 hover:bg-gray-50 text-gray-500"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                    
                    <div className="text-right">
                      <div className="text-lg font-bold text-brand-gray">
                        R$ {(item.price * item.quantity).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                      </div>
                      <div className="text-[10px] text-gray-400">
                        R$ {item.price.toLocaleString('pt-BR', { minimumFractionDigits: 2 })} cada
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <Link to="/" className="mt-6 inline-flex items-center gap-2 text-brand-blue text-sm font-medium hover:underline">
            <ArrowLeft className="w-4 h-4" /> Continuar comprando
          </Link>
        </div>

        {/* Summary */}
        <div className="lg:col-span-4">
          <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-6 sticky top-24">
            <h2 className="text-lg font-bold mb-6 pb-4 border-b">Resumo da compra</h2>
            
            <div className="space-y-4 mb-6">
              <div className="flex justify-between text-sm text-gray-600">
                <span>Produtos ({itemCount})</span>
                <span>R$ {cartTotal.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
              </div>
              <div className="flex justify-between text-sm text-green-600 font-medium">
                <span>Frete</span>
                <span>Grátis</span>
              </div>
            </div>
            
            <div className="flex justify-between text-xl font-bold text-brand-gray mb-8">
              <span>Total</span>
              <span>R$ {cartTotal.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
            </div>

            <button 
              onClick={() => navigate("/checkout")}
              className="w-full bg-brand-blue text-white py-4 rounded-md font-bold hover:bg-blue-600 transition-colors shadow-lg shadow-brand-blue/20"
            >
              Continuar compra
            </button>

            <div className="mt-6 flex items-center gap-3 p-3 bg-gray-50 rounded-md border border-gray-100">
              <ShieldCheck className="w-5 h-5 text-brand-blue" />
              <div className="text-[10px] text-gray-500">
                <p className="font-bold text-gray-700">Compra Garantida</p>
                <p>Receba o produto que está esperando ou devolvemos o seu dinheiro.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
