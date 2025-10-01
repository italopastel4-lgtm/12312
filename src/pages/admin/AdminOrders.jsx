import React, { useState, useEffect } from 'react'
import { supabase, logAdminActivity } from '../../lib/supabase'
import { Eye, ShoppingCart } from 'lucide-react'
import toast from 'react-hot-toast'
import LoadingSpinner from '../../components/LoadingSpinner'

export default function AdminOrders() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('confirmed') // Default filter

  useEffect(() => {
    fetchOrders()
  }, [filter]) // Re-fetch when filter changes

  const fetchOrders = async () => {
    setLoading(true)
    let query = supabase
      .from('orders')
      .select(`
        id,
        created_at,
        total,
        status,
        payment_status,
        users ( name, email )
      `)

    if (filter === 'confirmed') {
      // Mercado Pago's successful payment status is 'approved'
      query = query.eq('payment_status', 'approved')
    }
    
    query = query.order('created_at', { ascending: false })

    const { data } = await query
    setOrders(data || [])
    setLoading(false)
  }

  const handleStatusChange = async (orderId, newStatus) => {
    const { error } = await supabase
      .from('orders')
      .update({ status: newStatus })
      .eq('id', orderId)
    
    if (error) {
      toast.error('Erro ao atualizar status: ' + error.message)
    } else {
      toast.success('Status do pedido atualizado!')
      logAdminActivity('order_status_update', { orderId, newStatus })
      fetchOrders()
    }
  }

  const statusOptions = ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled']

  const renderContent = () => {
    if (loading) {
      return <LoadingSpinner message="Carregando pedidos..." />
    }

    if (orders.length === 0) {
      return (
        <div className="text-center py-16 bg-white rounded-lg shadow-md">
          <ShoppingCart className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-800">Nenhum pedido encontrado</h3>
          <p className="text-gray-500 mt-2">Não há pedidos que correspondam ao filtro selecionado.</p>
        </div>
      )
    }

    return (
      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Pedido</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Cliente</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Total</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status do Pedido</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Pagamento</th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Ações</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {orders.map(order => (
              <tr key={order.id}>
                <td className="px-6 py-4">
                  <div className="text-sm text-gray-900">#{order.id.substring(0, 8)}</div>
                  <div className="text-sm text-gray-500">{new Date(order.created_at).toLocaleDateString('pt-BR')}</div>
                </td>
                <td className="px-6 py-4">
                  <div className="text-sm font-medium text-gray-900">{order.users?.name || 'N/A'}</div>
                  <div className="text-sm text-gray-500">{order.users?.email || 'N/A'}</div>
                </td>
                <td className="px-6 py-4 text-sm text-gray-900">R$ {Number(order.total).toFixed(2)}</td>
                <td className="px-6 py-4">
                  <select 
                    value={order.status}
                    onChange={(e) => handleStatusChange(order.id, e.target.value)}
                    className="text-sm rounded-lg border-gray-300 focus:ring-luxury-500 focus:border-luxury-500"
                  >
                    {statusOptions.map(status => (
                      <option key={status} value={status}>{status}</option>
                    ))}
                  </select>
                </td>
                <td className="px-6 py-4">
                  <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${order.payment_status === 'approved' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}>
                    {order.payment_status}
                  </span>
                </td>
                <td className="px-6 py-4 text-right text-sm">
                  <button className="text-luxury-600 hover:text-luxury-900"><Eye className="w-5 h-5" /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    )
  }

  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-900 mb-6">Gerenciar Pedidos</h1>
      
      {/* Filter Tabs */}
      <div className="mb-4 border-b border-gray-200">
        <nav className="-mb-px flex space-x-8" aria-label="Tabs">
          <button
            onClick={() => setFilter('confirmed')}
            className={`
              ${filter === 'confirmed'
                ? 'border-luxury-500 text-luxury-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm`
            }
          >
            Pedidos Confirmados
          </button>
          <button
            onClick={() => setFilter('all')}
            className={`
              ${filter === 'all'
                ? 'border-luxury-500 text-luxury-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm`
            }
          >
            Todos os Pedidos
          </button>
        </nav>
      </div>

      {renderContent()}
    </div>
  )
}
