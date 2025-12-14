'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Book, Clock, Target, Award, ArrowRight } from 'lucide-react'
import Link from 'next/link'

export default function TestsPage() {
    const [tests, setTests] = useState<any[]>([])
    const [loading, setLoading] = useState(true)
    const supabase = createClient()

    useEffect(() => {
        loadTests()
    }, [])

    const loadTests = async () => {
        try {
            const { data, error } = await supabase
                .from('tests')
                .select('*')
                .eq('is_published', true)
                .eq('approved_by_admin', true)

            if (error) throw error
            setTests(data || [])
        } catch (error) {
            console.error('Testler yüklenemedi:', error)
        } finally {
            setLoading(false)
        }
    }

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="text-center">
                    <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                    <p>Testler yükleniyor...</p>
                </div>
            </div>
        )
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50">
            <div className="container mx-auto px-4 py-12">
                <div className="text-center mb-12">
                    <h1 className="text-4xl font-bold mb-4">Testler</h1>
                    <p className="text-gray-600 max-w-2xl mx-auto">
                        Bilgini test et, XP kazan ve skill'lerini geliştir. Her test tamamlamada ilerleme kaydedilir!
                    </p>
                </div>

                {tests.length === 0 ? (
                    <div className="text-center py-12">
                        <Book className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                        <h3 className="text-xl font-bold mb-2">Henüz test yok</h3>
                        <p className="text-gray-600">Yakında yeni testler eklenecek!</p>
                    </div>
                ) : (
                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {tests.map((test) => (
                            <div key={test.id} className="bg-white rounded-xl border shadow-sm hover:shadow-md transition-shadow p-6">
                                <div className="flex items-start justify-between mb-4">
                                    <div className="flex-1">
                                        <h3 className="font-bold text-lg mb-2">{test.title}</h3>
                                        <p className="text-gray-600 text-sm mb-3">{test.description}</p>
                                    </div>
                                    <div className={`px-3 py-1 rounded-full text-sm font-medium ${test.difficulty === 'beginner' ? 'bg-green-100 text-green-700' : test.difficulty === 'intermediate' ? 'bg-yellow-100 text-yellow-700' : 'bg-red-100 text-red-700'}`}>
                                        {test.difficulty === 'beginner' ? 'Başlangıç' : test.difficulty === 'intermediate' ? 'Orta' : 'İleri'}
                                    </div>
                                </div>

                                <div className="flex items-center justify-between text-sm text-gray-500 mb-6">
                                    <div className="flex items-center gap-4">
                                        <div className="flex items-center gap-1">
                                            <Book className="w-4 h-4" />
                                            <span>{test.questions?.length || 5} soru</span>
                                        </div>
                                        <div className="flex items-center gap-1">
                                            <Clock className="w-4 h-4" />
                                            <span>5 dakika</span>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-1 text-amber-600">
                                        <Award className="w-4 h-4" />
                                        <span>100 XP</span>
                                    </div>
                                </div>

                                {/* DÜZELTİLMİŞ LINK - DOĞRU URL */}
                                <Link
                                    href={`/tests/html-basics`}
                                    className="flex items-center justify-center gap-2 w-full py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:opacity-90 font-medium"
                                >
                                    Teste Başla
                                    <ArrowRight className="w-4 h-4" />
                                </Link>
                            </div>
                        ))}
                    </div>
                )}

                {/* Test Çözme İpuçları */}
                <div className="mt-12 bg-white rounded-xl border p-6">
                    <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
                        <Target className="w-5 h-5 text-blue-600" />
                        Test Çözme İpuçları
                    </h3>
                    <div className="grid md:grid-cols-3 gap-6">
                        <div className="p-4 bg-blue-50 rounded-lg">
                            <div className="text-2xl font-bold text-blue-600 mb-2">📈</div>
                            <h4 className="font-bold mb-2">XP Kazan</h4>
                            <p className="text-sm text-gray-600">Her test tamamlamada XP kazanırsın. Ne kadar yüksek puan, o kadar çok XP!</p>
                        </div>
                        <div className="p-4 bg-green-50 rounded-lg">
                            <div className="text-2xl font-bold text-green-600 mb-2">🎯</div>
                            <h4 className="font-bold mb-2">Skill Geliştir</h4>
                            <p className="text-sm text-gray-600">Test sonuçlarına göre skill'lerin otomatik güncellenir.</p>
                        </div>
                        <div className="p-4 bg-purple-50 rounded-lg">
                            <div className="text-2xl font-bold text-purple-600 mb-2">📊</div>
                            <h4 className="font-bold mb-2">İlerlemeyi Takip Et</h4>
                            <p className="text-sm text-gray-600">Profil sayfandan tüm istatistiklerini gör.</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}