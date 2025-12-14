'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Award, Book, Target, TrendingUp, BarChart, Users, Clock, CheckCircle, Crown, Star, Zap } from 'lucide-react'
import Link from 'next/link'

export default function RealUserStats() {
    const [stats, setStats] = useState<any>(null)
    const [loading, setLoading] = useState(true)
    const supabase = createClient()

    useEffect(() => {
        loadUserStats()
    }, [])

    const loadUserStats = async () => {
        const { data: { user } } = await supabase.auth.getUser()

        if (!user) {
            setStats(null)
            setLoading(false)
            return
        }

        try {
            // Profil ve test verilerini getir
            const { data: profile } = await supabase
                .from('profiles')
                .select('xp, role, username, created_at')
                .eq('id', user.id)
                .single()

            const { data: testResults } = await supabase
                .from('test_results')
                .select('score, xp_earned, completed_at')
                .eq('user_id', user.id)

            const totalTests = testResults?.length || 0
            const totalXP = profile?.xp || 0
            const totalScore = testResults?.reduce((sum, test) => sum + (test.score || 0), 0) || 0
            const avgScore = totalTests > 0 ? Math.round(totalScore / totalTests) : 0
            const totalXPEarned = testResults?.reduce((sum, test) => sum + (test.xp_earned || 0), 0) || 0

            // Son test tarihi
            const lastTestDate = testResults && testResults.length > 0
                ? new Date(testResults[0].completed_at).toLocaleDateString('tr-TR')
                : 'Henüz yok'

            // Katılım tarihi
            const joinDate = profile?.created_at
                ? new Date(profile.created_at).toLocaleDateString('tr-TR')
                : 'Bilinmiyor'

            setStats({
                totalXP,
                level: Math.floor(totalXP / 500) + 1,
                testsTaken: totalTests,
                averageScore: avgScore,
                xpEarned: totalXPEarned,
                role: profile?.role || 'student',
                username: profile?.username || 'Kullanıcı',
                joinDate,
                lastTestDate,
                xpToNextLevel: 500 - (totalXP % 500),
                levelProgress: ((totalXP % 500) / 500) * 100
            })

        } catch (error) {
            console.error('İstatistikler yüklenemedi:', error)
        } finally {
            setLoading(false)
        }
    }

    if (loading) {
        return (
            <div className="text-center py-12">
                <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                <p className="text-gray-600">İstatistikler yükleniyor...</p>
            </div>
        )
    }

    if (!stats) {
        return (
            <div className="bg-white rounded-2xl border p-8 text-center">
                <Book className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-xl font-bold mb-2">Henüz giriş yapmadın</h3>
                <p className="text-gray-600 mb-6">Giriş yaparak istatistiklerini görüntüleyebilirsin.</p>
                <Link
                    href="/login"
                    className="inline-block px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:opacity-90"
                >
                    Giriş Yap
                </Link>
            </div>
        )
    }

    const isAdmin = stats.role === 'admin'

    return (
        <div className="bg-white rounded-2xl border shadow-lg overflow-hidden">
            {/* Header */}
            <div className={`p-6 text-white ${isAdmin ? 'bg-gradient-to-r from-red-600 to-pink-600' : 'bg-gradient-to-r from-blue-600 to-purple-600'}`}>
                <div className="flex items-center justify-between">
                    <div>
                        <h3 className="text-xl font-bold">📈 Gerçek İlerlemen</h3>
                        <p className="opacity-90">Test çözdükçe güncellenir</p>
                    </div>
                    <div className="flex items-center gap-2 bg-white/20 px-4 py-2 rounded-lg">
                        <Award className="w-5 h-5" />
                        <span className="font-bold">{stats.totalXP} XP</span>
                    </div>
                </div>

                {/* Admin Badge */}
                {isAdmin && (
                    <div className="mt-4 flex items-center gap-2 bg-white/20 px-4 py-2 rounded-lg w-fit">
                        <Crown className="w-4 h-4" />
                        <span className="font-medium">👑 Platform Yöneticisi</span>
                    </div>
                )}
            </div>

            {/* Stats Content */}
            <div className="p-6">
                {/* User Info */}
                <div className="flex items-center justify-between mb-6">
                    <div>
                        <h4 className="font-bold text-lg">{stats.username}</h4>
                        <p className="text-gray-600 text-sm">
                            Katılım: {stats.joinDate} •
                            {isAdmin ? ' 👑 Admin' : stats.role === 'senior' ? ' 👨‍🏫 Senior' : ' 👨‍🎓 Öğrenci'}
                        </p>
                    </div>
                    <div className={`px-4 py-2 rounded-lg font-bold ${isAdmin ? 'bg-red-100 text-red-700' : 'bg-blue-100 text-blue-700'}`}>
                        Level {stats.level}
                    </div>
                </div>

                {/* Level Progress */}
                <div className="mb-8">
                    <div className="flex justify-between mb-2">
                        <span className="font-medium">Level İlerlemesi</span>
                        <span className="font-bold">{stats.xpToNextLevel} XP kaldı</span>
                    </div>
                    <div className="h-3 bg-gray-200 rounded-full overflow-hidden">
                        <div
                            className={`h-full rounded-full transition-all duration-500 ${isAdmin ? 'bg-gradient-to-r from-red-400 to-pink-500' : 'bg-gradient-to-r from-green-400 to-blue-500'}`}
                            style={{ width: `${stats.levelProgress}%` }}
                        />
                    </div>
                    <div className="flex justify-between text-sm text-gray-500 mt-1">
                        <span>Level {stats.level}</span>
                        <span>Level {stats.level + 1}</span>
                    </div>
                </div>

                {/* Stats Grid */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                    <div className={`text-center p-4 rounded-lg border ${isAdmin ? 'bg-red-50 border-red-200' : 'bg-blue-50 border-blue-200'}`}>
                        <div className="text-2xl font-bold mb-1">{stats.testsTaken}</div>
                        <div className="text-sm text-gray-600 flex items-center justify-center gap-1">
                            <Book className="w-4 h-4" />
                            Test
                        </div>
                    </div>

                    <div className="text-center p-4 bg-green-50 border border-green-200 rounded-lg">
                        <div className="text-2xl font-bold mb-1">{stats.averageScore}%</div>
                        <div className="text-sm text-gray-600 flex items-center justify-center gap-1">
                            <Target className="w-4 h-4" />
                            Ortalama
                        </div>
                    </div>

                    <div className="text-center p-4 bg-purple-50 border border-purple-200 rounded-lg">
                        <div className="text-2xl font-bold mb-1">+{stats.xpEarned}</div>
                        <div className="text-sm text-gray-600 flex items-center justify-center gap-1">
                            <Star className="w-4 h-4" />
                            XP Kazanıldı
                        </div>
                    </div>

                    <div className="text-center p-4 bg-amber-50 border border-amber-200 rounded-lg">
                        <div className="text-2xl font-bold mb-1">{stats.lastTestDate}</div>
                        <div className="text-sm text-gray-600 flex items-center justify-center gap-1">
                            <Clock className="w-4 h-4" />
                            Son Test
                        </div>
                    </div>
                </div>

                {/* Performance Message */}
                <div className={`p-4 rounded-lg mb-6 ${stats.testsTaken === 0 ? 'bg-blue-50 border border-blue-200' :
                    stats.averageScore >= 80 ? 'bg-green-50 border border-green-200' :
                        stats.averageScore >= 60 ? 'bg-yellow-50 border border-yellow-200' :
                            'bg-red-50 border border-red-200'}`}>
                    {stats.testsTaken === 0 ? (
                        <div className="flex items-start gap-3">
                            <Book className="w-5 h-5 text-blue-600 mt-0.5" />
                            <div>
                                <p className="font-medium text-blue-700">📚 Henüz test çözmedin</p>
                                <p className="text-blue-600 text-sm">İlk testini çözerek XP kazanmaya başla!</p>
                            </div>
                        </div>
                    ) : stats.averageScore >= 80 ? (
                        <div className="flex items-start gap-3">
                            <Zap className="w-5 h-5 text-green-600 mt-0.5" />
                            <div>
                                <p className="font-medium text-green-700">🎉 Harika Performans!</p>
                                <p className="text-green-600 text-sm">Ortalaman çok yüksek, mükemmel gidiyorsun!</p>
                            </div>
                        </div>
                    ) : stats.averageScore >= 60 ? (
                        <div className="flex items-start gap-3">
                            <TrendingUp className="w-5 h-5 text-yellow-600 mt-0.5" />
                            <div>
                                <p className="font-medium text-yellow-700">👍 İyi Gidiyorsun</p>
                                <p className="text-yellow-600 text-sm">Biraz daha çalışarak ortalamanı yükseltebilirsin.</p>
                            </div>
                        </div>
                    ) : (
                        <div className="flex items-start gap-3">
                            <Target className="w-5 h-5 text-red-600 mt-0.5" />
                            <div>
                                <p className="font-medium text-red-700">💪 Daha Çok Pratik Yap</p>
                                <p className="text-red-600 text-sm">Testleri tekrar çözerek gelişebilirsin.</p>
                            </div>
                        </div>
                    )}
                </div>

                {/* Action Buttons */}
                <div className="flex gap-4">
                    <Link
                        href="/tests"
                        className="flex-1 py-3 px-4 border-2 border-blue-500 text-blue-600 rounded-lg text-center hover:bg-blue-50 font-medium"
                    >
                        <div className="flex items-center justify-center gap-2">
                            <Book className="w-4 h-4" />
                            Test Çöz
                        </div>
                    </Link>

                    <Link
                        href="/profile"
                        className={`flex-1 py-3 px-4 rounded-lg text-center font-medium ${isAdmin ? 'bg-gradient-to-r from-red-600 to-pink-600 hover:opacity-90' : 'bg-gradient-to-r from-blue-600 to-purple-600 hover:opacity-90'} text-white`}
                    >
                        <div className="flex items-center justify-center gap-2">
                            <BarChart className="w-4 h-4" />
                            Profilim
                        </div>
                    </Link>
                </div>

                {/* Admin Quick Actions */}
                {isAdmin && (
                    <div className="mt-6 pt-6 border-t">
                        <h4 className="font-bold mb-3 text-red-700 flex items-center gap-2">
                            <Crown className="w-4 h-4" />
                            👑 Admin Hızlı Erişim
                        </h4>
                        <div className="grid grid-cols-2 gap-3">
                            <Link
                                href="/admin/dashboard"
                                className="py-2 px-3 bg-red-50 border border-red-200 text-red-700 rounded text-center hover:bg-red-100 text-sm"
                            >
                                Dashboard
                            </Link>
                            <Link
                                href="/admin/users"
                                className="py-2 px-3 bg-red-50 border border-red-200 text-red-700 rounded text-center hover:bg-red-100 text-sm"
                            >
                                Kullanıcılar
                            </Link>
                        </div>
                    </div>
                )}
            </div>
        </div>
    )
}