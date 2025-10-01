import React, { useState } from 'react'
import { useStore } from '../contexts/StoreContext'
import Seo from '../components/Seo'
import LoadingSpinner from '../components/LoadingSpinner'
import { ChevronDown } from 'lucide-react'

const AccordionItem = ({ question, answer, isOpen, onClick }) => {
  return (
    <div className="border-b">
      <button
        className="w-full text-left py-6 flex justify-between items-center"
        onClick={onClick}
      >
        <span className="font-semibold text-lg text-gray-800">{question}</span>
        <ChevronDown className={`w-5 h-5 transition-transform ${isOpen ? 'transform rotate-180' : ''}`} />
      </button>
      {isOpen && (
        <div className="pb-6 text-gray-600">
          <p>{answer}</p>
        </div>
      )}
    </div>
  )
}

export default function Faq() {
  const { storeSettings, loading } = useStore()
  const [openIndex, setOpenIndex] = useState(null)

  const handleToggle = (index) => {
    setOpenIndex(openIndex === index ? null : index)
  }

  if (loading) {
    return <LoadingSpinner />
  }

  const faqItems = Array.isArray(storeSettings.faq_content) ? storeSettings.faq_content : []

  return (
    <>
      <Seo 
        title="Perguntas Frequentes (FAQ)"
        description="Encontre respostas para as perguntas mais comuns sobre nossos produtos, entrega e pagamentos."
        path="/faq"
      />
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center mb-12">
          <h1 className="font-luxury text-5xl font-bold text-gray-900 mb-4">Perguntas Frequentes</h1>
          <p className="text-xl text-gray-600">Tudo o que você precisa saber.</p>
        </div>

        <div className="bg-white p-8 md:p-12 rounded-lg shadow-lg">
          {faqItems.length > 0 ? (
            faqItems.map((item, index) => (
              <AccordionItem
                key={index}
                question={item.q}
                answer={item.a}
                isOpen={openIndex === index}
                onClick={() => handleToggle(index)}
              />
            ))
          ) : (
            <p className="text-center text-gray-500">Nenhuma pergunta frequente foi adicionada ainda. Edite nas configurações do painel de administrador.</p>
          )}
        </div>
      </div>
    </>
  )
}
