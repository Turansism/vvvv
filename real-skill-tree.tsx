'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Check, Lock, ChevronRight, Star, Trophy, Target, Zap, Book, Code, Database } from 'lucide-react'

export default function RealSkillTree() {
    const [userSkills, setUserSkills] = useState<any[]>([])
    const [userXP, setUserXP] = useState(0)
    const supabase = createClient()

    useEffect(() => {
        loadUserSkills()
    }, [])

    const loadUserSkills = async () => {
        // Gerçek veritabanından skills çek (şimdilik fake)
        // İleride: supabase'den kullanıcının test sonuçlarına göre hesaplayacağız

        const { data: { user } } = await supabase.auth.getUser()
        if (!user) return

        // Fake data - gerçekte test sonuçlarından hesaplayacağız
        const fakeSkills = [
            { id: 1, name: 'HTML/CSS', level: 1, completed: true, xp: 100, category: 'frontend' },
            { id: 2, name: 'JavaScript', level: 1, completed: true, xp: 150, category: 'frontend' },
            { id: 3, name: 'React', level: 2, completed: false, requiredXP: 300, category: 'frontend' },
            { id: 4, name: 'TypeScript', level: 2, completed: false, requiredXP: 250, category: 'frontend' },
            { id: 5, name: 'Node.js', level: 1, completed: false, requiredXP: 200, category: 'backend' },
            { id: 6, name: 'Databases', level: 2, completed: false, requiredXP: 300, category: 'backend' },
        ]

        setUserSkills(fakeSkills)
        setUserXP(250) // Gerçekte testlerden hesaplanacak
    }

    const calculateProgress = () => {
        const totalSkills = userSkills.length
        const completedSkills = userSkills.filter(s => s.completed).length
        return totalSkills > 0 ? Math.round((completedSkills / totalSkills) * 100) : 0
    }

    const getCategorySkills = (category: string) => {
        return userSkills.filter(skill => skill.category === category)
    }

    const categories = [
        { id: 'frontend', name: 'Frontend', icon: <Code className="w-5 h-5" />, color: 'blue' },
        { id: 'backend', name: 'Backend', icon: <Database className="w-5 h-5" />, color: 'green' },
        { id: 'tools', name: 'Araçlar', icon: <Zap className="w-5 h-5" />, color: 'purple' },
    ]

    return (
        <div className="bg-white rounded-xl border p-6">
            <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-bold flex items-center gap-2">
                    <Trophy className="w-6 h-6 text-yellow-500" />
                    Gerçek Skill Tree
                </h3>
                <div className="flex items-center gap-2 bg-gradient-to-r from-blue-500 to-purple-500 text-white px-4 py-2 rounded-lg">
                    <Star className="w-4 h-4" />
                    <span className="font-bold">{userXP} XP</span>
                </div>
            </div>

            <div className="mb-6">
                <div className="flex justify-between mb-2">
                    <span className="text-sm font-medium">Genel İlerleme</span>
                    <span className="text-sm font-bold">{calculateProgress()}%</span>
                </div>
                <div className="h-3 bg-gray-200 rounded-full overflow-hidden">
                    <div
                        className="h-full bg-gradient-to-r from-green-400 to-blue-500 rounded-full transition-all duration-500"
                        style={{ width: `${calculateProgress()}%` }}
                    />
                </div>
            </div>

            {categories.map(category => {
                const catSkills = getCategorySkills(category.id)
                const completedInCat = catSkills.filter(s => s.completed).length

                return (
                    <div key={category.id} className="mb-6 last:mb-0">
                        <div className="flex items-center justify-between mb-3">
                            <div className="flex items-center gap-2">
                                <div className={`p-2 rounded-lg bg-${category.color}-100 text-${category.color}-600`}>
                                    {category.icon}
                                </div>
                                <h4 className="font-bold">{category.name}</h4>
                            </div>
                            <span className="text-sm text-gray-600">
                                {completedInCat}/{catSkills.length} tamamlandı
                            </span>
                        </div>

                        <div className="space-y-2">
                            {catSkills.map(skill => (
                                <div
                                    key={skill.id}
                                    className={`p-3 rounded-lg border ${skill.completed
                                            ? 'bg-green-50 border-green-200'
                                            : 'bg-gray-50 border-gray-200'
                                        }`}
                                >
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-3">
                                            <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${skill.completed
                                                    ? 'bg-green-100 text-green-600'
                                                    : 'bg-gray-100 text-gray-600'
                                                }`}>
                                                {skill.completed ? <Check className="w-5 h-5" /> : <Lock className="w-5 h-5" />}
                                            </div>
                                            <div>
                                                <div className="font-medium">{skill.name}</div>
                                                <div className="flex items-center gap-2 text-sm text-gray-500">
                                                    <Target className="w-3 h-3" />
                                                    Level {skill.level}
                                                    {skill.xp && (
                                                        <>
                                                            <Star className="w-3 h-3" />
                                                            {skill.xp} XP kazanıldı
                                                        </>
                                                    )}
                                                    {skill.requiredXP && (
                                                        <>
                                                            <Star className="w-3 h-3" />
                                                            {skill.requiredXP} XP gerekli
                                                        </>
                                                    )}
                                                </div>
                                            </div>
                                        </div>

                                        <button
                                            className={`px-3 py-1 rounded text-sm ${skill.completed
                                                    ? 'bg-green-100 text-green-700'
                                                    : 'bg-blue-600 text-white hover:bg-blue-700'
                                                }`}
                                        >
                                            {skill.completed ? 'Tamamlandı' : 'Teste Başla'}
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )
            })}

            <div className="mt-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
                <p className="text-sm text-blue-700">
                    💡 <strong>Not:</strong> Skill'ler test çözerek ve makale okuyarak kazanılır.
                    Her test tamamlandığında XP ve skill kazanırsın!
                </p>
            </div>
        </div>
    )
}
