import React from 'react'
import { useStore } from '../contexts/StoreContext'

// SVG Icon for TikTok
const TikTokIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="currentColor"
    className="w-8 h-8"
  >
    <path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.65 4.24 1.72v3.45c-1.94-.02-3.87-.02-5.8-.03-.01.96-.02 1.92-.02 2.88.02 1.66.24 3.32.69 4.93 1.04 3.73 4.43 6.37 8.24 6.46v3.45c-2.17-.02-4.33-.02-6.5-.03-.01-1.28-.58-2.57-1.6-3.54-1.05-.99-2.4-1.53-3.8-1.58-.01-2.65-.02-5.3-.02-7.95v-1.9c-1.22.02-2.43.02-3.65.02v-3.45c1.22-.02 2.44-.02 3.66-.02.01-1.53.01-3.06.02-4.59.01-.1.01-.19.02-.28z" />
  </svg>
)

export default function FloatingTikTok() {
  const { storeSettings } = useStore()

  const tiktokUrl = storeSettings.social_media?.tiktok
  if (!tiktokUrl) {
    return null
  }

  return (
    <a
      href={tiktokUrl}
      target="_blank"
      rel="noopener noreferrer"
      className="fixed bottom-24 right-6 bg-black hover:bg-gray-800 text-white rounded-full p-4 shadow-lg z-40 transition-transform transform hover:scale-110"
      aria-label="Siga-nos no TikTok"
    >
      <TikTokIcon />
    </a>
  )
}
