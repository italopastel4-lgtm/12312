import React from 'react'
import { Helmet } from 'react-helmet-async'
import { useStore } from '../contexts/StoreContext'

export default function Seo({ title, description, image, path }) {
  const { storeSettings } = useStore()

  const defaultTitle = storeSettings.name || 'Essence Boutique'
  const defaultDescription = storeSettings.description || 'Perfumes de luxo com as melhores fragrâncias.'
  const siteUrl = 'https://essenceboutique.com' // Replace with your actual domain
  const defaultImage = storeSettings.banner || 'https://images.unsplash.com/photo-1541643600914-78b084683601?w=1200&h=630&fit=crop'

  const seo = {
    title: title ? `${title} | ${defaultTitle}` : defaultTitle,
    description: description || defaultDescription,
    image: image || defaultImage,
    url: `${siteUrl}${path || ''}`,
  }

  return (
    <Helmet>
      <title>{seo.title}</title>
      <meta name="description" content={seo.description} />
      <link rel="canonical" href={seo.url} />

      {/* Open Graph */}
      <meta property="og:title" content={seo.title} />
      <meta property="og:description" content={seo.description} />
      <meta property="og:url" content={seo.url} />
      <meta property="og:image" content={seo.image} />
      <meta property="og:image:alt" content={seo.title} />
      <meta property="og:type" content="website" />

      {/* Twitter */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={seo.title} />
      <meta name="twitter:description" content={seo.description} />
      <meta name="twitter:image" content={seo.image} />
    </Helmet>
  )
}
