import React, { useState, useEffect } from 'react'
import { supabase, logAdminActivity } from '../../lib/supabase'
import { Plus, Edit, Trash, Upload, Package } from 'lucide-react'
import toast from 'react-hot-toast'
import LoadingSpinner from '../../components/LoadingSpinner'

// A simple modal component
const Modal = ({ isOpen, onClose, children }) => {
  if (!isOpen) return null
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-center items-center p-4">
      <div className="bg-white rounded-lg shadow-xl p-8 w-full max-w-2xl">
        <div className="flex justify-end">
          <button onClick={onClose} className="text-gray-500 hover:text-gray-800 text-3xl leading-none">&times;</button>
        </div>
        {children}
      </div>
    </div>
  )
}

export default function AdminProducts() {
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingProduct, setEditingProduct] = useState(null)
  
  const initialFormState = {
    name: '',
    description: '',
    price: 0,
    original_price: null,
    brand: '',
    category_id: '',
    stock: 0,
    image_url: '',
    active: true,
    weight: 0.3,
    length: 15,
    height: 10,
    width: 10,
  }
  const [formState, setFormState] = useState(initialFormState)
  const [isUploading, setIsUploading] = useState(false)

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    setLoading(true)
    const { data: productsData } = await supabase.from('products').select('*, categories(name)').order('created_at', { ascending: false })
    const { data: categoriesData } = await supabase.from('categories').select('*').order('name')
    setProducts(productsData || [])
    setCategories(categoriesData || [])
    setLoading(false)
  }

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target
    setFormState(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }))
  }

  const handleImageUpload = async (e) => {
    const file = e.target.files[0]
    if (!file) return

    setIsUploading(true)
    const fileName = `products/${Date.now()}-${file.name}`
    const { error } = await supabase.storage
      .from('store-assets')
      .upload(fileName, file)

    if (error) {
      toast.error('Erro no upload da imagem.')
      setIsUploading(false)
      return
    }

    const { data: { publicUrl } } = supabase.storage
      .from('store-assets')
      .getPublicUrl(fileName)

    setFormState(prev => ({ ...prev, image_url: publicUrl }))
    setIsUploading(false)
    toast.success('Imagem carregada!')
  }

  const handleOpenModal = (product = null) => {
    if (product) {
      setEditingProduct(product)
      setFormState({ ...initialFormState, ...product })
    } else {
      setEditingProduct(null)
      setFormState(initialFormState)
    }
    setIsModalOpen(true)
  }

  const handleCloseModal = () => {
    setIsModalOpen(false)
    setEditingProduct(null)
    setFormState(initialFormState)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    const payload = { ...formState }
    // Ensure numeric values are correct
    payload.price = parseFloat(payload.price) || 0
    payload.original_price = payload.original_price ? parseFloat(payload.original_price) : null
    payload.stock = parseInt(payload.stock, 10) || 0
    payload.weight = parseFloat(payload.weight) || 0
    payload.length = parseInt(payload.length, 10) || 0
    payload.height = parseInt(payload.height, 10) || 0
    payload.width = parseInt(payload.width, 10) || 0

    let query
    if (editingProduct) {
      query = supabase.from('products').update(payload).eq('id', editingProduct.id)
      logAdminActivity('product_update', { productId: editingProduct.id, name: payload.name })
    } else {
      query = supabase.from('products').insert([payload])
      logAdminActivity('product_create', { name: payload.name })
    }

    const { error } = await query
    if (error) {
      toast.error('Erro: ' + error.message)
    } else {
      toast.success(`Produto ${editingProduct ? 'atualizado' : 'criado'} com sucesso!`)
      fetchData()
      handleCloseModal()
    }
  }

  const handleDelete = async (product) => {
    if (window.confirm(`Tem certeza que deseja deletar o produto "${product.name}"?`)) {
      const { error } = await supabase.from('products').delete().eq('id', product.id)
      if (error) {
        toast.error('Erro ao deletar: ' + error.message)
      } else {
        toast.success('Produto deletado com sucesso!')
        logAdminActivity('product_delete', { productId: product.id, name: product.name })
        fetchData()
      }
    }
  }

  const renderContent = () => {
    if (loading) {
      return <LoadingSpinner message="Carregando produtos..." />
    }

    if (products.length === 0) {
      return (
        <div className="text-center py-16 bg-white rounded-lg shadow-md">
          <Package className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-800">Nenhum produto cadastrado</h3>
          <p className="text-gray-500 mt-2 mb-6">Comece adicionando seu primeiro produto.</p>
          <button onClick={() => handleOpenModal()} className="btn-primary flex items-center space-x-2 mx-auto">
            <Plus className="w-5 h-5" />
            <span>Adicionar Produto</span>
          </button>
        </div>
      )
    }

    return (
      <div className="bg-white rounded-lg shadow-md p-6">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Produto</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Preço</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Estoque</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Ações</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {products.map(product => (
              <tr key={product.id}>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center">
                    <img src={product.image_url} alt={product.name} className="w-10 h-10 rounded-md object-cover mr-4" />
                    <div>
                      <div className="text-sm font-medium text-gray-900">{product.name}</div>
                      <div className="text-sm text-gray-500">{product.categories?.name}</div>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">R$ {Number(product.price).toFixed(2)}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{product.stock}</td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${product.active ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                    {product.active ? 'Ativo' : 'Inativo'}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                  <button onClick={() => handleOpenModal(product)} className="text-indigo-600 hover:text-indigo-900 mr-4"><Edit className="w-5 h-5" /></button>
                  <button onClick={() => handleDelete(product)} className="text-red-600 hover:text-red-900"><Trash className="w-5 h-5" /></button>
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
        <h1 className="text-3xl font-bold text-gray-900">Gerenciar Produtos</h1>
        <button onClick={() => handleOpenModal()} className="btn-primary flex items-center space-x-2">
          <Plus className="w-5 h-5" />
          <span>Adicionar Produto</span>
        </button>
      </div>

      {renderContent()}

      <Modal isOpen={isModalOpen} onClose={handleCloseModal}>
        <h2 className="text-2xl font-bold mb-6">{editingProduct ? 'Editar Produto' : 'Adicionar Produto'}</h2>
        <form onSubmit={handleSubmit} className="space-y-4 max-h-[70vh] overflow-y-auto pr-4">
          <input name="name" value={formState.name} onChange={handleInputChange} placeholder="Nome do Produto" className="input-field" required />
          <textarea name="description" value={formState.description} onChange={handleInputChange} placeholder="Descrição" className="input-field" />
          <div className="grid grid-cols-2 gap-4">
            <input name="price" type="number" step="0.01" value={formState.price} onChange={handleInputChange} placeholder="Preço" className="input-field" required />
            <input name="original_price" type="number" step="0.01" value={formState.original_price || ''} onChange={handleInputChange} placeholder="Preço Original (Opcional)" className="input-field" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <input name="brand" value={formState.brand} onChange={handleInputChange} placeholder="Marca" className="input-field" />
            <input name="stock" type="number" value={formState.stock} onChange={handleInputChange} placeholder="Estoque" className="input-field" />
          </div>
          <select name="category_id" value={formState.category_id} onChange={handleInputChange} className="input-field" required>
            <option value="">Selecione a Categoria</option>
            {categories.map(cat => <option key={cat.id} value={cat.id}>{cat.name}</option>)}
          </select>

          {/* Shipping Information */}
          <div className="pt-4 border-t">
            <h3 className="text-lg font-medium text-gray-800 mb-2">Informações de Envio</h3>
            <div className="grid grid-cols-2 gap-4">
              <input name="weight" type="number" step="0.01" value={formState.weight} onChange={handleInputChange} placeholder="Peso (kg)" className="input-field" required />
              <input name="length" type="number" value={formState.length} onChange={handleInputChange} placeholder="Comprimento (cm)" className="input-field" required />
            </div>
            <div className="grid grid-cols-2 gap-4 mt-4">
              <input name="height" type="number" value={formState.height} onChange={handleInputChange} placeholder="Altura (cm)" className="input-field" required />
              <input name="width" type="number" value={formState.width} onChange={handleInputChange} placeholder="Largura (cm)" className="input-field" required />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Imagem do Produto</label>
            <div className="flex items-center space-x-4">
              {formState.image_url && <img src={formState.image_url} alt="Preview" className="w-16 h-16 rounded-md object-cover" />}
              <input type="file" id="image-upload" className="hidden" onChange={handleImageUpload} accept="image/*" />
              <label htmlFor="image-upload" className="cursor-pointer flex items-center space-x-2 px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50">
                <Upload className="w-4 h-4" />
                <span>{isUploading ? 'Enviando...' : 'Escolher Imagem'}</span>
              </label>
            </div>
          </div>
          <div className="flex items-center">
            <input name="active" type="checkbox" checked={formState.active} onChange={handleInputChange} className="h-4 w-4 text-luxury-600 border-gray-300 rounded" id="active" />
            <label htmlFor="active" className="ml-2 block text-sm text-gray-900">Produto Ativo</label>
          </div>
          <div className="flex justify-end space-x-4 pt-4">
            <button type="button" onClick={handleCloseModal} className="btn-secondary">Cancelar</button>
            <button type="submit" className="btn-primary" disabled={isUploading}>{isUploading ? 'Aguarde...' : 'Salvar'}</button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
