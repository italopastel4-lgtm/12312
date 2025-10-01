import React from 'react'
import { Link } from 'react-router-dom'
import { ShoppingCart, Heart, Star } from 'lucide-react'
import { useCart } from '../contexts/CartContext'

export default function ProductCard({ product }) {
  const { addItem } = useCart()

  const handleAddToCart = (e) => {
    e.preventDefault()
    addItem(product)
  }

  return (
    <div className="card group cursor-pointer transform transition-all duration-300 hover:scale-105">
      <Link to={`/product/${product.id}`}>
        <div className="relative overflow-hidden">
          <img 
            src={product.image_url} 
            alt={product.name}
            className="w-full h-64 object-cover transition-transform duration-300 group-hover:scale-110"
          />
          <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
            <button className="p-2 bg-white rounded-full shadow-lg hover:bg-gray-50">
              <Heart className="w-4 h-4 text-gray-600" />
            </button>
          </div>
          {product.discount && (
            <div className="absolute top-4 left-4 bg-red-500 text-white px-2 py-1 rounded text-sm font-semibold">
              -{product.discount}%
            </div>
          )}
        </div>
        
        <div className="p-6">
          <div className="mb-2">
            <span className="text-sm text-gray-500 uppercase tracking-wide">
              {product.brand}
            </span>
          </div>
          
          <h3 className="font-semibold text-lg mb-2 group-hover:text-luxury-600 transition-colors">
            {product.name}
          </h3>
          
          <div className="flex items-center mb-3">
            <div className="flex items-center">
              {[...Array(5)].map((_, i) => (
                <Star 
                  key={i}
                  className={`w-4 h-4 ${i < product.rating ? 'text-yellow-400 fill-current' : 'text-gray-300'}`}
                />
              ))}
            </div>
            <span className="text-sm text-gray-500 ml-2">({product.reviews})</span>
          </div>
          
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              {product.original_price && (
                <span className="text-gray-400 line-through text-sm">
                  R$ {product.original_price.toFixed(2)}
                </span>
              )}
              <span className="text-xl font-bold text-luxury-600">
                R$ {product.price.toFixed(2)}
              </span>
            </div>
          </div>
          
          <div className="mt-4 flex space-x-2">
            <button 
              onClick={handleAddToCart}
              className="flex-1 btn-primary flex items-center justify-center space-x-2"
            >
              <ShoppingCart className="w-4 h-4" />
              <span>Adicionar</span>
            </button>
          </div>
        </div>
      </Link>
    </div>
  )
}
