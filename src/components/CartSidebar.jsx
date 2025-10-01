import React from 'react'
import { Link } from 'react-router-dom'
import { useCart } from '../contexts/CartContext'
import { X, Plus, Minus, Trash2 } from 'lucide-react'

export default function CartSidebar() {
  const { isOpen, setIsOpen, items, updateQuantity, removeItem, getTotal } = useCart()

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50">
      <div className="fixed top-0 right-0 h-full w-full max-w-md bg-white shadow-lg flex flex-col">
        {/* Header */}
        <div className="flex justify-between items-center p-6 border-b">
          <h2 className="text-xl font-semibold">Seu Carrinho</h2>
          <button onClick={() => setIsOpen(false)} className="text-gray-500 hover:text-gray-800">
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Cart Items */}
        {items.length > 0 ? (
          <div className="flex-1 overflow-y-auto p-6 space-y-4">
            {items.map(item => (
              <div key={item.id} className="flex items-center space-x-4">
                <img src={item.image_url} alt={item.name} className="w-20 h-20 rounded-lg object-cover" />
                <div className="flex-1">
                  <h3 className="font-semibold text-sm">{item.name}</h3>
                  <p className="text-gray-500 text-sm">R$ {item.price.toFixed(2)}</p>
                  <div className="flex items-center mt-2">
                    <button onClick={() => updateQuantity(item.id, item.quantity - 1)} className="p-1 border rounded-md"><Minus className="w-4 h-4" /></button>
                    <span className="px-4">{item.quantity}</span>
                    <button onClick={() => updateQuantity(item.id, item.quantity + 1)} className="p-1 border rounded-md"><Plus className="w-4 h-4" /></button>
                  </div>
                </div>
                <button onClick={() => removeItem(item.id)} className="text-gray-400 hover:text-red-600">
                  <Trash2 className="w-5 h-5" />
                </button>
              </div>
            ))}
          </div>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-center p-6">
            <p className="text-gray-600">Seu carrinho está vazio.</p>
            <Link to="/shop" onClick={() => setIsOpen(false)} className="mt-4 btn-primary">
              Continuar Comprando
            </Link>
          </div>
        )}

        {/* Footer */}
        {items.length > 0 && (
          <div className="p-6 border-t">
            <div className="flex justify-between items-center mb-4">
              <span className="font-semibold">Subtotal</span>
              <span className="font-bold text-xl">R$ {getTotal().toFixed(2)}</span>
            </div>
            <Link to="/checkout" onClick={() => setIsOpen(false)} className="w-full btn-primary text-center block">
              Finalizar Compra
            </Link>
          </div>
        )}
      </div>
    </div>
  )
}
