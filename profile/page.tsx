'use client'

import { createClient } from '@/lib/supabase/client'
import { User, Calendar, Award, Star, Target, Book, Code, Database, Cpu, Globe, Mail, Link as LinkIcon, Edit, Home, Trophy, BarChart, Clock, CheckCircle, Users, FileText, TrendingUp } from 'lucide-react'
import Link from 'next/link'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'

export default function ProfilePage() {
    const [user, setUser] = useState<any>(null)
    const [profile, setProfile] = useState<any>(null)
    const [realStats, setRealStats] = useState({
        totalXP: 0,
        level: 1,
        testsTaken: 0,
        testsCreated: 0,
        articlesWritten: 0,
        averageScore: 0,
        totalTimeSpent: 0, // dakika
        joinedDate: ''
    })

    const [testHistory, setTestHistory] = useState<any[]>([])
    const [skills, setSkills] = useState<any[]>([])
    const [loading, setLoading] = useState(true)

    const supabase = createClient()
    const router = useRouter()

    useEffect(() => {
        loadRealProfileData()
    }, [])

    const loadRealProfileData = async () => {
        setLoading(true)
        const { data: { user } } = await supabase.auth.getUser()
        setUser(user)

        if (!user) {
            router.push('/login')
            return
        }

        try {
            // 1. Profil bilgilerini getir
            const { data: profile } = await supabase
                .from('profiles')
                .select('*')
                .eq('id', user.id)
                .single()
            setProfile(profile)

            // 2. Test geçmişini getir
            const { data: testResults } = await supabase
                .from('test_results')
                .select('*, tests(title, category, difficulty)')
                .eq('user_id', user.id)
                .order('completed_at', { ascending: false })

            setTestHistory(testResults || [])

            // 3. Gerçek istatistikleri hesapla
            const totalTests = testResults?.length || 0
            const totalXP = profile?.xp || 0
            const totalScore = testResults?.reduce((sum, test) => sum + (test.score || 0), 0) || 0
            const avgScore = totalTests > 0 ? totalScore / totalTests : 0

            // 4. Kullanıcının oluşturduğu testleri say (sadece senior/admin için)
            let testsCreated = 0
            if (profile?.role === 'senior' || profile?.role === 'admin') {
                const { data: createdTests } = await supabase
                    .from('tests')
                    .select('id')
                    .eq('author_id', user.id)
                testsCreated = createdTests?.length || 0
            }

            setRealStats({
                totalXP: totalXP,
                level: Math.floor(totalXP / 500) + 1,
                testsTaken: totalTests,
                testsCreated: testsCreated,
                articlesWritten: 0, // Makale sistemi henüz yok
                averageScore: Math.round(avgScore),
                totalTimeSpent: totalTests * 5, // Her test 5 dakika varsay
                joinedDate: new Date(profile?.created_at || Date.now()).toLocaleDateString('tr-TR')
            })

            // 5. Skill'leri test sonuçlarından hesapla
            calculateRealSkills(testResults || [])

        } catch (error) {
            console.error('Profil verileri yüklenemedi:', error)
        } finally {
            setLoading(false)
        }
    }

    const refreshProfile = async () => {
        setLoading(true)
        await loadRealProfileData()
    }

    const calculateRealSkills = (testResults: any[]) => {
        const skillMap: Record<string, { totalScore: number, count: number, lastScore: number }> = {}

        testResults.forEach(test => {
            const category = test.tests?.category || 'general'
            if (!skillMap[category]) {
                skillMap[category] = { totalScore: 0, count: 0, lastScore: 0 }
            }
            skillMap[category].totalScore += test.score || 0
            skillMap[category].count += 1
            skillMap[category].lastScore = test.score || 0
        })

        const calculatedSkills = Object.entries(skillMap).map(([category, data]) => {
            const avgScore = Math.round(data.totalScore / data.count)
            let level = 1
            if (avgScore >= 80) level = 3
            else if (avgScore >= 60) level = 2

            return {
                name: getCategoryName(category),
                level,
                score: avgScore,
                lastScore: data.lastScore,
                category,
                icon: getCategoryIcon(category),
                testsCount: data.count
            }
        })

        // Test yoksa boş göster
        if (calculatedSkills.length === 0) {
            setSkills([])
        } else {
            setSkills(calculatedSkills)
        }
    }

    const getCategoryName = (category: string) => {
        const names: Record<string, string> = {
            'html': 'HTML/CSS',
            'javascript': 'JavaScript',
            'react': 'React',
            'node': 'Node.js',
            'database': 'Veritabanları',
            'general': 'Genel Bilgi'
        }
        return names[category] || category.charAt(0).toUpperCase() + category.slice(1)
    }

    const getCategoryIcon = (category: string) => {
        switch (category) {
            case 'html': return <Globe className="w-4 h-4" />
            case 'javascript': return <Code className="w-4 h-4" />
            case 'react': return <Cpu className="w-4 h-4" />
            case 'node': return <Database className="w-4 h-4" />
            default: return <Book className="w-4 h-4" />
        }
    }

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="text-center">
                    <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                    <p>Profil yükleniyor...</p>
                </div>
            </div>
        )
    }

    if (!user) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="text-center">
                    <p>Lütfen giriş yapın</p>
                    <Link href="/login" className="text-blue-600 hover:underline">
                        Giriş Sayfasına Git
                    </Link>
                </div>
            </div>
        )
    }

    const xpToNextLevel = 500 - (realStats.totalXP % 500)
    const levelProgress = ((realStats.totalXP % 500) / 500) * 100

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Profile Header */}
            <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white">
                <div className="container mx-auto px-4 py-8">
                    <div className="flex items-center justify-between mb-6">
                        <Link
                            href="/"
                            className="flex items-center gap-2 text-white hover:text-gray-200"
                        >
                            <Home className="w-5 h-5" />
                            Ana Sayfa
                        </Link>
                        <div className="flex items-center gap-4">
                            <Link
                                href="/tests"
                                className="bg-white/20 hover:bg-white/30 px-4 py-2 rounded-lg transition"
                            >
                                Test Çöz
                            </Link>
                            {profile?.role === 'admin' && (
                                <Link
                                    href="/admin/dashboard"
                                    className="bg-red-500 hover:bg-red-600 px-4 py-2 rounded-lg transition"
                                >
                                    👑 Admin Panel
                                </Link>
                            )}
                        </div>
                    </div>

                    <div className="flex flex-col md:flex-row items-center md:items-end gap-6">
                        {/* Avatar */}
                        <div className="relative">
                            <div className={`w-32 h-32 rounded-full flex items-center justify-center text-4xl font-bold border-4 border-white shadow-lg ${profile?.role === 'admin' ? 'bg-gradient-to-r from-red-500 to-pink-500' : profile?.role === 'senior' ? 'bg-gradient-to-r from-green-500 to-emerald-500' : 'bg-gradient-to-r from-blue-400 to-purple-400'}`}>
                                {profile?.username?.charAt(0)?.toUpperCase() || 'U'}
                            </div>
                            <div className={`absolute -bottom-2 -right-2 px-3 py-1 rounded-full text-sm font-bold shadow-lg flex items-center gap-1 ${profile?.role === 'admin' ? 'bg-red-600' : profile?.role === 'senior' ? 'bg-green-600' : 'bg-gradient-to-r from-yellow-400 to-orange-500'}`}>
                                <Trophy className="w-3 h-3" />
                                Level {realStats.level}
                            </div>
                        </div>

                        {/* Profile Info */}
                        <div className="flex-1 text-center md:text-left">
                            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-4">
                                <div>
                                    <h1 className="text-3xl font-bold mb-2">{profile?.username || 'Kullanıcı'}</h1>
                                </div>

                                {/* Yenile ve Düzenle Butonları */}
                                <div className="flex gap-2 justify-center md:justify-start">
                                    <button
                                        onClick={refreshProfile}
                                        className="bg-blue-100 text-blue-600 px-4 py-2 rounded-lg font-medium hover:bg-blue-200 flex items-center gap-2"
                                    >
                                        🔄 Yenile
                                    </button>
                                    <button className="bg-white text-blue-600 px-6 py-2 rounded-lg font-medium hover:bg-gray-100 flex items-center gap-2 shadow-lg">
                                        <Edit className="w-4 h-4" />
                                        Profili Düzenle
                                    </button>
                                </div>
                            </div>

                            <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 mb-4">
                                <div className={`flex items-center gap-2 px-3 py-1 rounded-full ${profile?.role === 'admin' ? 'bg-red-500' : profile?.role === 'senior' ? 'bg-green-500' : 'bg-white/20'}`}>
                                    <User className="w-4 h-4" />
                                    <span className="capitalize">{profile?.role || 'student'}</span>
                                </div>
                                <div className="flex items-center gap-2 bg-white/20 px-3 py-1 rounded-full">
                                    <Calendar className="w-4 h-4" />
                                    <span>Katılım: {realStats.joinedDate}</span>
                                </div>
                                <div className="flex items-center gap-2 bg-white/20 px-3 py-1 rounded-full">
                                    <Award className="w-4 h-4" />
                                    <span>{realStats.totalXP} XP</span>
                                </div>
                                {realStats.testsTaken > 0 && (
                                    <div className="flex items-center gap-2 bg-white/20 px-3 py-1 rounded-full">
                                        <CheckCircle className="w-4 h-4" />
                                        <span>{realStats.testsTaken} test</span>
                                    </div>
                                )}
                            </div>

                            <p className="text-blue-100 max-w-2xl">
                                {profile?.bio || (profile?.role === 'admin' ? '👑 Platform Yöneticisi' : 'Henüz biyografi eklenmemiş.')}
                            </p>
                        </div>

                        {/* Admin Badge */}
                        {profile?.role === 'admin' && (
                            <div className="bg-gradient-to-r from-red-600 to-pink-600 text-white px-6 py-3 rounded-lg shadow-lg">
                                <div className="flex items-center gap-2">
                                    <Trophy className="w-5 h-5" />
                                    <div>
                                        <div className="font-bold">👑 ADMIN</div>
                                        <div className="text-sm opacity-90">Yetkili Yönetici</div>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Main Content */}
            <div className="container mx-auto px-4 py-8 -mt-8">
                <div className="grid md:grid-cols-3 gap-8">
                    {/* Left Column - Real Stats */}
                    <div className="md:col-span-2 space-y-6">
                        {/* XP & Level Progress - REAL DATA */}
                        <div className="bg-white rounded-xl border shadow-sm p-6">
                            <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                                <TrendingUp className="w-5 h-5 text-blue-600" />
                                Gerçek İlerleme Durumu
                            </h2>

                            <div className="space-y-6">
                                {/* XP Bar */}
                                <div>
                                    <div className="flex justify-between mb-2">
                                        <span className="font-medium">Toplam XP</span>
                                        <span className="font-bold">{realStats.totalXP} XP</span>
                                    </div>
                                    <div className="h-4 bg-gray-200 rounded-full overflow-hidden">
                                        <div
                                            className="h-full bg-gradient-to-r from-yellow-400 to-orange-500 rounded-full transition-all duration-500"
                                            style={{ width: `${levelProgress}%` }}
                                        />
                                    </div>
                                    <div className="flex justify-between text-sm text-gray-500 mt-1">
                                        <span>Level {realStats.level}</span>
                                        <span>Sonraki Level: {xpToNextLevel} XP kaldı</span>
                                    </div>
                                </div>

                                {/* Real Stats Grid */}
                                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                    <div className="text-center p-4 bg-blue-50 rounded-lg border">
                                        <div className="text-2xl font-bold text-blue-600">{realStats.testsTaken}</div>
                                        <div className="text-sm text-gray-600">Test Çözüldü</div>
                                    </div>
                                    <div className="text-center p-4 bg-green-50 rounded-lg border">
                                        <div className="text-2xl font-bold text-green-600">{realStats.averageScore}%</div>
                                        <div className="text-sm text-gray-600">Ortalama Puan</div>
                                    </div>
                                    <div className="text-center p-4 bg-purple-50 rounded-lg border">
                                        <div className="text-2xl font-bold text-purple-600">{realStats.testsCreated}</div>
                                        <div className="text-sm text-gray-600">Test Oluşturuldu</div>
                                    </div>
                                    <div className="text-center p-4 bg-amber-50 rounded-lg border">
                                        <div className="text-2xl font-bold text-amber-600">{realStats.totalTimeSpent}</div>
                                        <div className="text-sm text-gray-600">Dakika</div>
                                    </div>
                                </div>

                                {/* Message based on stats */}
                                {realStats.testsTaken === 0 ? (
                                    <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                                        <p className="text-blue-700">
                                            📚 Henüz test çözmedin. İlk testini çözerek XP kazanmaya başla!
                                        </p>
                                        <Link
                                            href="/tests"
                                            className="inline-block mt-2 text-blue-600 hover:underline font-medium"
                                        >
                                            Testlere Git →
                                        </Link>
                                    </div>
                                ) : realStats.averageScore >= 80 ? (
                                    <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                                        <p className="text-green-700">
                                            🎉 Harika! Ortalaman çok yüksek. Çok iyi gidiyorsun!
                                        </p>
                                    </div>
                                ) : realStats.averageScore >= 60 ? (
                                    <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                                        <p className="text-yellow-700">
                                            👍 İyi gidiyorsun! Biraz daha çalışarak ortalamanı yükseltebilirsin.
                                        </p>
                                    </div>
                                ) : (
                                    <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
                                        <p className="text-red-700">
                                            💪 Daha çok pratik yapmalısın. Testleri tekrar çözerek gelişebilirsin.
                                        </p>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Real Skills - Only show if user has taken tests */}
                        {skills.length > 0 ? (
                            <div className="bg-white rounded-xl border shadow-sm p-6">
                                <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                                    <Target className="w-5 h-5 text-green-600" />
                                    Gerçek Yeteneklerin
                                </h2>

                                <div className="space-y-4">
                                    {skills.map((skill, index) => (
                                        <div key={index}>
                                            <div className="flex justify-between mb-1">
                                                <div className="flex items-center gap-2">
                                                    {skill.icon}
                                                    <span className="font-medium">{skill.name}</span>
                                                    <div className="flex gap-1">
                                                        {[1, 2, 3].map(lvl => (
                                                            <div
                                                                key={lvl}
                                                                className={`w-2 h-2 rounded-full ${lvl <= skill.level ? 'bg-blue-500' : 'bg-gray-300'}`}
                                                            />
                                                        ))}
                                                    </div>
                                                    <span className="text-xs text-gray-500">({skill.testsCount} test)</span>
                                                </div>
                                                <div className="text-right">
                                                    <div className="font-bold">{skill.score}%</div>
                                                    <div className="text-xs text-gray-500">son: {skill.lastScore}%</div>
                                                </div>
                                            </div>
                                            <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                                                <div
                                                    className="h-full bg-gradient-to-r from-green-400 to-blue-500 rounded-full transition-all duration-500"
                                                    style={{ width: `${skill.score}%` }}
                                                />
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ) : realStats.testsTaken > 0 ? (
                            <div className="bg-white rounded-xl border shadow-sm p-6">
                                <h2 className="text-xl font-bold mb-4">Yetenek Analizi</h2>
                                <p className="text-gray-600">
                                    Henüz yeterli test verisi yok. Daha fazla test çözerek yeteneklerin analiz edilebilir.
                                </p>
                            </div>
                        ) : null}

                        {/* Real Test History */}
                        {testHistory.length > 0 && (
                            <div className="bg-white rounded-xl border shadow-sm p-6">
                                <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                                    <Clock className="w-5 h-5 text-purple-600" />
                                    Son Test Geçmişi
                                </h2>

                                <div className="space-y-3">
                                    {testHistory.slice(0, 5).map((test, index) => (
                                        <div key={index} className="flex items-center justify-between p-3 border rounded-lg hover:bg-gray-50">
                                            <div className="flex items-center gap-3">
                                                <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${test.score >= 70 ? 'bg-green-100 text-green-600' : test.score >= 50 ? 'bg-yellow-100 text-yellow-600' : 'bg-red-100 text-red-600'}`}>
                                                    {test.score >= 70 ? 'A' : test.score >= 50 ? 'B' : 'C'}
                                                </div>
                                                <div>
                                                    <div className="font-medium">{test.tests?.title || 'Test'}</div>
                                                    <div className="text-sm text-gray-500">
                                                        {new Date(test.completed_at).toLocaleDateString('tr-TR')} •
                                                        <span className={`ml-2 ${test.tests?.difficulty === 'beginner' ? 'text-green-600' : test.tests?.difficulty === 'intermediate' ? 'text-yellow-600' : 'text-red-600'}`}>
                                                            {test.tests?.difficulty === 'beginner' ? 'Başlangıç' : test.tests?.difficulty === 'intermediate' ? 'Orta' : 'İleri'}
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="text-right">
                                                <div className={`font-bold text-lg ${test.score >= 70 ? 'text-green-600' : test.score >= 50 ? 'text-yellow-600' : 'text-red-600'}`}>
                                                    {test.score}%
                                                </div>
                                                <div className="text-sm text-gray-500">+{test.xp_earned || 0} XP</div>
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                {testHistory.length > 5 && (
                                    <div className="text-center mt-4">
                                        <div className="text-gray-500 text-sm">
                                            Toplam {testHistory.length} test çözüldü
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>

                    {/* Right Column - Quick Info */}
                    <div className="space-y-6">
                        {/* Role Card - Real Role */}
                        <div className={`rounded-xl border p-6 shadow-sm ${profile?.role === 'admin' ? 'bg-gradient-to-br from-red-50 to-pink-50 border-red-200' : profile?.role === 'senior' ? 'bg-gradient-to-br from-green-50 to-emerald-50 border-green-200' : 'bg-gradient-to-br from-blue-50 to-cyan-50 border-blue-200'}`}>
                            <h3 className="font-bold text-lg mb-3 flex items-center gap-2">
                                {profile?.role === 'admin' ? <Trophy className="w-5 h-5 text-red-600" /> :
                                    profile?.role === 'senior' ? <Users className="w-5 h-5 text-green-600" /> :
                                        <User className="w-5 h-5 text-blue-600" />}
                                Rolünüz
                            </h3>
                            <div className="flex items-center gap-3">
                                <div className={`p-3 rounded-lg ${profile?.role === 'admin' ? 'bg-red-100 text-red-600' : profile?.role === 'senior' ? 'bg-green-100 text-green-600' : 'bg-blue-100 text-blue-600'}`}>
                                    {profile?.role === 'admin' ? <Trophy className="w-6 h-6" /> :
                                        profile?.role === 'senior' ? <Users className="w-6 h-6" /> :
                                            <User className="w-6 h-6" />}
                                </div>
                                <div>
                                    <div className="font-bold text-lg capitalize">{profile?.role || 'student'}</div>
                                    <div className="text-sm text-gray-600">
                                        {profile?.role === 'admin' && 'Platform yöneticisi - Tüm yetkiler'}
                                        {profile?.role === 'senior' && 'İçerik üretici & mentor'}
                                        {profile?.role === 'student' && 'Öğrenci & geliştirici'}
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Admin Actions - Only for admin */}
                        {profile?.role === 'admin' && (
                            <div className="bg-gradient-to-br from-red-50 to-pink-50 rounded-xl border border-red-200 p-6">
                                <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
                                    <Trophy className="w-5 h-5 text-red-600" />
                                    👑 Admin Araçları
                                </h3>
                                <div className="space-y-3">
                                    <Link
                                        href="/admin/dashboard"
                                        className="flex items-center gap-3 p-3 rounded-lg hover:bg-red-100 border border-red-200 transition"
                                    >
                                        <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center">
                                            <BarChart className="w-5 h-5 text-red-600" />
                                        </div>
                                        <div>
                                            <div className="font-medium">Admin Dashboard</div>
                                            <div className="text-sm text-gray-500">Platform istatistikleri</div>
                                        </div>
                                    </Link>

                                    <Link
                                        href="/admin/users"
                                        className="flex items-center gap-3 p-3 rounded-lg hover:bg-red-100 border border-red-200 transition"
                                    >
                                        <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center">
                                            <Users className="w-5 h-5 text-red-600" />
                                        </div>
                                        <div>
                                            <div className="font-medium">Kullanıcı Yönetimi</div>
                                            <div className="text-sm text-gray-500">Tüm kullanıcıları gör</div>
                                        </div>
                                    </Link>

                                    <Link
                                        href="/admin/content"
                                        className="flex items-center gap-3 p-3 rounded-lg hover:bg-red-100 border border-red-200 transition"
                                    >
                                        <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center">
                                            <FileText className="w-5 h-5 text-red-600" />
                                        </div>
                                        <div>
                                            <div className="font-medium">İçerik Onayı</div>
                                            <div className="text-sm text-gray-500">Test ve makaleler</div>
                                        </div>
                                    </Link>
                                </div>
                            </div>
                        )}

                        {/* Quick Actions */}
                        <div className="bg-white rounded-xl border shadow-sm p-6">
                            <h3 className="font-bold text-lg mb-4">Hızlı Erişim</h3>
                            <div className="space-y-3">
                                <Link
                                    href="/tests"
                                    className="flex items-center gap-3 p-3 rounded-lg hover:bg-blue-50 border border-blue-100 transition"
                                >
                                    <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                                        <Book className="w-5 h-5 text-blue-600" />
                                    </div>
                                    <div>
                                        <div className="font-medium">Test Çöz</div>
                                        <div className="text-sm text-gray-500">XP kazan, ilerle</div>
                                    </div>
                                </Link>

                                <Link
                                    href="/"
                                    className="flex items-center gap-3 p-3 rounded-lg hover:bg-green-50 border border-green-100 transition"
                                >
                                    <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                                        <Home className="w-5 h-5 text-green-600" />
                                    </div>
                                    <div>
                                        <div className="font-medium">Ana Sayfa</div>
                                        <div className="text-sm text-gray-500">Geri dön</div>
                                    </div>
                                </Link>

                                {realStats.testsTaken === 0 && (
                                    <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                                        <p className="text-sm text-yellow-700">
                                            ⚡ Henüz test çözmedin. İlk testini çöz ve XP kazanmaya başla!
                                        </p>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Next Level Info - Real Calculation */}
                        <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl border border-blue-200 p-6">
                            <h3 className="font-bold text-lg mb-3 flex items-center gap-2">
                                <Star className="w-5 h-5 text-yellow-500" />
                                Sonraki Seviye
                            </h3>
                            <div className="text-center p-4">
                                <div className="text-3xl font-bold text-blue-600 mb-2">
                                    {xpToNextLevel} XP
                                </div>
                                <div className="text-gray-600">kaldı</div>
                            </div>
                            <div className="text-sm text-gray-500 mt-3">
                                {xpToNextLevel <= 100 ? (
                                    <>🎉 Çok yakınsın! Hemen bir test çöz ve level atla!</>
                                ) : xpToNextLevel <= 250 ? (
                                    <>⚡ İyi gidiyorsun! Birkaç test daha çözersen level atlayacaksın.</>
                                ) : (
                                    <>💪 Yeni başladın. Her test çözüşünde XP kazanırsın!</>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}