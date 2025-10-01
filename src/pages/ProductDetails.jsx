import React, { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useCart } from '../contexts/CartContext'
import toast from 'react-hot-toast'
import LoadingSpinner from '../components/LoadingSpinner'
import ProductCard from '../components/ProductCard'
import Seo from '../components/Seo'
import { Star, ShoppingCart, Plus, Minus } from 'lucide-react'

export default function ProductDetails() {
  const { id } = useParams()
  const { addItem } = useCart()
  
  const [product, setProduct] = useState(null)
  const [relatedProducts, setRelatedProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [quantity, setQuantity] = useState(1)

  useEffect(() => {
    const fetchProduct = async () => {
      setLoading(true)
      setQuantity(1)
      
      const { data: productData, error } = await supabase
        .from('products')
        .select('*, categories(name)')
        .eq('id', id)
        .single()

      if (error || !productData) {
        console.error('Error fetching product:', error)
        setLoading(false)
        return
      }
      
      setProduct(productData)

      // Fetch related products from the same category
      if (productData.category_id) {
        const { data: relatedData } = await supabase
          .from('products')
          .select('*')
          .eq('category_id', productData.category_id)
          .neq('id', id)
          .limit(4)
        
        setRelatedProducts(relatedData || [])
      }

      setLoading(false)
    }

    fetchProduct()
  }, [id])

  const handleAddToCart = () => {
    addItem(product, quantity)
    toast.success(`${quantity}x ${product.name} adicionado ao carrinho!`)
  }

  if (loading) {
    return <LoadingSpinner message="Carregando detalhes do perfume..." />
  }

  if (!product) {
    return (
      <div className="text-center py-20">
        <h2 className="text-2xl font-bold">Produto não encontrado</h2>
        <Link to="/shop" className="mt-4 btn-primary">Voltar para a loja</Link>
      </div>
    )
  }

  return (
    <>
      <Seo 
        title={product.name}
        description={product.description}
        image={product.image_url}
        path={`/product/${product.id}`}
      />
      <div className="bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid md:grid-cols-2 gap-12">
            {/* Product Image Gallery */}
            <div>
              <img 
                src={product.image_url} 
                alt={product.name}
                className="w-full rounded-lg shadow-lg object-cover aspect-square"
              />
            </div>

            {/* Product Info */}
            <div className="flex flex-col justify-center">
              <span className="text-luxury-600 font-semibold uppercase tracking-wider mb-2">
                {product.brand}
              </span>
              <h1 className="font-luxury text-4xl font-bold text-gray-900 mb-4">
                {product.name}
              </h1>
              <div className="flex items-center mb-4">
                <div className="flex items-center">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className={`w-5 h-5 ${i < product.rating ? 'text-yellow-400 fill-current' : 'text-gray-300'}`} />
                  ))}
                </div>
                <span className="text-sm text-gray-500 ml-2">({product.reviews} avaliações)</span>
              </div>
              <p className="text-gray-600 mb-6 leading-relaxed">
                {product.description}
              </p>
              <div className="flex items-baseline space-x-2 mb-6">
                {product.original_price && (
                  <span className="text-gray-400 line-through text-xl">
                    R$ {product.original_price.toFixed(2)}
                  </span>
                )}
                <span className="text-4xl font-bold text-luxury-700">
                  R$ {product.price.toFixed(2)}
                </span>
              </div>
              
              <div className="flex items-center space-x-4 mb-8">
                <div className="flex items-center border border-gray-300 rounded-lg">
                  <button onClick={() => setQuantity(q => Math.max(1, q - 1))} className="p-3 text-gray-600"><Minus className="w-4 h-4" /></button>
                  <span className="px-4 font-semibold">{quantity}</span>
                  <button onClick={() => setQuantity(q => q + 1)} className="p-3 text-gray-600"><Plus className="w-4 h-4" /></button>
                </div>
                <button 
                  onClick={handleAddToCart}
                  className="flex-1 btn-primary flex items-center justify-center space-x-2"
                >
                  <ShoppingCart className="w-5 h-5" />
                  <span>Adicionar ao Carrinho</span>
                </button>
              </div>

              <div className="text-sm text-gray-500">
                <strong>Categoria:</strong> <Link to={`/shop?category=${product.category_id}`} className="text-luxury-600 hover:underline">{product.categories.name}</Link>
              </div>
            </div>
          </div>
        </div>

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <section className="py-16 bg-white">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <h2 className="font-luxury text-3xl font-bold text-center mb-8">
                Você também pode gostar
              </h2>
              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {relatedProducts.map(p => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </div>
            </div>
          </section>
        )}
      </div>
    </>
  )
}
