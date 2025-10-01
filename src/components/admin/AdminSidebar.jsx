import React from 'react'
import { NavLink, Link } from 'react-router-dom'
import { useStore } from '../../contexts/StoreContext'
import { 
  LayoutDashboard, 
  Package, 
  ShoppingCart, 
  Users, 
  Settings,
  Eye,
  List,
  History
} from 'lucide-react'

export default function AdminSidebar() {
  const { storeSettings } = useStore()

  const navLinks = [
    { to: '/admin/dashboard', icon: LayoutDashboard, text: 'Dashboard' },
    { to: '/admin/products', icon: Package, text: 'Produtos' },
    { to: '/admin/categories', icon: List, text: 'Categorias' },
    { to: '/admin/orders', icon: ShoppingCart, text: 'Pedidos' },
    { to: '/admin/users', icon: Users, text: 'Usuários' },
    { to: '/admin/settings', icon: Settings, text: 'Configurações' },
    { to: '/admin/logs', icon: History, text: 'Logs de Atividade' },
  ]

  return (
    <div className="w-64 bg-gray-900 text-white flex flex-col">
      <div className="flex items-center justify-center h-20 border-b border-gray-800">
        <Link to="/admin/dashboard" className="flex items-center space-x-2">
          <img 
            src={storeSettings.logo} 
            alt={storeSettings.name}
            className="h-8 w-auto rounded"
          />
          <span className="font-bold text-lg">{storeSettings.name}</span>
        </Link>
      </div>
      <nav className="flex-1 px-4 py-6 space-y-2">
        {navLinks.map(link => (
          <NavLink
            key={link.to}
            to={link.to}
            className={({ isActive }) => 
              `flex items-center space-x-3 px-4 py-2 rounded-lg transition-colors ${
                isActive 
                  ? 'bg-luxury-600 text-white' 
                  : 'text-gray-300 hover:bg-gray-700 hover:text-white'
              }`
            }
          >
            <link.icon className="w-5 h-5" />
            <span>{link.text}</span>
          </NavLink>
        ))}
      </nav>
      <div className="p-4 border-t border-gray-800">
        <Link 
          to="/"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-center space-x-2 w-full text-center px-4 py-2 rounded-lg bg-gray-700 hover:bg-gray-600 transition-colors"
        >
          <Eye className="w-5 h-5" />
          <span>Ver Loja</span>
        </Link>
      </div>
    </div>
  )
}
