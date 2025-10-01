import React, { useState, useEffect } from 'react'
import { useStore } from '../../contexts/StoreContext'
import { supabase, logAdminActivity } from '../../lib/supabase'
import { Save, Upload } from 'lucide-react'
import toast from 'react-hot-toast'

export default function AdminSettings() {
  const { storeSettings, updateStoreSettings, refetch } = useStore()
  const [settings, setSettings] = useState(storeSettings)
  const [loading, setLoading] = useState(false)
  const [isUploading, setIsUploading] = useState(false)

  useEffect(() => {
    // Ensure FAQ content is a string for the textarea
    const initialSettings = {
      ...storeSettings,
      faq_content: storeSettings.faq_content ? JSON.stringify(storeSettings.faq_content, null, 2) : '[]'
    };
    setSettings(initialSettings)
  }, [storeSettings])

  const handleChange = (e) => {
    const { name, value } = e.target
    setSettings(prev => ({ ...prev, [name]: value }))
  }

  const handleContactChange = (e) => {
    const { name, value } = e.target
    setSettings(prev => ({
      ...prev,
      contact: { ...prev.contact, [name]: value }
    }))
  }

  const handleSocialChange = (e) => {
    const { name, value } = e.target
    setSettings(prev => ({
      ...prev,
      social_media: { ...prev.social_media, [name]: value }
    }))
  }

  const handleImageUpload = async (e, field) => {
    const file = e.target.files[0]
    if (!file) return

    setIsUploading(true)
    const fileName = `settings/${field}-${Date.now()}`
    const { data, error } = await supabase.storage
      .from('store-assets')
      .upload(fileName, file, {
        cacheControl: '3600',
        upsert: true
      })

    if (error) {
      toast.error('Error uploading image.')
      setIsUploading(false)
      return
    }

    const { data: { publicUrl } } = supabase.storage
      .from('store-assets')
      .getPublicUrl(fileName)

    setSettings(prev => ({ ...prev, [field]: publicUrl }))
    setIsUploading(false)
    toast.success('Image uploaded!')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)

    // Prepare payload, parsing JSON for faq_content
    let payload = { ...settings };
    try {
      payload.faq_content = JSON.parse(settings.faq_content);
    } catch (jsonError) {
      toast.error('Formato do JSON do FAQ é inválido.');
      setLoading(false);
      return;
    }

    const { error } = await updateStoreSettings(payload)

    if (error) {
      console.error("Error saving settings:", error)
      toast.error('Erro ao salvar as configurações. Verifique as permissões do banco de dados.')
    } else {
      toast.success('Configurações salvas com sucesso!')
      logAdminActivity('settings_update', { storeName: settings.name })
      refetch()
    }

    setLoading(false)
  }

  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-900 mb-6">Configurações da Loja</h1>
      
      <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow-md p-8 space-y-12">
        
        {/* General Settings */}
        <section>
          <h2 className="text-xl font-semibold border-b pb-2 mb-4">Geral</h2>
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">Nome da Loja</label>
              <input type="text" name="name" id="name" value={settings.name || ''} onChange={handleChange} className="input-field" />
            </div>
            <div>
              <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-1">Descrição Curta</label>
              <input type="text" name="description" id="description" value={settings.description || ''} onChange={handleChange} className="input-field" />
            </div>
          </div>
        </section>

        {/* Image Settings */}
        <section>
          <h2 className="text-xl font-semibold border-b pb-2 mb-4">Imagens</h2>
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Logo</label>
              <div className="flex items-center space-x-4">
                <img src={settings.logo} alt="Logo" className="h-12 w-auto bg-gray-100 rounded" />
                <input type="file" id="logo-upload" className="hidden" onChange={(e) => handleImageUpload(e, 'logo')} />
                <label htmlFor="logo-upload" className="cursor-pointer flex items-center space-x-2 px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50">
                  <Upload className="w-4 h-4" />
                  <span>{isUploading ? 'Enviando...' : 'Alterar'}</span>
                </label>
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Banner Principal</label>
              <div className="flex items-center space-x-4">
                <img src={settings.banner} alt="Banner" className="h-12 w-auto bg-gray-100 rounded object-cover" />
                <input type="file" id="banner-upload" className="hidden" onChange={(e) => handleImageUpload(e, 'banner')} />
                <label htmlFor="banner-upload" className="cursor-pointer flex items-center space-x-2 px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50">
                  <Upload className="w-4 h-4" />
                  <span>{isUploading ? 'Enviando...' : 'Alterar'}</span>
                </label>
              </div>
            </div>
          </div>
        </section>

        {/* Contact Settings */}
        <section>
          <h2 className="text-xl font-semibold border-b pb-2 mb-4">Informações de Contato</h2>
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">Email de Contato</label>
              <input type="email" name="email" id="email" value={settings.contact?.email || ''} onChange={handleContactChange} className="input-field" />
            </div>
            <div>
              <label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-1">Telefone</label>
              <input type="tel" name="phone" id="phone" value={settings.contact?.phone || ''} onChange={handleContactChange} className="input-field" />
            </div>
            <div className="col-span-2">
              <label htmlFor="address" className="block text-sm font-medium text-gray-700 mb-1">Endereço</label>
              <input type="text" name="address" id="address" value={settings.contact?.address || ''} onChange={handleContactChange} className="input-field" />
            </div>
          </div>
        </section>

        {/* Social Media Settings */}
        <section>
          <h2 className="text-xl font-semibold border-b pb-2 mb-4">Redes Sociais</h2>
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <label htmlFor="facebook" className="block text-sm font-medium text-gray-700 mb-1">Facebook URL</label>
              <input type="url" name="facebook" id="facebook" value={settings.social_media?.facebook || ''} onChange={handleSocialChange} className="input-field" placeholder="https://facebook.com/yourpage" />
            </div>
            <div>
              <label htmlFor="instagram" className="block text-sm font-medium text-gray-700 mb-1">Instagram URL</label>
              <input type="url" name="instagram" id="instagram" value={settings.social_media?.instagram || ''} onChange={handleSocialChange} className="input-field" placeholder="https://instagram.com/yourprofile" />
            </div>
            <div>
              <label htmlFor="tiktok" className="block text-sm font-medium text-gray-700 mb-1">TikTok URL</label>
              <input type="url" name="tiktok" id="tiktok" value={settings.social_media?.tiktok || ''} onChange={handleSocialChange} className="input-field" placeholder="https://tiktok.com/@yourprofile" />
            </div>
            <div>
              <label htmlFor="twitter" className="block text-sm font-medium text-gray-700 mb-1">Twitter (X) URL</label>
              <input type="url" name="twitter" id="twitter" value={settings.social_media?.twitter || ''} onChange={handleSocialChange} className="input-field" placeholder="https://twitter.com/yourhandle" />
            </div>
            <div>
              <label htmlFor="whatsapp" className="block text-sm font-medium text-gray-700 mb-1">Número do WhatsApp</label>
              <input type="tel" name="whatsapp" id="whatsapp" value={settings.social_media?.whatsapp || ''} onChange={handleSocialChange} className="input-field" placeholder="5511999999999" />
              <p className="text-xs text-gray-500 mt-1">Formato internacional: 5511999999999</p>
            </div>
          </div>
        </section>

        {/* Content Pages */}
        <section>
          <h2 className="text-xl font-semibold border-b pb-2 mb-4">Conteúdo das Páginas</h2>
          <div className="space-y-6">
            <div>
              <label htmlFor="about_us_content" className="block text-sm font-medium text-gray-700 mb-1">Página "Sobre Nós"</label>
              <textarea name="about_us_content" id="about_us_content" rows="6" value={settings.about_us_content || ''} onChange={handleChange} className="input-field"></textarea>
            </div>
            <div>
              <label htmlFor="faq_content" className="block text-sm font-medium text-gray-700 mb-1">Página "FAQ" (em formato JSON)</label>
              <textarea name="faq_content" id="faq_content" rows="8" value={settings.faq_content || ''} onChange={handleChange} className="input-field font-mono text-sm"></textarea>
              <p className="text-xs text-gray-500 mt-1">{'Use o formato: `[{"q": "Pergunta?", "a": "Resposta."}]`'}</p>
            </div>
             <div>
              <label htmlFor="shipping_policy" className="block text-sm font-medium text-gray-700 mb-1">Política de Entrega</label>
              <textarea name="shipping_policy" id="shipping_policy" rows="6" value={settings.shipping_policy || ''} onChange={handleChange} className="input-field"></textarea>
            </div>
             <div>
              <label htmlFor="return_policy" className="block text-sm font-medium text-gray-700 mb-1">Política de Trocas e Devoluções</label>
              <textarea name="return_policy" id="return_policy" rows="6" value={settings.return_policy || ''} onChange={handleChange} className="input-field"></textarea>
            </div>
             <div>
              <label htmlFor="privacy_policy" className="block text-sm font-medium text-gray-700 mb-1">Política de Privacidade</label>
              <textarea name="privacy_policy" id="privacy_policy" rows="6" value={settings.privacy_policy || ''} onChange={handleChange} className="input-field"></textarea>
            </div>
          </div>
        </section>

        {/* Save Button */}
        <div className="flex justify-end border-t pt-6">
          <button
            type="submit"
            disabled={loading || isUploading}
            className="btn-primary flex items-center space-x-2 disabled:opacity-50"
          >
            <Save className="w-5 h-5" />
            <span>{loading ? 'Salvando...' : 'Salvar Alterações'}</span>
          </button>
        </div>
      </form>
    </div>
  )
}
