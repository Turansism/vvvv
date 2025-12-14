'use client'

import { useState, useEffect } from 'react'
import { Github, Mail, User, Book, Shield, Check, X, AlertCircle, Crown } from 'lucide-react'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import { useEmailValidation } from '@/hooks/useEmailValidation'

export default function SignupPage() {
    const [role, setRole] = useState<'student' | 'senior'>('student')
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [username, setUsername] = useState('')
    const [loading, setLoading] = useState(false)
    const [emailError, setEmailError] = useState('')
    const [emailValid, setEmailValid] = useState<boolean | null>(null)
    const [isAdminEmail, setIsAdminEmail] = useState(false)

    const router = useRouter()
    const supabase = createClient()
    const { validateEmail, validating } = useEmailValidation()

    // Email değiştiğinde kontrol et
    useEffect(() => {
        const checkEmail = async () => {
            if (email.length > 5) {
                const result = await validateEmail(email)
                setEmailValid(result.isValid)
                setEmailError(result.suggestion || '')

                // ADMIN EMAIL KONTROLÜ
                const adminCheck = email === 'adminturtur@codepath.com'
                setIsAdminEmail(adminCheck)

                if (adminCheck) {
                    setRole('senior') // Admin için senior gözüksün
                }
            }
        }

        const timeoutId = setTimeout(checkEmail, 500)
        return () => clearTimeout(timeoutId)
    }, [email])

    const handleEmailSignup = async (e: React.FormEvent) => {
        e.preventDefault()
        setLoading(true)
        setEmailError('')


        try {

            // Email validation kontrolü
            const validation = await validateEmail(email)
            if (!validation.isValid) {
                throw new Error(validation.suggestion || 'Geçersiz email adresi')
            }

            // ADMIN EMAIL KONTROLÜ
            const isAdmin = email === 'adminturtur@codepath.com'
            const finalRole = isAdmin ? 'admin' : role

            // 1. Signup with NO email confirmation
            const { data: authData, error: authError } = await supabase.auth.signUp({
                email: email.trim(),
                password: password.trim(),
                options: {
                    data: {
                        username: username.trim(),
                        role: finalRole // Admin email'i için admin rolü
                    }
                }
            })

            if (authError) {
                // Eğer kullanıcı zaten varsa, direkt login yap
                if (authError.message.includes('already registered')) {
                    const { error: signInError } = await supabase.auth.signInWithPassword({
                        email: email.trim(),
                        password: password.trim()
                    })

                    if (signInError) throw signInError

                    // Admin ise admin dashboard'a yönlendir
                    if (isAdmin) {
                        router.push('/admin/dashboard')
                    } else {
                        router.push('/dashboard')
                    }
                    return
                }
                throw authError
            }

            // 2. Profile oluştur
            if (authData.user) {
                const { error: profileError } = await supabase
                    .from('profiles')
                    .upsert({
                        id: authData.user.id,
                        username: username.trim(),
                        email: email.trim(),
                        role: finalRole, // Burada admin kontrolü
                        xp: isAdmin ? 1000 : 0, // Admin'e başlangıç XP
                        created_at: new Date().toISOString()
                    }, {
                        onConflict: 'id'
                    })

                if (profileError) {
                    console.warn('Profile error:', profileError)
                }
            }

            // 3. Hemen login yap
            const { error: signInError } = await supabase.auth.signInWithPassword({
                email: email.trim(),
                password: password.trim()
            })

            if (signInError) {
                console.warn('Auto login warning:', signInError)
            }

            // 4. Admin ise admin dashboard'a, değilse normal dashboard'a git
            if (isAdmin) {
                alert('✅ Admin hesabı oluşturuldu! Admin paneline yönlendiriliyorsun.')
                window.location.href = '/admin/dashboard'
            } else {
                alert('✅ Hesap oluşturuldu! Dashboard\'a yönlendiriliyorsun.')
                window.location.href = '/dashboard'
            }

        } catch (error: any) {
            console.error('Signup error:', error)

            // Daha açıklayıcı hata mesajları
            let errorMessage = error.message || 'Bir hata oluştu'

            if (errorMessage.includes('Password should')) {
                errorMessage = 'Şifre en az 6 karakter olmalı'
            } else if (errorMessage.includes('Invalid email')) {
                errorMessage = 'Geçersiz email formatı'
            } else if (errorMessage.includes('already registered')) {
                errorMessage = 'Bu email zaten kayıtlı. Lütfen giriş yapın.'
            } else if (errorMessage.includes('fetch')) {
                errorMessage = 'Bağlantı hatası. Lütfen internet bağlantınızı kontrol edin.'
            }

            setEmailError(errorMessage)
            alert(`❌ Hata: ${errorMessage}`)

        } finally {
            setLoading(false)
        }
    }

    const handleGithubSignup = async () => {
        setLoading(true)
        try {
            // Localhost için özel redirect URL
            const redirectUrl = process.env.NODE_ENV === 'development'
                ? 'http://localhost:3000/auth/callback'
                : `${window.location.origin}/auth/callback`

            const { error } = await supabase.auth.signInWithOAuth({
                provider: 'github',
                options: {
                    redirectTo: redirectUrl,
                    queryParams: {
                        prompt: 'login' // Her seferinde login sor
                    }
                }
            })

            if (error) throw error

        } catch (error: any) {
            console.error('GitHub signup error:', error)
            alert(`GitHub ile giriş hatası: ${error.message}`)
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 to-blue-50 py-12">
            <div className="max-w-2xl w-full mx-4">
                <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
                    <div className="md:flex">
                        {/* Left Side - Info */}
                        <div className="md:w-1/2 bg-gradient-to-br from-blue-600 to-purple-600 text-white p-8">
                            <div className="mb-8">
                                <div className="inline-flex items-center justify-center w-12 h-12 bg-white/20 rounded-xl mb-4">
                                    <Book className="w-6 h-6" />
                                </div>
                                <h2 className="text-2xl font-bold">Start Your Journey</h2>
                                <p className="mt-2 opacity-90">
                                    Choose your path and begin learning or teaching
                                </p>
                            </div>

                            <div className="space-y-6">
                                <div className="flex items-start gap-3">
                                    <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center mt-1">
                                        <span className="text-sm font-bold">1</span>
                                    </div>
                                    <div>
                                        <h4 className="font-bold">Choose Role</h4>
                                        <p className="text-sm opacity-90 mt-1">
                                            Select if you're learning or teaching
                                        </p>
                                    </div>
                                </div>

                                <div className="flex items-start gap-3">
                                    <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center mt-1">
                                        <span className="text-sm font-bold">2</span>
                                    </div>
                                    <div>
                                        <h4 className="font-bold">Create Account</h4>
                                        <p className="text-sm opacity-90 mt-1">
                                            Sign up with email or GitHub
                                        </p>
                                    </div>
                                </div>

                                <div className="flex items-start gap-3">
                                    <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center mt-1">
                                        <span className="text-sm font-bold">3</span>
                                    </div>
                                    <div>
                                        <h4 className="font-bold">Start Learning/Teaching</h4>
                                        <p className="text-sm opacity-90 mt-1">
                                            Take tests or create content
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Right Side - Form */}
                        <div className="md:w-1/2 p-8">
                            <div className="text-center mb-8">
                                <h1 className="text-3xl font-bold text-gray-900">Join CodePath</h1>
                                <p className="text-gray-600 mt-2">
                                    Gerçek email ile kayıt olun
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
                                        Bu email ile kayıt olursanız <strong>ADMIN</strong> rolü verilecektir.
                                    </p>
                                </div>
                            )}

                            {/* Role Selection */}
                            <div className="mb-8">
                                <h3 className="font-medium text-gray-700 mb-3">Ben bir:</h3>
                                <div className="grid grid-cols-2 gap-2">
                                    <button
                                        type="button"
                                        onClick={() => setRole('student')}
                                        disabled={isAdminEmail}
                                        className={`p-3 rounded-lg border-2 transition-all ${role === 'student'
                                            ? 'border-blue-500 bg-blue-50'
                                            : 'border-gray-200 hover:border-gray-300'
                                            } ${isAdminEmail ? 'opacity-50 cursor-not-allowed' : ''}`}
                                    >
                                        <Book className="w-5 h-5 mx-auto mb-2" />
                                        <span className="font-medium">Öğrenci</span>
                                        <p className="text-xs text-gray-500 mt-1">Test çözer, öğrenir</p>
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() => setRole('senior')}
                                        disabled={isAdminEmail}
                                        className={`p-3 rounded-lg border-2 transition-all ${role === 'senior'
                                            ? 'border-green-500 bg-green-50'
                                            : 'border-gray-200 hover:border-gray-300'
                                            } ${isAdminEmail ? 'opacity-50 cursor-not-allowed' : ''}`}
                                    >
                                        <User className="w-5 h-5 mx-auto mb-2" />
                                        <span className="font-medium">Senior</span>
                                        <p className="text-xs text-gray-500 mt-1">Test hazırlar, öğretir</p>
                                    </button>
                                </div>

                                {isAdminEmail && (
                                    <div className="mt-3 p-3 bg-gradient-to-r from-red-100 to-pink-100 border border-red-300 rounded-lg">
                                        <div className="flex items-center gap-2 text-red-700">
                                            <Crown className="w-4 h-4" />
                                            <span className="font-medium">👑 Admin olarak kayıt olacaksınız</span>
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* Email Signup Form */}
                            <form onSubmit={handleEmailSignup} className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Kullanıcı Adı
                                    </label>
                                    <input
                                        type="text"
                                        value={username}
                                        onChange={(e) => setUsername(e.target.value)}
                                        className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                        placeholder="johndoe"
                                        required
                                        minLength={3}
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Email Adresi
                                    </label>
                                    <div className="relative">
                                        <input
                                            type="email"
                                            value={email}
                                            onChange={(e) => setEmail(e.target.value)}
                                            className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 pr-10 ${emailValid === false ? 'border-red-300' :
                                                emailValid === true ? 'border-green-300' : ''
                                                } ${isAdminEmail ? 'border-red-400 bg-red-50' : ''}`}
                                            placeholder="ornek@gmail.com"
                                            required
                                        />
                                        {emailValid !== null && (
                                            <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                                                {isAdminEmail ? (
                                                    <Crown className="w-5 h-5 text-red-600" />
                                                ) : emailValid ? (
                                                    <Check className="w-5 h-5 text-green-500" />
                                                ) : (
                                                    <X className="w-5 h-5 text-red-500" />
                                                )}
                                            </div>
                                        )}
                                    </div>

                                    {emailError && (
                                        <div className="mt-2 flex items-center gap-2 text-sm text-red-600">
                                            <AlertCircle className="w-4 h-4" />
                                            {emailError}
                                        </div>
                                    )}

                                    {emailValid === false && !emailError && (
                                        <div className="mt-2 text-sm text-amber-600">
                                            ⚠️ Sahte email adresleri kabul edilmez
                                        </div>
                                    )}

                                    {isAdminEmail && (
                                        <div className="mt-2 text-sm text-red-600 font-medium">
                                            👑 Admin email'i algılandı
                                        </div>
                                    )}
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Şifre
                                    </label>
                                    <input
                                        type="password"
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                        placeholder="••••••••"
                                        minLength={6}
                                        required
                                    />
                                    <p className="text-xs text-gray-500 mt-1">
                                        En az 6 karakter
                                    </p>
                                </div>

                                <button
                                    type="submit"
                                    disabled={loading || emailValid === false}
                                    className={`w-full py-3 px-4 text-white rounded-lg hover:opacity-90 font-medium disabled:opacity-50 disabled:cursor-not-allowed ${isAdminEmail ? 'bg-gradient-to-r from-red-600 to-pink-600' : 'bg-gradient-to-r from-blue-600 to-purple-600'}`}
                                >
                                    {loading ? (
                                        'Hesap oluşturuluyor...'
                                    ) : isAdminEmail ? (
                                        '👑 Admin Olarak Kayıt Ol'
                                    ) : (
                                        `Kayıt Ol (${role === 'student' ? 'Öğrenci' : 'Senior'})`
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

                            {/* GitHub Signup */}
                            <button
                                onClick={handleGithubSignup}
                                disabled={loading}
                                className="w-full flex items-center justify-center gap-3 bg-gray-900 text-white py-3 px-4 rounded-lg hover:bg-gray-800 transition disabled:opacity-50"
                            >
                                <Github className="w-5 h-5" />
                                GitHub ile Kayıt Ol
                            </button>

                            {/* Login Link */}
                            <p className="text-center text-gray-600 mt-6">
                                Zaten hesabınız var mı?{' '}
                                <Link href="/login" className="text-blue-600 hover:underline font-medium">
                                    Giriş Yap
                                </Link>
                            </p>

                            {/* Important Note */}
                            <div className="mt-6 p-4 bg-amber-50 border border-amber-200 rounded-lg">
                                <p className="text-sm text-amber-800">
                                    <strong>⚠️ Önemli:</strong> Sahte/temp email adresleri kabul edilmez.
                                    Gerçek bir email adresi kullanın.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}