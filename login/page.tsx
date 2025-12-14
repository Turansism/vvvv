'use client'

import { useState } from 'react'
import { Github, Mail, Eye, EyeOff, Crown, AlertCircle } from 'lucide-react'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'

export default function LoginPage() {
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')
    const [showPassword, setShowPassword] = useState(false)
    const [isAdminEmail, setIsAdminEmail] = useState(false)
    const router = useRouter()
    const supabase = createClient()

    // SENİN ADMIN BİLGİLERİN
    const ADMIN_EMAIL = 'adminturtur@codepath.com'
    const ADMIN_PASSWORD = 'Turamos77#'

    const handleEmailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const email = e.target.value
        setIsAdminEmail(email === ADMIN_EMAIL)
    }

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault()
        setLoading(true)
        setError('')

        const formData = new FormData(e.target as HTMLFormElement)
        const email = formData.get('email') as string
        const password = formData.get('password') as string

        try {
            console.log('Login attempt:', email)

            // 1. ÖNCE ADMIN KONTROLÜ
            const isAdmin = email === ADMIN_EMAIL && password === ADMIN_PASSWORD

            if (isAdmin) {
                console.log('Admin login detected')

                // ADMIN GİRİŞİ
                const { error: authError } = await supabase.auth.signInWithPassword({
                    email: ADMIN_EMAIL,
                    password: ADMIN_PASSWORD
                })

                if (authError) {
                    // Admin yoksa oluştur
                    const { error: signupError } = await supabase.auth.signUp({
                        email: ADMIN_EMAIL,
                        password: ADMIN_PASSWORD,
                        options: {
                            data: {
                                username: 'adminturtur',
                                role: 'admin'
                            }
                        }
                    })

                    if (signupError && !signupError.message.includes('already registered')) {
                        throw signupError
                    }

                    // Tekrar giriş yap
                    const { error: loginError } = await supabase.auth.signInWithPassword({
                        email: ADMIN_EMAIL,
                        password: ADMIN_PASSWORD
                    })

                    if (loginError) throw loginError
                }

                // Admin rolünü kaydet
                const { data: { user } } = await supabase.auth.getUser()
                if (user) {
                    await supabase.from('profiles').upsert({
                        id: user.id,
                        username: 'adminturtur',
                        email: ADMIN_EMAIL,
                        role: 'admin',
                        xp: 1000, // Admin'e başlangıç XP
                        created_at: new Date().toISOString()
                    })
                }

                console.log('Admin login successful, redirecting to admin dashboard')
                router.push('/admin/dashboard')
                return
            }

            // 2. NORMAL KULLANICI GİRİŞİ
            const { data, error: authError } = await supabase.auth.signInWithPassword({
                email: email.trim(),
                password: password.trim(),
            })

            console.log('Normal login response:', { data, authError })

            if (authError) {
                if (authError.message.includes('Invalid login credentials')) {
                    throw new Error('Email veya şifre hatalı!')
                }
                throw authError
            }

            // BAŞARILI - Dashboard'a yönlendir
            console.log('Normal login successful, redirecting to dashboard')
            router.push('/dashboard')

        } catch (error: any) {
            console.error('Login error:', error)

            let errorMessage = error.message || 'Giriş yapılamadı'

            if (errorMessage.includes('Invalid login credentials')) {
                errorMessage = 'Email veya şifre hatalı!'
            } else if (errorMessage.includes('Email not confirmed')) {
                errorMessage = 'Email onaylanmamış. Spam klasörünü kontrol edin.'
            }

            setError(errorMessage)
        } finally {
            setLoading(false)
        }
    }

    const handleGithubLogin = async () => {
        setLoading(true)
        setError('')

        try {
            const { error } = await supabase.auth.signInWithOAuth({
                provider: 'github',
                options: {
                    redirectTo: `${window.location.origin}/auth/callback`,
                },
            })

            if (error) throw error

        } catch (error: any) {
            console.error('GitHub login error:', error)
            setError(`GitHub giriş hatası: ${error.message}`)
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 to-blue-50">
            <div className="max-w-md w-full mx-4">
                <div className="bg-white rounded-2xl shadow-xl p-8">
                    {/* Logo */}
                    <div className="text-center mb-8">
                        <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl mb-4">
                            <span className="text-2xl font-bold text-white">CP</span>
                        </div>
                        <h1 className="text-3xl font-bold">Giriş Yap</h1>
                        <p className="text-gray-600 mt-2">
                            Hesabına giriş yap
                        </p>
                    </div>

                    {/* Admin Email Uyarısı */}
                    {isAdminEmail && (
                        <div className="mb-6 p-4 bg-gradient-to-r from-red-50 to-pink-50 border border-red-200 rounded-lg">
                            <div className="flex items-center gap-2 text-red-700 mb-2">
                                <Crown className="w-5 h-5" />
                                <span className="font-bold">👑 Admin Email Algılandı!</span>
                            </div>
                            <p className="text-sm text-red-600">
                                Bu email ile giriş yaparsanız <strong>ADMIN</strong> paneli açılacaktır.
                            </p>
                        </div>
                    )}

                    {/* Hata Mesajı */}
                    {error && (
                        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
                            <div className="flex items-center gap-2 text-red-700">
                                <AlertCircle className="w-5 h-5" />
                                <span className="font-medium">{error}</span>
                            </div>
                        </div>
                    )}

                    {/* Login Form */}
                    <form onSubmit={handleLogin} className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                <Mail className="w-4 h-4 inline mr-2" />
                                Email
                            </label>
                            <div className="relative">
                                <input
                                    type="email"
                                    name="email"
                                    className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 pr-10 ${isAdminEmail ? 'border-red-400 bg-red-50' : ''}`}
                                    placeholder="ornek@gmail.com"
                                    required
                                    onChange={handleEmailChange}
                                />
                                {isAdminEmail && (
                                    <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                                        <Crown className="w-5 h-5 text-red-600" />
                                    </div>
                                )}
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                🔒 Şifre
                            </label>
                            <div className="relative">
                                <input
                                    type={showPassword ? 'text' : 'password'}
                                    name="password"
                                    className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 pr-10 ${isAdminEmail ? 'border-red-400 bg-red-50' : ''}`}
                                    placeholder="••••••••"
                                    minLength={6}
                                    required
                                    defaultValue={isAdminEmail ? ADMIN_PASSWORD : ''}
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-10 top-1/2 transform -translate-y-1/2 text-gray-500"
                                >
                                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                                </button>
                            </div>

                            {/* Bilgi Notları */}
                            <div className="mt-2 space-y-1">
                                {isAdminEmail && (
                                    <p className="text-xs text-red-600 font-medium">
                                        👑 Admin email'i: {ADMIN_EMAIL}
                                    </p>
                                )}
                                <p className="text-xs text-gray-500">
                                    Test kullanıcısı: <strong>test@test.com</strong> / <strong>123456</strong>
                                </p>
                                {isAdminEmail && (
                                    <p className="text-xs text-gray-500">
                                        Admin şifresi: <strong>{ADMIN_PASSWORD}</strong>
                                    </p>
                                )}
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className={`w-full py-3 px-4 text-white rounded-lg hover:opacity-90 font-medium disabled:opacity-50 ${isAdminEmail ? 'bg-gradient-to-r from-red-600 to-pink-600' : 'bg-gradient-to-r from-blue-600 to-purple-600'}`}
                        >
                            {loading ? (
                                <span className="flex items-center justify-center gap-2">
                                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                    Giriş yapılıyor...
                                </span>
                            ) : isAdminEmail ? (
                                '👑 Admin Olarak Giriş Yap'
                            ) : (
                                'Giriş Yap'
                            )}
                        </button>
                    </form>

                    {/* Divider */}
                    <div className="relative my-6">
                        <div className="absolute inset-0 flex items-center">
                            <div className="w-full border-t border-gray-300"></div>
                        </div>
                        <div className="relative flex justify-center text-sm">
                            <span className="px-2 bg-white text-gray-500">Veya</span>
                        </div>
                    </div>

                    {/* GitHub Login */}
                    <button
                        onClick={handleGithubLogin}
                        disabled={loading}
                        className="w-full flex items-center justify-center gap-3 bg-gray-900 text-white py-3 px-4 rounded-lg hover:bg-gray-800 transition disabled:opacity-50 mb-4"
                    >
                        <Github className="w-5 h-5" />
                        GitHub ile Giriş Yap
                    </button>

                    {/* Signup Link */}
                    <p className="text-center text-gray-600">
                        Hesabın yok mu?{' '}
                        <Link href="/signup" className="text-blue-600 hover:underline font-medium">
                            Kayıt Ol
                        </Link>
                    </p>

                    {/* Admin İpucu */}
                    <div className="mt-6 p-4 bg-gray-50 rounded-lg border">
                        <p className="text-sm text-gray-600 text-center">
                            {isAdminEmail ? (
                                <>👑 <strong>Admin girişi</strong> - Platform yönetimi için</>
                            ) : (
                                <>💡 Admin? <strong>{ADMIN_EMAIL}</strong> kullan</>
                            )}
                        </p>
                    </div>
                </div>
            </div>
        </div>
    )
}