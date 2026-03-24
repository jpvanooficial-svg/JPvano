import React, { useEffect, useState } from "react";
import { ChevronRight, Truck, ShieldCheck, CreditCard, Gift, Loader2, Search, ShoppingCart, MapPin } from "lucide-react";
import { Link } from "react-router-dom";
import { ProductService, Product } from "../services/productService";

export default function Home() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const data = await ProductService.getProducts(12);
        setProducts(data);
      } catch (error) {
        console.error("Error fetching products:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  return (
    <div className="pb-12">
      {/* Hero Banner */}
      <section className="relative h-[300px] md:h-[400px] bg-gradient-to-r from-brand-yellow to-yellow-300 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 h-full flex items-center">
          <div className="max-w-lg z-10">
            <h2 className="text-4xl md:text-6xl font-bold text-brand-gray leading-tight">
              Ofertas que <br /> <span className="text-brand-blue underline decoration-brand-blue/30 underline-offset-8">você não pode perder</span>
            </h2>
            <p className="mt-6 text-lg text-brand-gray/80">
              Aproveite descontos exclusivos em tecnologia, moda e casa.
            </p>
            <button className="mt-8 bg-brand-blue text-white px-8 py-3 rounded-md font-semibold hover:bg-blue-600 transition-all shadow-lg shadow-brand-blue/20">
              Ver Ofertas
            </button>
          </div>
        </div>
        {/* Abstract shapes */}
        <div className="absolute top-0 right-0 w-1/2 h-full bg-brand-blue/10 skew-x-12 translate-x-1/4" />
      </section>

      {/* Benefits Bar */}
      <div className="max-w-7xl mx-auto px-4 -mt-10 relative z-20">
        <div className="bg-white rounded-lg shadow-md p-6 grid grid-cols-2 md:grid-cols-4 gap-6">
          <div className="flex items-center gap-3 border-r border-gray-100 last:border-0">
            <div className="p-3 bg-brand-yellow/20 rounded-full">
              <CreditCard className="w-6 h-6 text-brand-gray" />
            </div>
            <div>
              <p className="text-sm font-semibold">Pagamento facilitado</p>
              <p className="text-xs text-gray-500">Até 12x sem juros</p>
            </div>
          </div>
          <div className="flex items-center gap-3 border-r border-gray-100 last:border-0">
            <div className="p-3 bg-brand-yellow/20 rounded-full">
              <Truck className="w-6 h-6 text-brand-gray" />
            </div>
            <div>
              <p className="text-sm font-semibold">Frete grátis</p>
              <p className="text-xs text-gray-500">Em compras acima de R$ 79</p>
            </div>
          </div>
          <div className="flex items-center gap-3 border-r border-gray-100 last:border-0">
            <div className="p-3 bg-brand-yellow/20 rounded-full">
              <ShieldCheck className="w-6 h-6 text-brand-gray" />
            </div>
            <div>
              <p className="text-sm font-semibold">Compra garantida</p>
              <p className="text-xs text-gray-500">Seu dinheiro seguro</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="p-3 bg-brand-yellow/20 rounded-full">
              <Gift className="w-6 h-6 text-brand-gray" />
            </div>
            <div>
              <p className="text-sm font-semibold">Benefícios exclusivos</p>
              <p className="text-xs text-gray-500">Magalu+ e muito mais</p>
            </div>
          </div>
        </div>
      </div>

      {/* Featured Products */}
      <section className="max-w-7xl mx-auto px-4 mt-12">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-2xl font-semibold text-brand-gray">Inspirado no seu histórico</h3>
          <Link to="/offers" className="text-brand-blue text-sm font-medium hover:underline flex items-center gap-1">
            Ver tudo <ChevronRight className="w-4 h-4" />
          </Link>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 text-brand-blue animate-spin" />
          </div>
        ) : products.length === 0 ? (
          <div className="bg-white p-12 rounded-lg text-center border border-dashed border-gray-300">
            <p className="text-gray-500">Nenhum produto encontrado. Use o painel admin para importar produtos.</p>
            <Link to="/admin" className="text-brand-blue font-medium mt-4 inline-block hover:underline">Ir para Painel Admin</Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {products.map((product) => (
              <Link 
                to={`/product/${product.id}`}
                key={product.id}
              >
                <div className="bg-white rounded-lg shadow-sm border border-transparent hover:border-brand-blue/20 transition-all cursor-pointer group h-full">
                  <div className="aspect-square overflow-hidden rounded-t-lg relative">
                    <img 
                      src={product.images[0]} 
                      alt={product.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      referrerPolicy="no-referrer"
                    />
                    {product.source === 'magalu' && (
                      <div className="absolute top-2 right-2 bg-blue-600 text-white text-[8px] font-bold px-1.5 py-0.5 rounded-full flex items-center gap-1 shadow-sm">
                        <div className="w-1.5 h-1.5 bg-white rounded-full animate-pulse" />
                        MAGALU
                      </div>
                    )}
                    {product.originalPrice && product.originalPrice > product.price && (
                      <div className="absolute top-2 left-2 bg-brand-blue text-white text-[10px] font-bold px-2 py-0.5 rounded uppercase">
                        {Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)}% OFF
                      </div>
                    )}
                  </div>
                  <div className="p-4 border-t border-gray-50">
                    <h4 className="text-sm text-gray-700 line-clamp-2 h-10 mb-2">{product.title}</h4>
                    <div className="flex flex-col">
                      <span className="text-xl font-medium text-brand-gray">R$ {product.price.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
                      <span className="text-xs text-brand-blue font-medium mt-1">10x R$ {(product.price / 10).toLocaleString('pt-BR', { minimumFractionDigits: 2 })} sem juros</span>
                      <span className="text-xs text-green-600 font-bold mt-1 flex items-center gap-1">
                        Frete grátis
                        <Truck className="w-3 h-3" />
                      </span>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* Categories Grid (Bento Style) */}
      <section className="max-w-7xl mx-auto px-4 mt-16">
        <h3 className="text-2xl font-semibold text-brand-gray mb-6">Categorias Populares</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-white p-6 rounded-lg shadow-sm flex flex-col items-center justify-center gap-4 hover:shadow-md transition-shadow cursor-pointer">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center">
              <Search className="w-8 h-8 text-brand-blue" />
            </div>
            <span className="font-medium">Tecnologia</span>
          </div>
          <div className="bg-white p-6 rounded-lg shadow-sm flex flex-col items-center justify-center gap-4 hover:shadow-md transition-shadow cursor-pointer">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center">
              <ShoppingCart className="w-8 h-8 text-brand-blue" />
            </div>
            <span className="font-medium">Moda</span>
          </div>
          <div className="bg-white p-6 rounded-lg shadow-sm flex flex-col items-center justify-center gap-4 hover:shadow-md transition-shadow cursor-pointer">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center">
              <MapPin className="w-8 h-8 text-brand-blue" />
            </div>
            <span className="font-medium">Casa</span>
          </div>
          <div className="bg-white p-6 rounded-lg shadow-sm flex flex-col items-center justify-center gap-4 hover:shadow-md transition-shadow cursor-pointer">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center">
              <Gift className="w-8 h-8 text-brand-blue" />
            </div>
            <span className="font-medium">Esportes</span>
          </div>
        </div>
      </section>
    </div>
  );
}
