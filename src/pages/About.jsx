import React from 'react'
import { useStore } from '../contexts/StoreContext'
import Seo from '../components/Seo'
import LoadingSpinner from '../components/LoadingSpinner'

export default function About() {
  const { storeSettings, loading } = useStore()

  if (loading) {
    return <LoadingSpinner />
  }

  return (
    <>
      <Seo 
        title="Sobre Nós"
        description={storeSettings.about_us_content?.substring(0, 160) || 'Conheça mais sobre nossa história e missão.'}
        path="/about"
      />
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="bg-white p-8 md:p-12 rounded-lg shadow-lg">
          <h1 className="font-luxury text-4xl md:text-5xl font-bold text-gray-900 mb-6 text-center">
            Sobre a {storeSettings.name}
          </h1>
          <div 
            className="prose lg:prose-xl mx-auto text-gray-700 leading-relaxed"
            dangerouslySetInnerHTML={{ __html: storeSettings.about_us_content?.replace(/\n/g, '<br />') || '<p>Conteúdo sobre a loja será adicionado aqui. Edite nas configurações do painel de administrador.</p>' }}
          />
        </div>
      </div>
    </>
  )
}
