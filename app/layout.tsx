import type { Metadata } from 'next'
import { Geist, Geist_Mono } from 'next/font/google'

import './globals.css'
import { Toaster } from '@/components/ui/sonner'

const _geist = Geist({ subsets: ['latin'] })
const geistMono = Geist_Mono({ 
  subsets: ['latin'],
  variable: '--font-geist-mono',
})

export const metadata: Metadata = {
  title: 'Will You Be My Valentine?',
  description: 'An interactive Valentine\'s Day experience',
  generator: 'v0.app',
  icons: {
    icon: '/memes/catholdingflowers.jpg',
    apple: '/memes/catholdingflowers.jpg',
  },
  openGraph: {
    title: 'Will You Be My Valentine?',
    description: 'An interactive Valentine\'s Day experience',
    images: ['/memes/catholdingflowers.jpg'],
  },
  twitter: {
    card: 'summary_large_image',
    images: ['/memes/catholdingflowers.jpg'],
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link href="https://fonts.googleapis.com/css2?family=Reenie+Beanie&display=swap" rel="stylesheet" />
      </head>
      <body className={`${geistMono.variable} font-mono antialiased`} suppressHydrationWarning>
        {children}
        <Toaster />
      </body>
    </html>
  )
}
