import React from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ShoppingBag, User, Search, Menu, X } from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'
import { useCart } from '../contexts/CartContext'
import { useStore } from '../contexts/StoreContext'
import { useState } from 'react'

export default function Navbar() {
  const { user, signOut } = useAuth()
  const { getItemsCount, setIsOpen: setCartOpen } = useCart()
  const { storeSettings } = useStore()
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const navigate = useNavigate()

  const handleSignOut = async () => {
    await signOut()
    navigate('/')
  }

  const navLinks = [
    { to: '/', text: 'Início' },
    { to: '/shop', text: 'Produtos' },
    { to: '/about', text: 'Sobre' },
    { to: '/contact', text: 'Contato' },
  ]

  return (
    <header className="bg-background/80 backdrop-blur-lg sticky top-0 z-50 border-b border-luxury-200/50">
      <div className="max-w-screen-xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-20">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-3">
            {storeSettings.logo && (
              <img 
                src={storeSettings.logo} 
                alt={storeSettings.name}
                className="h-8 w-auto"
              />
            )}
            <span className="font-luxury text-2xl font-semibold text-luxury-800 tracking-wider">
              {storeSettings.name}
            </span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-10">
            {navLinks.map(link => (
              <Link key={link.to} to={link.to} className="text-gray-700 hover:text-luxury-600 transition-colors font-medium">
                {link.text}
              </Link>
            ))}
          </nav>

          {/* Right Side Icons */}
          <div className="flex items-center space-x-5">
            {/* Search */}
            <button className="p-2 text-gray-600 hover:text-luxury-600 transition-colors hidden sm:block">
              <Search className="w-5 h-5" />
            </button>

            {/* User Menu */}
            <div className="relative group">
              <button className="p-2 text-gray-600 hover:text-luxury-600 transition-colors">
                <User className="w-5 h-5" />
              </button>
              
              {/* Dropdown */}
              <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-10">
                {user ? (
                  <div className="py-2">
                    <Link 
                      to="/profile" 
                      className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                    >
                      Meu Perfil
                    </Link>
                    <Link 
                      to="/orders" 
                      className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                    >
                      Meus Pedidos
                    </Link>
                    <button 
                      onClick={handleSignOut}
                      className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                    >
                      Sair
                    </button>
                  </div>
                ) : (
                  <div className="py-2">
                    <Link 
                      to="/login" 
                      className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                    >
                      Entrar
                    </Link>
                    <Link 
                      to="/register" 
                      className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                    >
                      Cadastrar
                    </Link>
                  </div>
                )}
              </div>
            </div>

            {/* Cart */}
            <button 
              onClick={() => setCartOpen(true)}
              className="p-2 text-gray-600 hover:text-luxury-600 transition-colors relative"
            >
              <ShoppingBag className="w-5 h-5" />
              {getItemsCount() > 0 && (
                <span className="absolute -top-1 -right-1 bg-luxury-600 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center font-bold">
                  {getItemsCount()}
                </span>
              )}
            </button>

            {/* Mobile Menu Button */}
            <button 
              className="md:hidden p-2 text-gray-600 hover:text-luxury-600 transition-colors"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
            >
              {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {isMenuOpen && (
        <div className="md:hidden border-t border-gray-200 py-4 px-4 sm:px-6 lg:px-8">
          <nav className="flex flex-col space-y-4">
            {navLinks.map(link => (
              <Link 
                key={link.to}
                to={link.to} 
                className="text-gray-700 hover:text-luxury-600 transition-colors py-2"
                onClick={() => setIsMenuOpen(false)}
              >
                {link.text}
              </Link>
            ))}
          </nav>
        </div>
      )}
    </header>
  )
}
