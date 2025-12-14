'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import { ArrowLeft, CheckCircle, XCircle, Trophy, Clock, Book } from 'lucide-react'
import Link from 'next/link'

export default function HtmlTestPage() {
    const [questions, setQuestions] = useState<any[]>([])
    const [currentQuestion, setCurrentQuestion] = useState(0)
    const [answers, setAnswers] = useState<number[]>([])
    const [score, setScore] = useState(0)
    const [testCompleted, setTestCompleted] = useState(false)
    const [timeLeft, setTimeLeft] = useState(300) // 5 dakika
    const [loading, setLoading] = useState(true)

    const supabase = createClient()
    const router = useRouter()

    useEffect(() => {
        loadTest()
        startTimer()
    }, [])

    const loadTest = async () => {
        try {
            const { data, error } = await supabase
                .from('tests')
                .select('*')
                .eq('id', '11111111-1111-1111-1111-111111111111')
                .single()

            if (error) throw error
            if (data) {
                setQuestions(data.questions || [])
            }
        } catch (error) {
            console.error('Test yüklenemedi:', error)
        } finally {
            setLoading(false)
        }
    }

    const startTimer = () => {
        const timer = setInterval(() => {
            setTimeLeft(prev => {
                if (prev <= 1) {
                    clearInterval(timer)
                    submitTest()
                    return 0
                }
                return prev - 1
            })
        }, 1000)
    }

    const handleAnswer = (answerIndex: number) => {
        const newAnswers = [...answers]
        newAnswers[currentQuestion] = answerIndex
        setAnswers(newAnswers)

        // Otomatik sonraki soruya geç
        if (currentQuestion < questions.length - 1) {
            setTimeout(() => {
                setCurrentQuestion(currentQuestion + 1)
            }, 500)
        } else {
            submitTest()
        }
    }

    const submitTest = async () => {
        setTestCompleted(true)

        let correctCount = 0
        questions.forEach((q, index) => {
            if (answers[index] === q.correctAnswer) {
                correctCount++
            }
        })

        const calculatedScore = Math.round((correctCount / questions.length) * 100)
        setScore(calculatedScore)

        // XP hesapla
        const xpEarned = calculatedScore >= 70 ? 100 : calculatedScore >= 50 ? 50 : 0

        // Sonucu database'e kaydet
        const { data: { user } } = await supabase.auth.getUser()
        if (user) {
            try {
                // 1. Test sonucunu kaydet
                const { error: resultError } = await supabase.from('test_results').upsert({
                    test_id: '11111111-1111-1111-1111-111111111111',
                    user_id: user.id,
                    score: calculatedScore,
                    correct_answers: correctCount,
                    total_questions: questions.length,
                    answers: answers,
                    xp_earned: xpEarned
                })

                if (resultError) throw resultError

                // 2. Kullanıcının XP'sini güncelle
                // Önce mevcut XP'yi al
                const { data: profile } = await supabase
                    .from('profiles')
                    .select('xp')
                    .eq('id', user.id)
                    .single()

                if (profile) {
                    const currentXP = profile.xp || 0
                    const newXP = currentXP + xpEarned

                    const { error: updateError } = await supabase
                        .from('profiles')
                        .update({ xp: newXP })
                        .eq('id', user.id)

                    if (updateError) {
                        console.error('XP güncellenemedi:', updateError)
                    } else {
                        console.log(`XP güncellendi: ${currentXP} -> ${newXP}`)
                    }
                }
            } catch (error) {
                console.error('Sonuç kaydedilemedi:', error)
            }
        }
    }

    const formatTime = (seconds: number) => {
        const mins = Math.floor(seconds / 60)
        const secs = seconds % 60
        return `${mins}:${secs < 10 ? '0' : ''}${secs}`
    }

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="text-center">
                    <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                    <p>Test yükleniyor...</p>
                </div>
            </div>
        )
    }

    if (testCompleted) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 p-4">
                <div className="max-w-2xl mx-auto">
                    <Link href="/tests" className="inline-flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-6">
                        <ArrowLeft className="w-4 h-4" />
                        Testlere Dön
                    </Link>

                    <div className="bg-white rounded-2xl shadow-xl p-8">
                        <div className="text-center mb-8">
                            <div className={`w-20 h-20 rounded-full mx-auto mb-4 flex items-center justify-center ${score >= 70 ? 'bg-green-100' : 'bg-red-100'}`}>
                                {score >= 70 ? (
                                    <Trophy className="w-10 h-10 text-green-600" />
                                ) : (
                                    <Book className="w-10 h-10 text-red-600" />
                                )}
                            </div>

                            <h1 className="text-3xl font-bold mb-2">
                                {score >= 70 ? '🎉 Tebrikler!' : '📚 Daha Çok Çalışmalısın'}
                            </h1>
                            <p className="text-gray-600">HTML Temel Bilgiler Testi Sonucu</p>
                        </div>

                        <div className="grid md:grid-cols-3 gap-6 mb-8">
                            <div className="text-center p-6 bg-blue-50 rounded-xl">
                                <div className="text-4xl font-bold text-blue-600">{score}%</div>
                                <div className="text-gray-600 mt-2">Puan</div>
                            </div>

                            <div className="text-center p-6 bg-green-50 rounded-xl">
                                <div className="text-4xl font-bold text-green-600">
                                    {answers.filter((a, i) => a === questions[i]?.correctAnswer).length}/{questions.length}
                                </div>
                                <div className="text-gray-600 mt-2">Doğru Sayısı</div>
                            </div>

                            <div className="text-center p-6 bg-purple-50 rounded-xl">
                                <div className="text-4xl font-bold text-purple-600">+{score >= 70 ? 100 : score >= 50 ? 50 : 0}</div>
                                <div className="text-gray-600 mt-2">XP Kazanıldı</div>
                            </div>
                        </div>

                        {/* Soru Analizi */}
                        <div className="mb-8">
                            <h3 className="text-xl font-bold mb-4">Soru Analizi</h3>
                            <div className="space-y-4">
                                {questions.map((q, index) => (
                                    <div key={index} className={`p-4 rounded-lg border ${answers[index] === q.correctAnswer ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'}`}>
                                        <div className="flex items-start gap-3">
                                            {answers[index] === q.correctAnswer ? (
                                                <CheckCircle className="w-5 h-5 text-green-600 mt-1" />
                                            ) : (
                                                <XCircle className="w-5 h-5 text-red-600 mt-1" />
                                            )}
                                            <div className="flex-1">
                                                <p className="font-medium mb-2">{q.question}</p>
                                                <p className="text-sm text-gray-600">
                                                    <strong>Cevabın:</strong> {q.options[answers[index]] || 'Boş'} <br />
                                                    <strong>Doğru Cevap:</strong> {q.options[q.correctAnswer]} <br />
                                                    {q.explanation && (
                                                        <><strong>Açıklama:</strong> {q.explanation}</>
                                                    )}
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="flex gap-4">
                            <Link
                                href="/tests"
                                className="flex-1 py-3 px-4 border-2 border-blue-500 text-blue-600 rounded-lg text-center hover:bg-blue-50 font-medium"
                            >
                                Başka Test Çöz
                            </Link>
                            <Link
                                href="/profile"
                                className="flex-1 py-3 px-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg text-center hover:opacity-90 font-medium"
                            >
                                Profilimi Gör
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        )
    }

    const currentQ = questions[currentQuestion]

    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 p-4">
            <div className="max-w-3xl mx-auto">
                {/* Header */}
                <div className="mb-6">
                    <Link href="/tests" className="inline-flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-4">
                        <ArrowLeft className="w-4 h-4" />
                        Testlere Dön
                    </Link>

                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                        <div>
                            <h1 className="text-2xl font-bold">HTML Temel Bilgiler Testi</h1>
                            <p className="text-gray-600">5 soru • Başlangıç seviyesi</p>
                        </div>

                        <div className="flex items-center gap-4">
                            <div className="flex items-center gap-2 bg-white px-4 py-2 rounded-lg border">
                                <Clock className="w-4 h-4 text-blue-600" />
                                <span className="font-bold">{formatTime(timeLeft)}</span>
                            </div>
                            <div className="bg-blue-100 text-blue-700 px-4 py-2 rounded-lg font-bold">
                                Soru {currentQuestion + 1}/{questions.length}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Progress Bar */}
                <div className="mb-8">
                    <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                        <div
                            className="h-full bg-gradient-to-r from-green-400 to-blue-500 rounded-full transition-all duration-300"
                            style={{ width: `${((currentQuestion + 1) / questions.length) * 100}%` }}
                        />
                    </div>
                </div>

                {/* Question */}
                <div className="bg-white rounded-2xl shadow-xl p-8 mb-6">
                    <h2 className="text-xl font-bold mb-6">{currentQ?.question}</h2>

                    <div className="space-y-3">
                        {currentQ?.options.map((option: string, index: number) => (
                            <button
                                key={index}
                                onClick={() => handleAnswer(index)}
                                className={`w-full text-left p-4 rounded-lg border transition-all ${answers[currentQuestion] === index ? 'border-blue-500 bg-blue-50' : 'border-gray-200 hover:border-blue-300 hover:bg-gray-50'}`}
                            >
                                <div className="flex items-center gap-3">
                                    <div className={`w-8 h-8 rounded-full flex items-center justify-center ${answers[currentQuestion] === index ? 'bg-blue-100 text-blue-600' : 'bg-gray-100 text-gray-600'}`}>
                                        {String.fromCharCode(65 + index)}
                                    </div>
                                    <span className="font-medium">{option}</span>
                                </div>
                            </button>
                        ))}
                    </div>
                </div>

                {/* Navigation */}
                <div className="flex justify-between">
                    <button
                        onClick={() => setCurrentQuestion(prev => Math.max(0, prev - 1))}
                        disabled={currentQuestion === 0}
                        className="px-6 py-3 border rounded-lg hover:bg-gray-50 disabled:opacity-50"
                    >
                        ← Önceki
                    </button>

                    <button
                        onClick={() => {
                            if (currentQuestion < questions.length - 1) {
                                setCurrentQuestion(currentQuestion + 1)
                            } else {
                                submitTest()
                            }
                        }}
                        className="px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:opacity-90"
                    >
                        {currentQuestion === questions.length - 1 ? 'Testi Bitir' : 'Sonraki →'}
                    </button>
                </div>
            </div>
        </div>
    )
}