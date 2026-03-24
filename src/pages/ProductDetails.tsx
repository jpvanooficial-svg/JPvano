import React, { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { Star, Truck, ShieldCheck, Heart, Share2, ChevronRight, Loader2, ShoppingCart } from "lucide-react";
import { doc, getDoc } from "firebase/firestore";
import { db } from "../firebase";
import { Product } from "../services/productService";
import { useCart } from "../context/CartContext";

export default function ProductDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [addingToCart, setAddingToCart] = useState(false);

  useEffect(() => {
    const fetchProduct = async () => {
      if (!id) return;
      try {
        const docRef = doc(db, "products", id);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          setProduct({ id: docSnap.id, ...docSnap.data() } as Product);
        }
      } catch (error) {
        console.error("Error fetching product:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [id]);

  const handleAddToCart = () => {
    if (!product) return;
    setAddingToCart(true);
    addToCart(product);
    setTimeout(() => setAddingToCart(false), 1000);
  };

  const handleBuyNow = () => {
    if (!product) return;
    addToCart(product);
    navigate("/cart");
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <Loader2 className="w-10 h-10 text-brand-blue animate-spin" />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center">
        <h2 className="text-2xl font-bold text-gray-800">Produto não encontrado</h2>
        <Link to="/" className="text-brand-blue hover:underline mt-4 inline-block">Voltar para a home</Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Breadcrumbs */}
      <nav className="flex items-center gap-2 text-xs text-gray-500 mb-6">
        <Link to="/" className="hover:text-brand-blue">Voltar à lista</Link>
        <ChevronRight className="w-3 h-3" />
        <span>{product.category}</span>
      </nav>

      <div className="bg-white rounded-lg shadow-sm p-6 grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Image Gallery */}
        <div className="lg:col-span-7 flex gap-4">
          <div className="flex flex-col gap-2">
            {product.images.map((img, idx) => (
              <div key={idx} className="w-16 h-16 border rounded cursor-pointer hover:border-brand-blue overflow-hidden">
                <img src={img} alt="" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
              </div>
            ))}
          </div>
          <div className="flex-grow border rounded-lg overflow-hidden flex items-center justify-center bg-white">
            <img src={product.images[0]} alt={product.title} className="max-w-full max-h-[500px] object-contain" referrerPolicy="no-referrer" />
          </div>
        </div>

        {/* Product Info */}
        <div className="lg:col-span-5 flex flex-col">
          <div className="flex items-center justify-between text-xs text-gray-500 mb-2">
            <span>Novo | {product.source === 'manual' ? 'Vendido por JPvano' : 'Importado'}</span>
            <div className="flex gap-4">
              <Heart className="w-5 h-5 cursor-pointer hover:text-red-500" />
              <Share2 className="w-5 h-5 cursor-pointer hover:text-brand-blue" />
            </div>
          </div>

          <h1 className="text-2xl font-bold text-brand-gray mb-4">{product.title}</h1>

          <div className="flex items-center gap-2 mb-6">
            <div className="flex text-brand-blue">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className={`w-4 h-4 ${(product.rating || 5) > i ? 'fill-current' : ''}`} />
              ))}
            </div>
            <span className="text-sm text-gray-500">({product.reviewCount || 0} avaliações)</span>
          </div>

          <div className="mb-8">
            {product.originalPrice && product.originalPrice > product.price && (
              <span className="text-sm text-gray-400 line-through">R$ {product.originalPrice.toLocaleString('pt-BR')}</span>
            )}
            <div className="flex items-center gap-3">
              <span className="text-4xl font-light">R$ {product.price.toLocaleString('pt-BR')}</span>
              {product.originalPrice && product.originalPrice > product.price && (
                <span className="text-green-600 text-lg font-medium">
                  {Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)}% OFF
                </span>
              )}
            </div>
            <p className="text-brand-blue font-medium mt-1">em 10x R$ {(product.price / 10).toLocaleString('pt-BR')} sem juros</p>
            <Link to="/payment-methods" className="text-xs text-brand-blue hover:underline mt-2 inline-block">Ver os meios de pagamento</Link>
          </div>

          {/* Shipping Info */}
          <div className="bg-gray-50 p-4 rounded-lg mb-8">
            <div className="flex gap-3 mb-4">
              <Truck className="w-6 h-6 text-green-600" />
              <div>
                <p className="text-sm font-medium text-green-600">Frete grátis</p>
                <p className="text-xs text-gray-500">Chegará grátis entre amanhã e quarta-feira</p>
                <Link to="/shipping" className="text-xs text-brand-blue hover:underline">Ver formas de entrega</Link>
              </div>
            </div>
            <div className="flex gap-3">
              <ShieldCheck className="w-6 h-6 text-brand-blue" />
              <div>
                <p className="text-sm font-medium">Compra Garantida</p>
                <p className="text-xs text-gray-500">Receba o produto que está esperando ou devolvemos o seu dinheiro.</p>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex flex-col gap-3">
            <button 
              onClick={handleBuyNow}
              className="w-full bg-brand-blue text-white py-3 rounded-md font-semibold hover:bg-blue-600 transition-colors"
            >
              Comprar agora
            </button>
            <button 
              onClick={handleAddToCart}
              disabled={addingToCart}
              className={`w-full py-3 rounded-md font-semibold transition-all flex items-center justify-center gap-2 ${
                addingToCart 
                  ? 'bg-green-500 text-white' 
                  : 'bg-brand-blue/10 text-brand-blue hover:bg-brand-blue/20'
              }`}
            >
              {addingToCart ? (
                <>Adicionado!</>
              ) : (
                <>
                  <ShoppingCart className="w-5 h-5" />
                  Adicionar ao carrinho
                </>
              )}
            </button>
          </div>

          <div className="mt-6 text-sm text-gray-500">
            <p>Vendido por <span className="text-brand-blue cursor-pointer">JPvano Oficial</span></p>
            <p className="mt-1">Estoque disponível: <span className="font-bold">{product.stock} unidades</span></p>
          </div>
        </div>
      </div>

      {/* Description Section */}
      <div className="bg-white rounded-lg shadow-sm p-8 mt-8">
        <h2 className="text-xl font-semibold mb-6 pb-4 border-b">Descrição</h2>
        <p className="text-gray-600 leading-relaxed whitespace-pre-line">
          {product.description}
        </p>
      </div>
    </div>
  );
}
