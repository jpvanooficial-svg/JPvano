import React, { useEffect, useState } from "react";
import { collection, query, where, orderBy, getDocs } from "firebase/firestore";
import { db } from "../firebase";
import { useAuth } from "../context/AuthContext";
import { ShoppingBag, Package, Truck, CheckCircle2, Loader2, ChevronRight } from "lucide-react";
import { Link } from "react-router-dom";

export default function Orders() {
  const { user } = useAuth();
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrders = async () => {
      if (!user) return;
      try {
        const q = query(
          collection(db, "orders"),
          where("userId", "==", user.uid),
          orderBy("createdAt", "desc")
        );
        const snapshot = await getDocs(q);
        setOrders(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      } catch (error) {
        console.error("Error fetching orders:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, [user]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <Loader2 className="w-10 h-10 text-brand-blue animate-spin" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center">
        <h2 className="text-2xl font-bold mb-4">Faça login para ver seus pedidos</h2>
        <Link to="/" className="text-brand-blue hover:underline">Voltar para a home</Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-8 flex items-center gap-2">
        <ShoppingBag className="w-6 h-6 text-brand-blue" /> Meus Pedidos
      </h1>

      {orders.length === 0 ? (
        <div className="bg-white p-12 rounded-lg shadow-sm border border-gray-100 text-center">
          <Package className="w-16 h-16 mx-auto mb-6 text-gray-200" />
          <h2 className="text-xl font-bold text-gray-800 mb-2">Você ainda não tem pedidos</h2>
          <p className="text-gray-500 mb-8">Suas compras aparecerão aqui assim que você finalizar um pedido.</p>
          <Link 
            to="/" 
            className="bg-brand-blue text-white px-8 py-3 rounded-md font-semibold hover:bg-blue-600 transition-colors inline-block"
          >
            Ir para a loja
          </Link>
        </div>
      ) : (
        <div className="space-y-6">
          {orders.map((order) => (
            <div key={order.id} className="bg-white rounded-lg shadow-sm border border-gray-100 overflow-hidden">
              <div className="p-4 bg-gray-50 border-b border-gray-100 flex flex-wrap justify-between items-center gap-4">
                <div className="flex gap-8">
                  <div>
                    <p className="text-[10px] font-bold text-gray-400 uppercase">Pedido realizado</p>
                    <p className="text-sm text-gray-700">
                      {order.createdAt?.toDate ? order.createdAt.toDate().toLocaleDateString() : 'N/A'}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] font-bold text-gray-400 uppercase">Total</p>
                    <p className="text-sm text-gray-700 font-bold">R$ {order.total.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
                  </div>
                  <div>
                    <p className="text-[10px] font-bold text-gray-400 uppercase">Enviar para</p>
                    <p className="text-sm text-gray-700">{order.shippingAddress?.name}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-[10px] font-bold text-gray-400 uppercase">Pedido #{order.id.slice(0, 8)}</p>
                  <Link to={`/order/${order.id}`} className="text-xs text-brand-blue hover:underline">Ver detalhes do pedido</Link>
                </div>
              </div>

              <div className="p-6">
                <div className="flex items-center gap-2 mb-6">
                  {order.status === 'pending' && <div className="w-2 h-2 rounded-full bg-yellow-500" />}
                  {order.status === 'paid' && <div className="w-2 h-2 rounded-full bg-green-500" />}
                  {order.status === 'shipped' && <div className="w-2 h-2 rounded-full bg-blue-500" />}
                  {order.status === 'delivered' && <div className="w-2 h-2 rounded-full bg-purple-500" />}
                  <span className="text-sm font-bold uppercase tracking-wider">
                    {order.status === 'pending' ? 'Pagamento Pendente' : 
                     order.status === 'paid' ? 'Pagamento Aprovado' :
                     order.status === 'shipped' ? 'Em transporte' :
                     order.status === 'delivered' ? 'Entregue' : 'Cancelado'}
                  </span>
                </div>

                <div className="space-y-4">
                  {order.items.map((item: any, idx: number) => (
                    <div key={idx} className="flex gap-4">
                      <div className="w-20 h-20 border rounded-md overflow-hidden flex-shrink-0">
                        <img src={item.image} alt={item.title} className="w-full h-full object-cover" />
                      </div>
                      <div className="flex-grow">
                        <Link to={`/product/${item.id}`} className="text-sm font-medium text-gray-800 hover:text-brand-blue line-clamp-2">
                          {item.title}
                        </Link>
                        <p className="text-xs text-gray-500 mt-1">{item.quantity}x R$ {item.price.toLocaleString('pt-BR')}</p>
                        <div className="mt-2 flex gap-4">
                          <button className="text-xs bg-brand-blue text-white px-4 py-1.5 rounded font-medium hover:bg-blue-600 transition-colors">
                            Comprar novamente
                          </button>
                          <button className="text-xs bg-gray-100 text-gray-700 px-4 py-1.5 rounded font-medium hover:bg-gray-200 transition-colors">
                            Ver produto
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
