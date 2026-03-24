import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { ShieldCheck, Lock, CreditCard, Truck, MapPin, ChevronRight, CheckCircle2, Loader2 } from "lucide-react";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { db } from "../firebase";
import axios from "axios";

export default function Checkout() {
  const { cart, cartTotal, itemCount, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [orderComplete, setOrderComplete] = useState(false);
  const [orderId, setOrderId] = useState("");

  const [formData, setFormData] = useState({
    name: user?.displayName || "",
    email: user?.email || "",
    phone: "",
    cpf: "",
    address: "",
    number: "",
    complement: "",
    neighborhood: "",
    city: "",
    state: "",
    zipCode: "",
    paymentMethod: "credit_card"
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      alert("Por favor, faça login para finalizar a compra.");
      return;
    }

    setLoading(true);
    try {
      // Create order in Firestore
      const orderData = {
        userId: user.uid,
        items: cart.map(item => ({
          id: item.id,
          title: item.title,
          price: item.price,
          quantity: item.quantity,
          image: item.images[0],
          source: item.source
        })),
        total: cartTotal,
        status: "pending",
        source: "manual", // Orders created on the site are initially manual
        shippingAddress: {
          name: formData.name,
          address: formData.address,
          number: formData.number,
          complement: formData.complement,
          neighborhood: formData.neighborhood,
          city: formData.city,
          state: formData.state,
          zipCode: formData.zipCode,
          phone: formData.phone
        },
        createdAt: serverTimestamp()
      };

      const docRef = await addDoc(collection(db, "orders"), orderData);
      
      // If any item is from Magalu, place the order on Magalu
      const magaluItems = cart.filter(item => item.source === 'magalu');
      if (magaluItems.length > 0) {
        try {
          await axios.post('/api/magalu/create-order', {
            orderData: {
              ...orderData,
              localOrderId: docRef.id
            }
          });
        } catch (error) {
          console.error("Error placing order on Magalu:", error);
          // We still created the local order, but need to alert the admin
        }
      }

      setOrderId(docRef.id);
      setOrderComplete(true);
      clearCart();
    } catch (error) {
      console.error("Error creating order:", error);
      alert("Erro ao processar pedido. Tente novamente.");
    } finally {
      setLoading(false);
    }
  };

  if (orderComplete) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center">
        <div className="bg-white p-12 rounded-lg shadow-sm border border-gray-100 max-w-lg mx-auto">
          <CheckCircle2 className="w-20 h-20 mx-auto mb-6 text-green-500" />
          <h2 className="text-3xl font-bold text-gray-800 mb-2">Pedido realizado com sucesso!</h2>
          <p className="text-gray-500 mb-4">Obrigado pela sua compra. Seu pedido #{orderId.slice(0, 8)} está sendo processado.</p>
          <p className="text-sm text-gray-400 mb-8">Você receberá um e-mail com os detalhes da entrega em breve.</p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link 
              to="/" 
              className="bg-brand-blue text-white px-8 py-3 rounded-md font-semibold hover:bg-blue-600 transition-colors"
            >
              Continuar comprando
            </Link>
            <Link 
              to="/orders" 
              className="bg-gray-100 text-gray-700 px-8 py-3 rounded-md font-semibold hover:bg-gray-200 transition-colors"
            >
              Ver meus pedidos
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center">
        <h2 className="text-2xl font-bold mb-4">Seu carrinho está vazio</h2>
        <Link to="/" className="text-brand-blue hover:underline">Voltar para a home</Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex items-center gap-2 text-xs text-gray-500 mb-8">
        <Link to="/cart" className="hover:text-brand-blue">Carrinho</Link>
        <ChevronRight className="w-3 h-3" />
        <span className="font-bold text-brand-gray">Finalizar compra</span>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Checkout Form */}
        <div className="lg:col-span-8 space-y-8">
          {/* Shipping Address */}
          <section className="bg-white p-8 rounded-lg shadow-sm border border-gray-100">
            <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
              <MapPin className="w-5 h-5 text-brand-blue" /> Dados de Entrega
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2">
                <label className="block text-xs font-bold text-gray-400 uppercase mb-1">Nome Completo</label>
                <input 
                  type="text" name="name" required value={formData.name} onChange={handleInputChange}
                  className="w-full border border-gray-200 rounded-md p-3 text-sm focus:border-brand-blue outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase mb-1">E-mail</label>
                <input 
                  type="email" name="email" required value={formData.email} onChange={handleInputChange}
                  className="w-full border border-gray-200 rounded-md p-3 text-sm focus:border-brand-blue outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase mb-1">Telefone</label>
                <input 
                  type="tel" name="phone" required value={formData.phone} onChange={handleInputChange}
                  className="w-full border border-gray-200 rounded-md p-3 text-sm focus:border-brand-blue outline-none"
                  placeholder="(11) 99999-9999"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase mb-1">CEP</label>
                <input 
                  type="text" name="zipCode" required value={formData.zipCode} onChange={handleInputChange}
                  className="w-full border border-gray-200 rounded-md p-3 text-sm focus:border-brand-blue outline-none"
                  placeholder="00000-000"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-xs font-bold text-gray-400 uppercase mb-1">Endereço</label>
                <input 
                  type="text" name="address" required value={formData.address} onChange={handleInputChange}
                  className="w-full border border-gray-200 rounded-md p-3 text-sm focus:border-brand-blue outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase mb-1">Número</label>
                <input 
                  type="text" name="number" required value={formData.number} onChange={handleInputChange}
                  className="w-full border border-gray-200 rounded-md p-3 text-sm focus:border-brand-blue outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase mb-1">Complemento</label>
                <input 
                  type="text" name="complement" value={formData.complement} onChange={handleInputChange}
                  className="w-full border border-gray-200 rounded-md p-3 text-sm focus:border-brand-blue outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase mb-1">Bairro</label>
                <input 
                  type="text" name="neighborhood" required value={formData.neighborhood} onChange={handleInputChange}
                  className="w-full border border-gray-200 rounded-md p-3 text-sm focus:border-brand-blue outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase mb-1">Cidade</label>
                <input 
                  type="text" name="city" required value={formData.city} onChange={handleInputChange}
                  className="w-full border border-gray-200 rounded-md p-3 text-sm focus:border-brand-blue outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase mb-1">Estado</label>
                <input 
                  type="text" name="state" required value={formData.state} onChange={handleInputChange}
                  className="w-full border border-gray-200 rounded-md p-3 text-sm focus:border-brand-blue outline-none"
                  placeholder="SP"
                />
              </div>
            </div>
          </section>

          {/* Payment Method */}
          <section className="bg-white p-8 rounded-lg shadow-sm border border-gray-100">
            <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
              <CreditCard className="w-5 h-5 text-brand-blue" /> Forma de Pagamento
            </h2>
            
            <div className="space-y-4">
              <label className="flex items-center gap-4 p-4 border rounded-lg cursor-pointer hover:bg-gray-50 transition-colors">
                <input 
                  type="radio" name="paymentMethod" value="credit_card" 
                  checked={formData.paymentMethod === "credit_card"} onChange={handleInputChange}
                  className="w-4 h-4 text-brand-blue"
                />
                <div className="flex-grow">
                  <p className="text-sm font-bold">Cartão de Crédito</p>
                  <p className="text-xs text-gray-500">Até 12x sem juros</p>
                </div>
                <div className="flex gap-1">
                  <div className="w-8 h-5 bg-gray-200 rounded" />
                  <div className="w-8 h-5 bg-gray-200 rounded" />
                </div>
              </label>
              
              <label className="flex items-center gap-4 p-4 border rounded-lg cursor-pointer hover:bg-gray-50 transition-colors">
                <input 
                  type="radio" name="paymentMethod" value="pix" 
                  checked={formData.paymentMethod === "pix"} onChange={handleInputChange}
                  className="w-4 h-4 text-brand-blue"
                />
                <div className="flex-grow">
                  <p className="text-sm font-bold">PIX</p>
                  <p className="text-xs text-gray-500">Aprovação imediata</p>
                </div>
                <div className="w-8 h-8 bg-brand-blue/10 rounded flex items-center justify-center">
                  <span className="text-[10px] font-bold text-brand-blue">PIX</span>
                </div>
              </label>
            </div>
          </section>
        </div>

        {/* Order Summary */}
        <div className="lg:col-span-4">
          <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-6 sticky top-24">
            <h2 className="text-lg font-bold mb-6 pb-4 border-b">Resumo do pedido</h2>
            
            <div className="max-h-60 overflow-y-auto mb-6 space-y-4">
              {cart.map((item) => (
                <div key={item.id} className="flex gap-3">
                  <div className="w-12 h-12 border rounded overflow-hidden flex-shrink-0">
                    <img src={item.images[0]} alt="" className="w-full h-full object-cover" />
                  </div>
                  <div className="flex-grow">
                    <p className="text-xs text-gray-800 line-clamp-1">{item.title}</p>
                    <p className="text-xs text-gray-400">{item.quantity}x R$ {item.price.toLocaleString('pt-BR')}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="space-y-4 mb-6 pt-4 border-t">
              <div className="flex justify-between text-sm text-gray-600">
                <span>Subtotal</span>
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
              type="submit"
              disabled={loading}
              className="w-full bg-brand-blue text-white py-4 rounded-md font-bold hover:bg-blue-600 transition-colors shadow-lg shadow-brand-blue/20 flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Processando...
                </>
              ) : (
                <>
                  <Lock className="w-4 h-4" />
                  Finalizar Compra
                </>
              )}
            </button>

            <div className="mt-6 space-y-3">
              <div className="flex items-center gap-2 text-[10px] text-gray-500">
                <ShieldCheck className="w-4 h-4 text-brand-blue" />
                <span>Compra 100% segura e garantida</span>
              </div>
              <div className="flex items-center gap-2 text-[10px] text-gray-500">
                <Truck className="w-4 h-4 text-brand-blue" />
                <span>Entrega rápida via transportadora</span>
              </div>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
