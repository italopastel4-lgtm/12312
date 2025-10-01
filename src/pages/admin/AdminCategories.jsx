import React, { useState, useEffect } from 'react'
import { supabase, logAdminActivity } from '../../lib/supabase'
import { Plus, Edit, Trash, List } from 'lucide-react'
import toast from 'react-hot-toast'
import LoadingSpinner from '../../components/LoadingSpinner'

const Modal = ({ isOpen, onClose, children }) => {
  if (!isOpen) return null
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-center items-center p-4">
      <div className="bg-white rounded-lg shadow-xl p-8 w-full max-w-lg">
        <div className="flex justify-end">
          <button onClick={onClose} className="text-gray-500 hover:text-gray-800 text-3xl leading-none">&times;</button>
        </div>
        {children}
      </div>
    </div>
  )
}

export default function AdminCategories() {
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingCategory, setEditingCategory] = useState(null)
  
  const initialFormState = { name: '', description: '', active: true }
  const [formState, setFormState] = useState(initialFormState)

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    setLoading(true)
    const { data } = await supabase.from('categories').select('*').order('name')
    setCategories(data || [])
    setLoading(false)
  }

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target
    setFormState(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }))
  }

  const handleOpenModal = (category = null) => {
    if (category) {
      setEditingCategory(category)
      setFormState(category)
    } else {
      setEditingCategory(null)
      setFormState(initialFormState)
    }
    setIsModalOpen(true)
  }

  const handleCloseModal = () => {
    setIsModalOpen(false)
    setEditingCategory(null)
    setFormState(initialFormState)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    let query
    if (editingCategory) {
      query = supabase.from('categories').update(formState).eq('id', editingCategory.id)
      logAdminActivity('category_update', { categoryId: editingCategory.id, name: formState.name })
    } else {
      query = supabase.from('categories').insert([formState])
      logAdminActivity('category_create', { name: formState.name })
    }

    const { error } = await query
    if (error) {
      toast.error('Erro: ' + error.message)
    } else {
      toast.success(`Categoria ${editingCategory ? 'atualizada' : 'criada'} com sucesso!`)
      fetchData()
      handleCloseModal()
    }
  }

  const handleDelete = async (category) => {
    if (window.confirm(`Tem certeza que deseja deletar a categoria "${category.name}"?`)) {
      const { error } = await supabase.from('categories').delete().eq('id', category.id)
      if (error) {
        toast.error('Erro ao deletar: ' + error.message)
      } else {
        toast.success('Categoria deletada com sucesso!')
        logAdminActivity('category_delete', { categoryId: category.id, name: category.name })
        fetchData()
      }
    }
  }

  const renderContent = () => {
    if (loading) {
      return <LoadingSpinner message="Carregando categorias..." />
    }

    if (categories.length === 0) {
      return (
        <div className="text-center py-16 bg-white rounded-lg shadow-md">
          <List className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-800">Nenhuma categoria encontrada</h3>
          <p className="text-gray-500 mt-2 mb-6">Crie categorias para organizar seus produtos.</p>
          <button onClick={() => handleOpenModal()} className="btn-primary flex items-center space-x-2 mx-auto">
            <Plus className="w-5 h-5" />
            <span>Adicionar Categoria</span>
          </button>
        </div>
      )
    }

    return (
      <div className="bg-white rounded-lg shadow-md p-6">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Nome</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Ações</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {categories.map(cat => (
              <tr key={cat.id}>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{cat.name}</td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${cat.active ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                    {cat.active ? 'Ativa' : 'Inativa'}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                  <button onClick={() => handleOpenModal(cat)} className="text-indigo-600 hover:text-indigo-900 mr-4"><Edit className="w-5 h-5" /></button>
                  <button onClick={() => handleDelete(cat)} className="text-red-600 hover:text-red-900"><Trash className="w-5 h-5" /></button>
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
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-900">Gerenciar Categorias</h1>
        <button onClick={() => handleOpenModal()} className="btn-primary flex items-center space-x-2">
          <Plus className="w-5 h-5" />
          <span>Adicionar Categoria</span>
        </button>
      </div>

      {renderContent()}

      <Modal isOpen={isModalOpen} onClose={handleCloseModal}>
        <h2 className="text-2xl font-bold mb-6">{editingCategory ? 'Editar Categoria' : 'Adicionar Categoria'}</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <input name="name" value={formState.name} onChange={handleInputChange} placeholder="Nome da Categoria" className="input-field" required />
          <textarea name="description" value={formState.description} onChange={handleInputChange} placeholder="Descrição (opcional)" className="input-field" />
          <div className="flex items-center">
            <input name="active" type="checkbox" checked={formState.active} onChange={handleInputChange} className="h-4 w-4 text-luxury-600 border-gray-300 rounded" id="cat-active" />
            <label htmlFor="cat-active" className="ml-2 block text-sm text-gray-900">Categoria Ativa</label>
          </div>
          <div className="flex justify-end space-x-4 pt-4">
            <button type="button" onClick={handleCloseModal} className="btn-secondary">Cancelar</button>
            <button type="submit" className="btn-primary">Salvar</button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
