import React, { createContext, useContext, useState, useEffect } from 'react'
import { supabase, subscribeToChanges } from '../lib/supabase'

const StoreContext = createContext()

export function useStore() {
  const context = useContext(StoreContext)
  if (!context) {
    throw new Error('useStore must be used within a StoreProvider')
  }
  return context
}

export function StoreProvider({ children }) {
  const [storeSettings, setStoreSettings] = useState({
    name: 'Essence Boutique',
    logo: 'https://images.unsplash.com/photo-1541643600914-78b084683601?w=200&h=80&fit=crop',
    banner: 'https://images.unsplash.com/photo-1541643600914-78b084683601?w=1200&h=400&fit=crop',
    description: 'Perfumes de luxo com as melhores fragrâncias',
    contact: {
      phone: '(11) 9999-9999',
      email: 'contato@essenceboutique.com',
      address: 'Rua das Flores, 123 - São Paulo, SP'
    },
    social_media: {
      facebook: '#',
      instagram: '#',
      twitter: '#',
      whatsapp: ''
    },
    about_us_content: 'Carregando...',
    faq_content: [],
    shipping_policy: 'Carregando...',
    return_policy: 'Carregando...',
    privacy_policy: 'Carregando...',
  })
  
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchStoreData()
    const subscriptions = setupRealTimeSubscriptions()
    return () => {
      subscriptions.forEach(sub => sub.unsubscribe())
    }
  }, [])

  const fetchStoreData = async () => {
    try {
      // Fetch store settings
      const { data: settings } = await supabase
        .from('store_settings')
        .select('*')
        .single()
      
      if (settings) {
        setStoreSettings(settings)
      }

      // Fetch products
      const { data: productsData } = await supabase
        .from('products')
        .select(`
          *,
          categories (
            id,
            name
          )
        `)
        .eq('active', true)
        .order('created_at', { ascending: false })

      if (productsData) {
        setProducts(productsData)
      }

      // Fetch categories
      const { data: categoriesData } = await supabase
        .from('categories')
        .select('*')
        .eq('active', true)
        .order('name')

      if (categoriesData) {
        setCategories(categoriesData)
      }

    } catch (error) {
      console.error('Error fetching store data:', error)
    } finally {
      setLoading(false)
    }
  }

  const setupRealTimeSubscriptions = () => {
    // Subscribe to store settings changes
    const settingsSubscription = subscribeToChanges('store_settings', (payload) => {
      if (payload.eventType === 'UPDATE' || payload.eventType === 'INSERT') {
        setStoreSettings(payload.new)
      }
    })

    // Subscribe to products changes
    const productsSubscription = subscribeToChanges('products', (payload) => {
      if (payload.eventType === 'INSERT') {
        setProducts(prev => [payload.new, ...prev])
      } else if (payload.eventType === 'UPDATE') {
        setProducts(prev => prev.map(p => p.id === payload.new.id ? payload.new : p))
      } else if (payload.eventType === 'DELETE') {
        setProducts(prev => prev.filter(p => p.id !== payload.old.id))
      }
    })

    // Subscribe to categories changes
    const categoriesSubscription = subscribeToChanges('categories', (payload) => {
      if (payload.eventType === 'INSERT') {
        setCategories(prev => [...prev, payload.new])
      } else if (payload.eventType === 'UPDATE') {
        setCategories(prev => prev.map(c => c.id === payload.new.id ? payload.new : c))
      } else if (payload.eventType === 'DELETE') {
        setCategories(prev => prev.filter(c => c.id !== payload.old.id))
      }
    })

    return [settingsSubscription, productsSubscription, categoriesSubscription]
  }

  const updateStoreSettings = async (newSettings) => {
    try {
      const { error } = await supabase
        .from('store_settings')
        .update(newSettings)
        .eq('id', storeSettings.id)
      
      if (error) {
        throw error
      }

      setStoreSettings(prev => ({...prev, ...newSettings}))
      return { error: null }
    } catch (error) {
      return { error }
    }
  }

  const value = {
    storeSettings,
    products,
    categories,
    loading,
    updateStoreSettings,
    refetch: fetchStoreData
  }

  return (
    <StoreContext.Provider value={value}>
      {children}
    </StoreContext.Provider>
  )
}
