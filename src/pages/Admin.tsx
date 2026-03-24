import React, { useState, useEffect, FormEvent } from "react";
import axios from "axios";
import { useAuth } from "../context/AuthContext";
import { ProductService, Order } from "../services/productService";
import { LayoutDashboard, Package, Download, ShieldCheck, RefreshCw, User, ShoppingBag, ArrowRightLeft, ListChecks } from "lucide-react";

export default function Admin() {
  const { isAdmin } = useAuth();
  const [loading, setLoading] = useState(false);
  const [syncingOrders, setSyncingOrders] = useState(false);
  const [magaluConnected, setMagaluConnected] = useState(false);
  const [magaluTokens, setMagaluTokens] = useState<any>(null);
  const [magaluUserInfo, setMagaluUserInfo] = useState<any>(null);
  const [testingConnection, setTestingConnection] = useState(false);
  const [recentOrders, setRecentOrders] = useState<Order[]>([]);
  const [stats, setStats] = useState({
    totalSales: 0,
    orderCount: 0,
    magaluOrders: 0
  });

  useEffect(() => {
    if (isAdmin) {
      fetchOrders();
    }
  }, [isAdmin]);

  const fetchOrders = async () => {
    try {
      const orders = await ProductService.getOrders();
      if (orders) {
        setRecentOrders(orders);
        const total = orders.reduce((acc, curr) => acc + curr.total, 0);
        const magaluCount = orders.filter(o => o.source === 'magalu').length;
        setStats({
          totalSales: total,
          orderCount: orders.length,
          magaluOrders: magaluCount
        });
      }
    } catch (error) {
      console.error("Error fetching orders:", error);
    }
  };

  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (event.data?.type === 'MAGALU_AUTH_SUCCESS') {
        setMagaluConnected(true);
        setMagaluTokens(event.data.tokens);
        console.log("Magalu conectado com sucesso!", event.data.tokens);
      }
    };
    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, []);

  const syncMagaluOrders = async () => {
    if (!magaluTokens?.access_token) return;
    setSyncingOrders(true);
    try {
      const response = await axios.post('/api/magalu/sync-orders', {
        access_token: magaluTokens.access_token
      });
      alert(`${response.data.count} pedidos sincronizados com sucesso!`);
      await fetchOrders();
    } catch (error) {
      console.error("Sync error:", error);
      alert("Erro ao sincronizar pedidos.");
    } finally {
      setSyncingOrders(false);
    }
  };

  if (!isAdmin) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <p className="text-xl font-semibold text-red-500">Acesso Negado. Apenas administradores podem acessar esta página.</p>
      </div>
    );
  }

  const handleConnectMagalu = async () => {
    try {
      const response = await axios.get('/api/magalu/auth-url');
      const data = response.data;
      
      if (!data.configured) {
        alert("Magalu não configurado: Verifique MAGALU_CLIENT_ID, MAGALU_CLIENT_SECRET e MAGALU_API_KEY nas variáveis de ambiente.");
        return;
      }
      
      window.open(data.url, 'magalu_auth', 'width=600,height=700');
    } catch (error: any) {
      console.error("Magalu Auth Error:", error);
      const message = error.response?.data?.error || "Erro ao iniciar conexão com Magalu. Verifique se o servidor está online.";
      alert(message);
    }
  };

  const testMagaluConnection = async () => {
    if (!magaluTokens?.access_token) return;
    
    setTestingConnection(true);
    setMagaluUserInfo(null);
    try {
      const response = await axios.get('/api/magalu/user-info', {
        headers: {
          'Authorization': `Bearer ${magaluTokens.access_token}`
        }
      });
      setMagaluUserInfo(response.data);
    } catch (error: any) {
      console.error("Magalu Test Connection Error:", error.response?.data || error.message);
      alert("Erro ao testar conexão: " + (error.response?.data?.message || "Token inválido ou expirado"));
    } finally {
      setTestingConnection(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex items-center gap-3 mb-8">
        <LayoutDashboard className="w-8 h-8 text-brand-blue" />
        <h1 className="text-3xl font-bold">Painel Administrativo</h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
          <p className="text-xs text-gray-400 font-bold uppercase mb-2">Vendas Totais</p>
          <p className="text-3xl font-bold text-brand-gray">R$ {stats.totalSales.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
          <div className="mt-4 flex items-center text-[10px] text-green-600 font-bold">
            <RefreshCw className="w-3 h-3 mr-1" /> Atualizado agora
          </div>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
          <p className="text-xs text-gray-400 font-bold uppercase mb-2">Total de Pedidos</p>
          <p className="text-3xl font-bold text-brand-gray">{stats.orderCount}</p>
          <div className="mt-4 flex items-center text-[10px] text-blue-600 font-bold">
            <ShoppingBag className="w-3 h-3 mr-1" /> {stats.magaluOrders} via Magalu
          </div>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
          <p className="text-xs text-gray-400 font-bold uppercase mb-2">Status da Automação</p>
          <div className="flex items-center gap-2 mt-2">
            <div className={`w-3 h-3 rounded-full ${magaluConnected ? 'bg-green-500 animate-pulse' : 'bg-red-500'}`} />
            <p className="text-lg font-bold text-brand-gray">{magaluConnected ? 'Conectado' : 'Desconectado'}</p>
          </div>
          <p className="text-[10px] text-gray-400 mt-4">Sincronização de estoque e pedidos ativa.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Magalu Import Section */}
        <div className="bg-white p-8 rounded-lg shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold flex items-center gap-2">
              <Download className="w-5 h-5" /> Importar do Magalu
            </h2>
            <div className="text-xs text-gray-400">Magalu OAuth 2.0</div>
          </div>
          
          {!magaluConnected ? (
            <div className="p-6 bg-gray-50 border border-gray-100 rounded-lg mb-6 text-center">
              <p className="text-sm text-gray-600 mb-4">Conexão via API Key ativa.</p>
              <button 
                onClick={testMagaluConnection}
                className="bg-[#0086ff] text-white px-6 py-2 rounded-md font-semibold hover:bg-[#006fd6] transition-colors mb-4"
              >
                Testar Conexão API
              </button>
            </div>
          ) : (
            <div className="p-4 bg-green-50 border border-green-100 rounded-lg mb-6 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                <span className="text-sm font-medium text-green-700">Magalu Conectado</span>
              </div>
              <div className="flex gap-2">
                <button 
                  onClick={testMagaluConnection}
                  disabled={testingConnection}
                  className="text-xs bg-white border border-green-200 text-green-700 px-2 py-1 rounded hover:bg-green-100 flex items-center gap-1 disabled:opacity-50"
                >
                  {testingConnection ? <RefreshCw className="w-3 h-3 animate-spin" /> : <ShieldCheck className="w-3 h-3" />}
                  Testar
                </button>
                <button className="text-xs text-gray-500 hover:text-red-500 underline" onClick={() => {
                  setMagaluConnected(false);
                  setMagaluTokens(null);
                  setMagaluUserInfo(null);
                }}>Desconectar</button>
              </div>
            </div>
          )}

          {magaluUserInfo && (
            <div className="p-4 bg-blue-50 border border-blue-100 rounded-lg mb-6">
              <h3 className="text-xs font-bold text-blue-800 uppercase mb-2 flex items-center gap-1">
                <User className="w-3 h-3" /> Dados do Usuário Magalu
              </h3>
              <div className="space-y-1 text-xs text-blue-700">
                <p><strong>Nome:</strong> {magaluUserInfo.name || magaluUserInfo.seller_name}</p>
                <p><strong>Email:</strong> {magaluUserInfo.email}</p>
                <p><strong>ID:</strong> {magaluUserInfo.id || magaluUserInfo.seller_id}</p>
              </div>
            </div>
          )}

          {magaluConnected && (
            <div className="space-y-4">
              <div className="flex flex-col gap-3 p-4 bg-gray-50 rounded-lg border border-gray-100">
                <h3 className="text-sm font-bold flex items-center gap-2">
                  <ArrowRightLeft className="w-4 h-4 text-brand-blue" /> Automação de Pedidos
                </h3>
                <button 
                  onClick={syncMagaluOrders}
                  disabled={syncingOrders}
                  className="w-full bg-brand-blue text-white py-2 rounded font-semibold hover:bg-blue-600 disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {syncingOrders ? <RefreshCw className="w-4 h-4 animate-spin" /> : <ShoppingBag className="w-4 h-4" />}
                  Sincronizar Pedidos Agora
                </button>
                <p className="text-[10px] text-gray-500">Isso buscará todos os novos pedidos do Magalu e atualizará o estoque local.</p>
              </div>

              <div className="flex gap-2">
                <input 
                  id="magalu-id"
                  type="text" 
                  placeholder="ID do Produto no Magalu" 
                  className="flex-grow p-2 border rounded text-sm outline-none focus:ring-1 focus:ring-brand-blue"
                />
                <button 
                  onClick={async () => {
                    const id = (document.getElementById('magalu-id') as HTMLInputElement).value;
                    if (!id) return alert("Insira um ID");
                    try {
                      setLoading(true);
                      await axios.post(`/api/magalu/import-product/${id}`);
                      alert("Produto importado com sucesso!");
                      (document.getElementById('magalu-id') as HTMLInputElement).value = "";
                    } catch (error) {
                      console.error("Import error:", error);
                      alert("Erro ao importar produto.");
                    } finally {
                      setLoading(false);
                    }
                  }}
                  disabled={loading}
                  className="bg-brand-blue text-white px-4 py-2 rounded text-sm font-semibold hover:bg-blue-600 disabled:opacity-50"
                >
                  {loading ? "Importando..." : "Importar"}
                </button>
              </div>
              <p className="text-[10px] text-gray-400">Insira o ID do item do Magalu para importar os dados automaticamente.</p>
            </div>
          )}

          <div className="text-center py-4 text-gray-400 text-sm italic">
            Integração Magalu ativa (Produção).
          </div>
        </div>
      </div>

      {/* Recent Orders Section */}
      <div className="mt-12 bg-white p-8 rounded-lg shadow-sm border border-gray-100">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-semibold flex items-center gap-2">
            <ListChecks className="w-5 h-5" /> Pedidos Recentes
          </h2>
          <button 
            onClick={fetchOrders}
            className="text-xs text-brand-blue hover:underline flex items-center gap-1"
          >
            <RefreshCw className="w-3 h-3" /> Atualizar Lista
          </button>
        </div>

        {recentOrders.length === 0 ? (
          <div className="text-center py-12 text-gray-400 border-2 border-dashed border-gray-100 rounded-lg">
            <ShoppingBag className="w-12 h-12 mx-auto mb-3 opacity-20" />
            <p>Nenhum pedido encontrado.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-gray-100">
                  <th className="py-4 px-4 text-xs font-bold text-gray-400 uppercase">ID do Pedido</th>
                  <th className="py-4 px-4 text-xs font-bold text-gray-400 uppercase">Fonte</th>
                  <th className="py-4 px-4 text-xs font-bold text-gray-400 uppercase">Status</th>
                  <th className="py-4 px-4 text-xs font-bold text-gray-400 uppercase">Total</th>
                  <th className="py-4 px-4 text-xs font-bold text-gray-400 uppercase">Data</th>
                </tr>
              </thead>
              <tbody>
                {recentOrders.map((order) => (
                  <tr key={order.id} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                    <td className="py-4 px-4">
                      <div className="font-medium text-sm">#{order.magaluOrderId || order.id?.slice(0, 8)}</div>
                    </td>
                    <td className="py-4 px-4">
                      <span className={`text-[10px] px-2 py-1 rounded-full font-bold uppercase ${
                        order.source === 'magalu' ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-700'
                      }`}>
                        {order.source}
                      </span>
                    </td>
                    <td className="py-4 px-4">
                      <span className={`text-[10px] px-2 py-1 rounded-full font-bold uppercase ${
                        order.status === 'paid' ? 'bg-green-100 text-green-700' :
                        order.status === 'shipped' ? 'bg-blue-100 text-blue-700' :
                        order.status === 'delivered' ? 'bg-purple-100 text-purple-700' :
                        'bg-yellow-100 text-yellow-700'
                      }`}>
                        {order.status}
                      </span>
                    </td>
                    <td className="py-4 px-4 font-bold text-sm">
                      R$ {order.total.toFixed(2)}
                    </td>
                    <td className="py-4 px-4 text-xs text-gray-500">
                      {order.createdAt?.toDate ? order.createdAt.toDate().toLocaleDateString() : 'N/A'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Manual Product Creation Section */}
      <div className="mt-12 bg-white p-8 rounded-lg shadow-sm border border-gray-100">
        <h2 className="text-xl font-semibold mb-6 flex items-center gap-2">
          <Package className="w-5 h-5" /> Adicionar Produto Manualmente
        </h2>
        <form 
          onSubmit={async (e) => {
            e.preventDefault();
            const formData = new FormData(e.currentTarget);
            const product = {
              title: formData.get("title") as string,
              description: formData.get("description") as string,
              price: parseFloat(formData.get("price") as string),
              originalPrice: parseFloat(formData.get("originalPrice") as string) || undefined,
              images: [formData.get("image") as string],
              category: formData.get("category") as string,
              stock: parseInt(formData.get("stock") as string),
              source: "manual" as const,
            };

            try {
              setLoading(true);
              await ProductService.addProduct(product);
              alert("Produto adicionado com sucesso!");
              (e.target as HTMLFormElement).reset();
            } catch (error) {
              console.error("Error adding product:", error);
              alert("Erro ao adicionar produto.");
            } finally {
              setLoading(false);
            }
          }} 
          className="grid grid-cols-1 md:grid-cols-2 gap-6"
        >
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Título do Produto</label>
              <input name="title" required type="text" className="w-full p-3 border rounded-md outline-none focus:ring-2 focus:ring-brand-blue" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Descrição</label>
              <textarea name="description" required rows={4} className="w-full p-3 border rounded-md outline-none focus:ring-2 focus:ring-brand-blue" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Preço (R$)</label>
                <input name="price" required type="number" step="0.01" className="w-full p-3 border rounded-md outline-none focus:ring-2 focus:ring-brand-blue" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Preço Original (Opcional)</label>
                <input name="originalPrice" type="number" step="0.01" className="w-full p-3 border rounded-md outline-none focus:ring-2 focus:ring-brand-blue" />
              </div>
            </div>
          </div>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">URL da Imagem</label>
              <input name="image" required type="url" className="w-full p-3 border rounded-md outline-none focus:ring-2 focus:ring-brand-blue" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Categoria</label>
              <input name="category" required type="text" className="w-full p-3 border rounded-md outline-none focus:ring-2 focus:ring-brand-blue" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Estoque</label>
              <input name="stock" required type="number" className="w-full p-3 border rounded-md outline-none focus:ring-2 focus:ring-brand-blue" />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-brand-blue text-white py-4 rounded-md font-bold hover:bg-blue-600 transition-colors disabled:opacity-50 mt-4"
            >
              {loading ? "Salvando..." : "Cadastrar Produto"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
