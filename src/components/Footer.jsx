import React from 'react'
import { Link } from 'react-router-dom'
import { useStore } from '../contexts/StoreContext'
import { Facebook, Instagram, Mail, Phone, MapPin, MessageCircle } from 'lucide-react'

// Custom TikTok icon component
const TikTokIcon = (props) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" {...props}>
    <path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z" />
  </svg>
);

export default function Footer() {
  const { storeSettings } = useStore()

  const whatsappLink = storeSettings.social_media?.whatsapp 
    ? `https://wa.me/${storeSettings.social_media.whatsapp.replace(/\D/g, '')}` 
    : '#'
  const phoneLink = storeSettings.contact?.phone 
    ? `tel:${storeSettings.contact.phone.replace(/\D/g, '')}`
    : '#'
  const emailLink = storeSettings.contact?.email
    ? `mailto:${storeSettings.contact.email}`
    : '#'

  const socialLinks = [
    { href: whatsappLink, icon: MessageCircle, label: 'WhatsApp' },
    { href: storeSettings.social_media?.facebook || '#', icon: Facebook, label: 'Facebook' },
    { href: storeSettings.social_media?.instagram || '#', icon: Instagram, label: 'Instagram' },
    { href: storeSettings.social_media?.tiktok || '#', icon: TikTokIcon, label: 'TikTok' },
  ].filter(link => link.href && link.href !== '#')

  return (
    <footer className="bg-gray-900 text-gray-300">
      <div className="max-w-screen-xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-12">
          {/* Logo and Description */}
          <div className="md:col-span-2 lg:col-span-1">
            <div className="flex items-center space-x-3 mb-4">
              <span className="font-luxury text-xl font-semibold text-white">
                {storeSettings.name}
              </span>
            </div>
            <p className="text-gray-400 mb-6">
              {storeSettings.description}
            </p>
            <div className="flex space-x-4">
              {socialLinks.map(link => (
                <a key={link.label} href={link.href} target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-white">
                  <link.icon className="w-6 h-6" />
                </a>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="font-semibold text-lg text-white mb-4">Links Rápidos</h3>
            <ul className="space-y-3">
              <li><Link to="/" className="text-gray-400 hover:text-white transition-colors">Início</Link></li>
              <li><Link to="/shop" className="text-gray-400 hover:text-white transition-colors">Produtos</Link></li>
              <li><Link to="/about" className="text-gray-400 hover:text-white transition-colors">Sobre Nós</Link></li>
              <li><Link to="/contact" className="text-gray-400 hover:text-white transition-colors">Contato</Link></li>
            </ul>
          </div>

          {/* Customer Service */}
          <div>
            <h3 className="font-semibold text-lg text-white mb-4">Atendimento</h3>
            <ul className="space-y-3">
              <li><Link to="/faq" className="text-gray-400 hover:text-white transition-colors">FAQ</Link></li>
              <li><Link to="/shipping" className="text-gray-400 hover:text-white transition-colors">Entrega</Link></li>
              <li><Link to="/returns" className="text-gray-400 hover:text-white transition-colors">Trocas e Devoluções</Link></li>
              <li><Link to="/privacy" className="text-gray-400 hover:text-white transition-colors">Política de Privacidade</Link></li>
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h3 className="font-semibold text-lg text-white mb-4">Contato</h3>
            <div className="space-y-4">
              {storeSettings.contact?.phone && (
                <a href={phoneLink} className="flex items-center space-x-3 group">
                  <Phone className="w-4 h-4 text-luxury-400 group-hover:text-white transition-colors" />
                  <span className="text-gray-400 group-hover:text-white transition-colors">{storeSettings.contact.phone}</span>
                </a>
              )}
              {storeSettings.contact?.email && (
                <a href={emailLink} className="flex items-center space-x-3 group">
                  <Mail className="w-4 h-4 text-luxury-400 group-hover:text-white transition-colors" />
                  <span className="text-gray-400 group-hover:text-white transition-colors">{storeSettings.contact.email}</span>
                </a>
              )}
              {storeSettings.contact?.address && (
                <div className="flex items-start space-x-3">
                  <MapPin className="w-4 h-4 text-luxury-400 mt-1" />
                  <span className="text-gray-400">{storeSettings.contact.address}</span>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="border-t border-gray-800 mt-16 pt-8 text-center">
          <p className="text-gray-500">
            © {new Date().getFullYear()} {storeSettings.name}. Todos os direitos reservados.
          </p>
        </div>
      </div>
    </footer>
  )
}
