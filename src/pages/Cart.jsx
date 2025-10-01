import React from 'react'
import { Link } from 'react-router-dom'
import { useCart } from '../contexts/CartContext'
import { Plus, Minus, Trash2, ShoppingCart } from 'lucide-react'

export default function Cart() {
  const { items, updateQuantity, removeItem, getTotal, getItemsCount } = useCart()

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <h1 className="font-luxury text-4xl font-bold mb-8">Seu Carrinho</h1>

      {items.length === 0 ? (
        <div className="text-center bg-white p-12 rounded-lg shadow-md">
          <ShoppingCart className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h2 className="text-2xl font-semibold text-gray-800 mb-2">Seu carrinho está vazio</h2>
          <p className="text-gray-600 mb-6">Adicione produtos para vê-los aqui.</p>
          <Link to="/shop" className="btn-primary">
            Explorar Produtos
          </Link>
        </div>
      ) : (
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Cart Items */}
          <div className="lg:col-span-2 bg-white rounded-lg shadow-md p-6 space-y-6">
            {items.map(item => (
              <div key={item.id} className="flex items-center space-x-4 border-b pb-6 last:border-b-0">
                <img src={item.image_url} alt={item.name} className="w-24 h-24 rounded-lg object-cover" />
                <div className="flex-1">
                  <h3 className="font-semibold">{item.name}</h3>
                  <p className="text-gray-500 text-sm">{item.brand}</p>
                  <p className="font-bold text-luxury-600 mt-1">R$ {item.price.toFixed(2)}</p>
                </div>
                <div className="flex items-center border border-gray-300 rounded-lg">
                  <button onClick={() => updateQuantity(item.id, item.quantity - 1)} className="p-2"><Minus className="w-4 h-4" /></button>
                  <span className="px-4">{item.quantity}</span>
                  <button onClick={() => updateQuantity(item.id, item.quantity + 1)} className="p-2"><Plus className="w-4 h-4" /></button>
                </div>
                <p className="font-semibold w-24 text-right">R$ {(item.price * item.quantity).toFixed(2)}</p>
                <button onClick={() => removeItem(item.id)} className="text-gray-400 hover:text-red-600">
                  <Trash2 className="w-5 h-5" />
                </button>
              </div>
            ))}
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-md p-6 sticky top-24">
              <h2 className="text-xl font-semibold mb-4 border-b pb-4">Resumo do Pedido</h2>
              <div className="space-y-2 mb-4">
                <div className="flex justify-between">
                  <span>Subtotal ({getItemsCount()} itens)</span>
                  <span>R$ {getTotal().toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Frete</span>
                  <span className="text-green-600 font-semibold">Grátis</span>
                </div>
              </div>
              <div className="flex justify-between font-bold text-lg border-t pt-4">
                <span>Total</span>
                <span>R$ {getTotal().toFixed(2)}</span>
              </div>
              <Link to="/checkout" className="mt-6 w-full btn-primary text-center block">
                Finalizar Compra
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
