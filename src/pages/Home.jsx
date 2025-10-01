import React from 'react'
import { Link } from 'react-router-dom'
import { useStore } from '../contexts/StoreContext'
import ProductCard from '../components/ProductCard'
import Seo from '../components/Seo'
import { ArrowRight, Truck, ShieldCheck, Headphones } from 'lucide-react'

export default function Home() {
  const { storeSettings, products } = useStore()
  
  const featuredProducts = products.slice(0, 4)

  return (
    <>
      <Seo />
      <div className="bg-background">
        {/* Hero Section */}
        <section className="relative h-[70vh] md:h-[85vh] flex items-center justify-center text-white">
          <div className="absolute inset-0">
            <img 
              src={storeSettings.banner || 'https://images.unsplash.com/photo-1541643600914-78b084683601?w=1920&h=1080&fit=crop'}
              alt="Essence Boutique Hero"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-black/10"></div>
          </div>
          
          <div className="relative z-10 text-center max-w-4xl mx-auto px-4 fade-in">
            <h1 className="font-luxury text-5xl md:text-7xl font-medium mb-4 drop-shadow-lg">
              {storeSettings.name}
            </h1>
            <p className="text-xl md:text-2xl mb-10 text-gray-100 drop-shadow-md">
              {storeSettings.description}
            </p>
            <Link 
              to="/shop"
              className="inline-flex items-center space-x-3 bg-white hover:bg-gray-100 text-luxury-800 px-10 py-4 rounded-full font-semibold transition-all duration-300 transform hover:scale-105 shadow-2xl"
            >
              <span>Explore Nossa Coleção</span>
            </Link>
          </div>
        </section>

        {/* Features Section */}
        <section className="py-24 bg-background">
          <div className="max-w-screen-xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid md:grid-cols-3 gap-12 text-center">
              <div className="p-6">
                <div className="text-luxury-600 w-20 h-20 flex items-center justify-center mx-auto mb-4">
                  <Truck className="w-12 h-12" strokeWidth={1.5} />
                </div>
                <h3 className="font-semibold text-xl mb-2 text-luxury-900">Entrega Rápida</h3>
                <p className="text-luxury-800/80">Entregamos em todo o Brasil com rapidez e segurança.</p>
              </div>
              
              <div className="p-6">
                <div className="text-luxury-600 w-20 h-20 flex items-center justify-center mx-auto mb-4">
                  <ShieldCheck className="w-12 h-12" strokeWidth={1.5} />
                </div>
                <h3 className="font-semibold text-xl mb-2 text-luxury-900">Produtos Originais</h3>
                <p className="text-luxury-800/80">Garantia de autenticidade em todos os nossos perfumes.</p>
              </div>
              
              <div className="p-6">
                <div className="text-luxury-600 w-20 h-20 flex items-center justify-center mx-auto mb-4">
                  <Headphones className="w-12 h-12" strokeWidth={1.5} />
                </div>
                <h3 className="font-semibold text-xl mb-2 text-luxury-900">Suporte 24/7</h3>
                <p className="text-luxury-800/80">Atendimento especializado sempre que precisar.</p>
              </div>
            </div>
          </div>
        </section>

        {/* Featured Products */}
        <section className="py-24">
          <div className="max-w-screen-xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16">
              <h2 className="font-luxury text-5xl font-medium text-luxury-900 mb-4">
                Produtos em Destaque
              </h2>
              <p className="text-xl text-luxury-800/80 max-w-2xl mx-auto">
                Descubra nossa seleção especial de fragrâncias exclusivas.
              </p>
            </div>
            
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8 mb-16">
              {featuredProducts.map(product => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
            
            <div className="text-center">
              <Link 
                to="/shop"
                className="inline-flex items-center space-x-2 btn-primary"
              >
                <span>Ver Todos os Produtos</span>
              </Link>
            </div>
          </div>
        </section>

        {/* Newsletter */}
        <section className="py-24 bg-luxury-100">
          <div className="max-w-4xl mx-auto text-center px-4 sm:px-6 lg:px-8">
            <h2 className="font-luxury text-4xl font-medium text-luxury-900 mb-4">
              Fique por Dentro das Novidades
            </h2>
            <p className="text-lg text-luxury-800/80 mb-8">
              Receba ofertas exclusivas e lançamentos direto no seu e-mail.
            </p>
            
            <form className="flex flex-col sm:flex-row gap-4 max-w-lg mx-auto">
              <input 
                type="email"
                placeholder="Seu melhor e-mail"
                className="flex-1 input-field"
                required
              />
              <button type="submit" className="btn-primary whitespace-nowrap">
                Inscrever-se
              </button>
            </form>
          </div>
        </section>
      </div>
    </>
  )
}
