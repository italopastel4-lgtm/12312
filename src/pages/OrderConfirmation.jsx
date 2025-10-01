import React, { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import LoadingSpinner from '../components/LoadingSpinner'
import Seo from '../components/Seo'
import { CheckCircle } from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'

export default function OrderConfirmation() {
  const { orderId } = useParams()
  const { user } = useAuth()
  const [order, setOrder] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchOrder = async () => {
      const { data, error } = await supabase
        .from('orders')
        .select(`
          id,
          created_at,
          total,
          shipping_address,
          order_items (
            price,
            quantity,
            products ( name, image_url )
          )
        `)
        .eq('id', orderId)
        .single()
      
      if (error) {
        console.error('Error fetching order confirmation:', error)
      } else {
        setOrder(data)
      }
      setLoading(false)
    }
    fetchOrder()
  }, [orderId])

  if (loading) {
    return <LoadingSpinner message="Confirmando seu pedido..." />
  }

  if (!order) {
    return (
      <div className="text-center py-20">
        <h2 className="text-2xl font-bold">Pedido não encontrado</h2>
        <Link to="/orders" className="mt-4 btn-primary">Ver meus pedidos</Link>
      </div>
    )
  }

  return (
    <>
      <Seo 
        title={`Pedido Confirmado #${order.id.substring(0, 8)}`}
        description="Seu pedido foi recebido e está sendo processado."
      />
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="bg-white p-8 rounded-lg shadow-lg text-center">
          <CheckCircle className="w-20 h-20 text-green-500 mx-auto mb-4" />
          <h1 className="font-luxury text-4xl font-bold text-gray-900 mb-2">Obrigado pelo seu pedido, {user?.user_metadata.full_name}!</h1>
          <p className="text-gray-600 text-lg mb-6">Seu pedido foi realizado com sucesso e está sendo processado.</p>
          <p className="text-sm text-gray-500 mb-8">Número do Pedido: <span className="font-mono font-semibold text-gray-700">{order.id}</span></p>

          <div className="text-left border-t border-b my-8 py-8">
            <h2 className="font-semibold text-xl mb-6">Resumo do Pedido</h2>
            <div className="space-y-4 mb-6">
              {order.order_items.map((item, index) => (
                <div key={index} className="flex items-center space-x-4">
                  <img src={item.products.image_url} alt={item.products.name} className="w-16 h-16 rounded-lg object-cover" />
                  <div className="flex-1">
                    <p className="font-medium">{item.products.name}</p>
                    <p className="text-sm text-gray-500">{item.quantity} x R$ {item.price.toFixed(2)}</p>
                  </div>
                  <p className="font-semibold">R$ {(item.quantity * item.price).toFixed(2)}</p>
                </div>
              ))}
            </div>
            <div className="flex justify-between items-center font-bold text-lg border-t pt-4">
              <span>Total</span>
              <span>R$ {order.total.toFixed(2)}</span>
            </div>
          </div>

          <div className="text-left mb-8">
            <h3 className="font-semibold text-lg mb-2">Endereço de Entrega</h3>
            <p className="text-gray-600">
              {order.shipping_address.address}<br />
              {order.shipping_address.city}, {order.shipping_address.state} - {order.shipping_address.zip}<br />
              {order.shipping_address.country}
            </p>
          </div>

          <div className="flex justify-center space-x-4">
            <Link to="/shop" className="btn-secondary">Continuar Comprando</Link>
            <Link to="/orders" className="btn-primary">Ver Meus Pedidos</Link>
          </div>
        </div>
      </div>
    </>
  )
}
