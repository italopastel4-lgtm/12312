import React from 'react'
import { useStore } from '../contexts/StoreContext'
import { MessageCircle as Whatsapp } from 'lucide-react'

export default function FloatingWhatsApp() {
  const { storeSettings } = useStore()

  const whatsappNumber = storeSettings.social_media?.whatsapp
  if (!whatsappNumber) {
    return null
  }

  const whatsappLink = `https://wa.me/${whatsappNumber.replace(/\D/g, '')}`

  return (
    <a
      href={whatsappLink}
      target="_blank"
      rel="noopener noreferrer"
      className="fixed bottom-6 right-6 bg-green-500 hover:bg-green-600 text-white rounded-full p-4 shadow-lg z-40 transition-transform transform hover:scale-110"
      aria-label="Fale conosco no WhatsApp"
    >
      <Whatsapp className="w-8 h-8" />
    </a>
  )
}
