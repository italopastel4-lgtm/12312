import React, { useState, useEffect } from 'react'
import { supabase, logAdminActivity } from '../../lib/supabase'
import { Edit, Users } from 'lucide-react'
import toast from 'react-hot-toast'
import LoadingSpinner from '../../components/LoadingSpinner'

export default function AdminUsers() {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchUsers()
  }, [])

  const fetchUsers = async () => {
    setLoading(true)
    const { data } = await supabase
      .from('users')
      .select('*')
      .order('created_at', { ascending: false })
    setUsers(data || [])
    setLoading(false)
  }

  const handleRoleChange = async (userId, userEmail, newRole) => {
    const { error } = await supabase
      .from('users')
      .update({ role: newRole })
      .eq('id', userId)

    if (error) {
      toast.error('Erro ao atualizar o papel do usuário: ' + error.message)
    } else {
      toast.success('Papel do usuário atualizado!')
      logAdminActivity('user_role_change', { userId, userEmail, newRole })
      fetchUsers()
    }
  }

  const renderContent = () => {
    if (loading) {
      return <LoadingSpinner message="Carregando usuários..." />
    }

    if (users.length === 0) {
      return (
        <div className="text-center py-16 bg-white rounded-lg shadow-md">
          <Users className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-800">Nenhum usuário encontrado</h3>
          <p className="text-gray-500 mt-2">Novos clientes e administradores aparecerão aqui.</p>
        </div>
      )
    }

    return (
      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Usuário</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Data de Cadastro</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Papel</th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Ações</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {users.map(user => (
              <tr key={user.id}>
                <td className="px-6 py-4">
                  <div className="text-sm font-medium text-gray-900">{user.name}</div>
                  <div className="text-sm text-gray-500">{user.email}</div>
                </td>
                <td className="px-6 py-4 text-sm text-gray-500">
                  {new Date(user.created_at).toLocaleDateString('pt-BR')}
                </td>
                <td className="px-6 py-4">
                  <select
                    value={user.role}
                    onChange={(e) => handleRoleChange(user.id, user.email, e.target.value)}
                    className={`text-sm rounded-lg border-gray-300 focus:ring-luxury-500 focus:border-luxury-500 ${user.role === 'admin' ? 'font-bold text-luxury-700' : ''}`}
                  >
                    <option value="customer">Cliente</option>
                    <option value="admin">Admin</option>
                  </select>
                </td>
                <td className="px-6 py-4 text-right text-sm">
                  <button className="text-luxury-600 hover:text-luxury-900"><Edit className="w-5 h-5" /></button>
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
      <h1 className="text-3xl font-bold text-gray-900 mb-6">Gerenciar Usuários</h1>
      {renderContent()}
    </div>
  )
}
