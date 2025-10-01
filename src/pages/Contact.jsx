import React from 'react'
import { useStore } from '../contexts/StoreContext'
import Seo from '../components/Seo'
import { Mail, Phone, MapPin } from 'lucide-react'

export default function Contact() {
  const { storeSettings } = useStore()

  return (
    <>
      <Seo 
        title="Contato"
        description="Entre em contato conosco. Estamos aqui para ajudar."
        path="/contact"
      />
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center mb-12">
          <h1 className="font-luxury text-5xl font-bold text-gray-900 mb-4">Entre em Contato</h1>
          <p className="text-xl text-gray-600">Adoraríamos ouvir de você. Estamos aqui para ajudar.</p>
        </div>

        <div className="grid md:grid-cols-2 gap-12 bg-white p-8 md:p-12 rounded-lg shadow-lg">
          {/* Contact Form */}
          <div className="space-y-6">
            <h2 className="text-2xl font-semibold text-gray-800">Envie uma Mensagem</h2>
            <form>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">Nome</label>
                  <input type="text" name="name" id="name" required className="input-field" />
                </div>
                <div>
                  <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                  <input type="email" name="email" id="email" required className="input-field" />
                </div>
              </div>
              <div>
                <label htmlFor="subject" className="block text-sm font-medium text-gray-700 mb-1 mt-6">Assunto</label>
                <input type="text" name="subject" id="subject" required className="input-field" />
              </div>
              <div>
                <label htmlFor="message" className="block text-sm font-medium text-gray-700 mb-1 mt-6">Mensagem</label>
                <textarea name="message" id="message" rows="5" required className="input-field"></textarea>
              </div>
              <div className="text-right">
                <button type="submit" className="btn-primary">
                  Enviar Mensagem
                </button>
              </div>
            </form>
          </div>

          {/* Contact Info */}
          <div className="space-y-8">
            <h2 className="text-2xl font-semibold text-gray-800">Informações de Contato</h2>
            <div className="space-y-6">
              {storeSettings.contact?.email && (
                <div className="flex items-start space-x-4">
                  <div className="bg-luxury-100 p-3 rounded-full">
                    <Mail className="w-6 h-6 text-luxury-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold">Email</h3>
                    <a href={`mailto:${storeSettings.contact.email}`} className="text-gray-600 hover:text-luxury-600">{storeSettings.contact.email}</a>
                  </div>
                </div>
              )}
              {storeSettings.contact?.phone && (
                <div className="flex items-start space-x-4">
                  <div className="bg-luxury-100 p-3 rounded-full">
                    <Phone className="w-6 h-6 text-luxury-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold">Telefone</h3>
                    <a href={`tel:${storeSettings.contact.phone.replace(/\D/g, '')}`} className="text-gray-600 hover:text-luxury-600">{storeSettings.contact.phone}</a>
                  </div>
                </div>
              )}
              {storeSettings.contact?.address && (
                <div className="flex items-start space-x-4">
                  <div className="bg-luxury-100 p-3 rounded-full">
                    <MapPin className="w-6 h-6 text-luxury-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold">Endereço</h3>
                    <p className="text-gray-600">{storeSettings.contact.address}</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
