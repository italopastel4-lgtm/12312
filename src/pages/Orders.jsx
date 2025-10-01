import React, { useState, useEffect } from 'react'
import { useAuth } from '../contexts/AuthContext'
import { supabase } from '../lib/supabase'
import LoadingSpinner from '../components/LoadingSpinner'
import { Link } from 'react-router-dom'
import { Package } from 'lucide-react'

export default function Orders() {
  const { user } = useAuth()
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchOrders = async () => {
      if (user) {
        const { data, error } = await supabase
          .from('orders')
          .select(`
            id,
            created_at,
            total,
            status,
            order_items (
              price,
              quantity,
              products ( id, name, image_url )
            )
          `)
          .eq('user_id', user.id)
          .order('created_at', { ascending: false })

        if (error) {
          console.error('Error fetching orders:', error)
        } else {
          setOrders(data)
        }
        setLoading(false)
      }
    }
    fetchOrders()
  }, [user])

  if (loading) {
    return <LoadingSpinner message="Carregando seus pedidos..." />
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <h1 className="font-luxury text-4xl font-bold mb-8">Meus Pedidos</h1>
      
      {orders.length === 0 ? (
        <div className="text-center bg-white p-12 rounded-lg shadow-md">
          <Package className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h2 className="text-2xl font-semibold text-gray-800 mb-2">Você ainda não fez nenhum pedido</h2>
          <p className="text-gray-600 mb-6">Explore nossa coleção e encontre sua próxima fragrância favorita.</p>
          <Link to="/shop" className="btn-primary">Começar a Comprar</Link>
        </div>
      ) : (
        <div className="space-y-8">
          {orders.map(order => (
            <div key={order.id} className="bg-white rounded-lg shadow-md overflow-hidden">
              <div className="p-4 bg-gray-50 border-b flex justify-between items-center flex-wrap gap-4">
                <div>
                  <p className="text-sm text-gray-500">Pedido realizado em</p>
                  <p className="font-semibold">{new Date(order.created_at).toLocaleDateString('pt-BR')}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Total</p>
                  <p className="font-semibold">R$ {order.total.toFixed(2)}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm text-gray-500">Pedido Nº</p>
                  <p className="font-mono text-sm">{order.id.substring(0, 8)}</p>
                </div>
              </div>
              <div className="p-4">
                <p className="font-semibold mb-4">Status: <span className="text-luxury-600 capitalize">{order.status}</span></p>
                <div className="space-y-4">
                  {order.order_items.map(item => (
                    <div key={item.products.id} className="flex items-center space-x-4">
                      <img src={item.products.image_url} alt={item.products.name} className="w-16 h-16 rounded-lg object-cover" />
                      <div>
                        <p className="font-medium">{item.products.name}</p>
                        <p className="text-sm text-gray-500">{item.quantity} x R$ {item.price.toFixed(2)}</p>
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
  )
}
