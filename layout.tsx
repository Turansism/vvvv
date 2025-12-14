import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'CodePath - From Junior to Senior Developer',
  description: 'Interactive learning platform with skill trees, roadmaps, and mentor matching.',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <body className={`${inter.className} bg-white text-gray-900`}>
        {children}

        {/* Footer */}
        <footer className="border-t py-8 mt-16">
          <div className="container mx-auto px-4 text-center text-gray-600">
            <p>© 2024 CodePath. Built with ❤️ for developers worldwide.</p>
            <p className="mt-2 text-sm">
              <a href="https://github.com" className="hover:underline">GitHub</a> •
              <a href="/privacy" className="hover:underline ml-4">Privacy</a> •
              <a href="/terms" className="hover:underline ml-4">Terms</a>
            </p>
          </div>
        </footer>
      </body>
    </html>
  )
}