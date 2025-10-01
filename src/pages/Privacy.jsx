import React from 'react'
import { useStore } from '../contexts/StoreContext'
import Seo from '../components/Seo'
import LoadingSpinner from '../components/LoadingSpinner'

export default function Privacy() {
  const { storeSettings, loading } = useStore()

  if (loading) {
    return <LoadingSpinner />
  }

  return (
    <>
      <Seo 
        title="Política de Privacidade"
        description="Entenda como seus dados são coletados, usados e protegidos."
        path="/privacy"
      />
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="bg-white p-8 md:p-12 rounded-lg shadow-lg">
          <h1 className="font-luxury text-4xl md:text-5xl font-bold text-gray-900 mb-6 text-center">
            Política de Privacidade
          </h1>
          <div 
            className="prose lg:prose-xl mx-auto text-gray-700 leading-relaxed"
            dangerouslySetInnerHTML={{ __html: storeSettings.privacy_policy?.replace(/\n/g, '<br />') || '<p>Conteúdo sobre a política de privacidade será adicionado aqui. Edite nas configurações do painel de administrador.</p>' }}
          />
        </div>
      </div>
    </>
  )
}
