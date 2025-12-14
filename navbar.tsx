// Profil dropdown menüsü ekleyelim
'use client'

import { createClient } from '@/lib/supabase/client'
import { Code2, Github, LogIn, User, Book, Shield, LogOut, Home, Settings, Award } from 'lucide-react'
import Link from 'next/link'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'

export default function Navbar() {
    const [user, setUser] = useState<any>(null)
    const [profile, setProfile] = useState<any>(null)
    const [showDropdown, setShowDropdown] = useState(false)
    const supabase = createClient()
    const router = useRouter()

    useEffect(() => {
        const getUser = async () => {
            const { data: { user } } = await supabase.auth.getUser()
            setUser(user)

            if (user) {
                const { data: profile } = await supabase
                    .from('profiles')
                    .select('*')
                    .eq('id', user.id)
                    .single()
                setProfile(profile)
            }
        }
        getUser()
    }, [])

    const handleSignOut = async () => {
        await supabase.auth.signOut()
        setUser(null)
        setProfile(null)
        router.push('/')
    }

    const getRoleIcon = (role: string) => {
        switch (role) {
            case 'admin': return <Shield className="w-4 h-4 text-red-600" />
            case 'senior': return <User className="w-4 h-4 text-green-600" />
            default: return <Book className="w-4 h-4 text-blue-600" />
        }
    }

    return (
        <nav className="sticky top-0 z-50 border-b bg-white/90 backdrop-blur-md">
            <div className="container mx-auto px-4 py-3">
                <div className="flex items-center justify-between">
                    {/* Logo */}
                    <Link href="/" className="flex items-center gap-2 text-xl font-bold hover:opacity-80">
                        <Code2 className="w-6 h-6 text-blue-600" />
                        <span>CodePath</span>
                        <span className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded-full">Beta</span>
                    </Link>

                    {/* Navigation Links */}
                    <div className="hidden md:flex items-center gap-6">
                        <Link href="/" className="text-gray-600 hover:text-gray-900 flex items-center gap-1">
                            <Home className="w-4 h-4" />
                            Ana Sayfa
                        </Link>
                        <Link href="/tests" className="text-gray-600 hover:text-gray-900">
                            Testler
                        </Link>
                        <Link href="/articles" className="text-gray-600 hover:text-gray-900">
                            Makaleler
                        </Link>
                        <Link href="/roadmaps" className="text-gray-600 hover:text-gray-900">
                            Yol Haritaları
                        </Link>
                        {profile?.role === 'senior' && (
                            <Link href="/create" className="text-green-600 hover:text-green-800 font-medium">
                                İçerik Oluştur
                            </Link>
                        )}
                    </div>

                    {/* Auth Buttons */}
                    <div className="flex items-center gap-3">
                        {user ? (
                            <div className="relative">
                                <button
                                    onClick={() => setShowDropdown(!showDropdown)}
                                    className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-gray-100"
                                >
                                    <div className="w-8 h-8 rounded-full bg-gradient-to-r from-blue-500 to-purple-500 flex items-center justify-center text-white font-bold">
                                        {profile?.username?.charAt(0)?.toUpperCase() || 'U'}
                                    </div>
                                    <div className="hidden md:block text-left">
                                        <div className="text-sm font-medium">{profile?.username || 'Kullanıcı'}</div>
                                        <div className="text-xs text-gray-500 flex items-center gap-1">
                                            {getRoleIcon(profile?.role || 'student')}
                                            <span className="capitalize">{profile?.role || 'student'}</span>
                                        </div>
                                    </div>
                                </button>

                                {/* Dropdown Menu */}
                                {showDropdown && (
                                    <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border py-2 z-50">
                                        <Link
                                            href="/profile"
                                            className="flex items-center gap-2 px-4 py-2 hover:bg-gray-50"
                                            onClick={() => setShowDropdown(false)}
                                        >
                                            <User className="w-4 h-4" />
                                            Profilim
                                        </Link>
                                        <Link
                                            href="/dashboard"
                                            className="flex items-center gap-2 px-4 py-2 hover:bg-gray-50"
                                            onClick={() => setShowDropdown(false)}
                                        >
                                            <Settings className="w-4 h-4" />
                                            Dashboard
                                        </Link>
                                        {profile?.role === 'admin' && (
                                            <Link
                                                href="/admin"
                                                className="flex items-center gap-2 px-4 py-2 hover:bg-gray-50 border-t"
                                                onClick={() => setShowDropdown(false)}
                                            >
                                                <Shield className="w-4 h-4 text-red-600" />
                                                Admin Panel
                                            </Link>
                                        )}
                                        <button
                                            onClick={() => {
                                                setShowDropdown(false)
                                                handleSignOut()
                                            }}
                                            className="flex items-center gap-2 w-full px-4 py-2 hover:bg-gray-50 text-red-600 border-t"
                                        >
                                            <LogOut className="w-4 h-4" />
                                            Çıkış Yap
                                        </button>
                                    </div>
                                )}
                            </div>
                        ) : (
                            <>
                                <Link
                                    href="/login"
                                    className="flex items-center gap-2 px-4 py-2 text-sm border rounded-lg hover:bg-gray-50"
                                >
                                    <LogIn className="w-4 h-4" />
                                    Giriş Yap
                                </Link>
                                <Link
                                    href="/signup"
                                    className="flex items-center gap-2 px-4 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                                >
                                    <Github className="w-4 h-4" />
                                    Kayıt Ol
                                </Link>
                            </>
                        )}
                    </div>
                </div>
            </div>
        </nav>
    )
}