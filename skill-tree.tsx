'use client'

import { useState } from 'react'
import { Check, Lock, ChevronRight, Star, Trophy, Target } from 'lucide-react'

const skillCategories = {
    'Frontend Developer': {
        skills: [
            { id: 1, name: 'HTML/CSS', level: 1, completed: true, xp: 100 },
            { id: 2, name: 'JavaScript', level: 1, completed: true, xp: 150 },
            { id: 3, name: 'React', level: 2, completed: false, xp: 300 },
            { id: 4, name: 'TypeScript', level: 2, completed: false, xp: 250 },
            { id: 5, name: 'Next.js', level: 3, completed: false, xp: 400 },
            { id: 6, name: 'State Management', level: 3, completed: false, xp: 350 },
        ]
    },
    'Backend Developer': {
        skills: [
            { id: 7, name: 'Node.js', level: 1, completed: false, xp: 200 },
            { id: 8, name: 'Databases', level: 2, completed: false, xp: 300 },
            { id: 9, name: 'API Design', level: 2, completed: false, xp: 250 },
            { id: 10, name: 'Authentication', level: 3, completed: false, xp: 350 },
            { id: 11, name: 'DevOps Basics', level: 3, completed: false, xp: 400 },
        ]
    },
    'Career Skills': {
        skills: [
            { id: 12, name: 'Git & GitHub', level: 1, completed: true, xp: 100 },
            { id: 13, name: 'Code Reviews', level: 2, completed: false, xp: 200 },
            { id: 14, name: 'Technical Interviews', level: 3, completed: false, xp: 300 },
            { id: 15, name: 'System Design', level: 3, completed: false, xp: 400 },
        ]
    }
}

export default function SkillTree() {
    const [selectedCategory, setSelectedCategory] = useState('Frontend Developer')
    const [userXP, setUserXP] = useState(250) // Başlangıç XP

    const currentSkills = skillCategories[selectedCategory as keyof typeof skillCategories].skills
    const totalXP = currentSkills.reduce((sum, skill) => sum + skill.xp, 0)
    const earnedXP = currentSkills
        .filter(skill => skill.completed)
        .reduce((sum, skill) => sum + skill.xp, 0)
    const progress = Math.round((earnedXP / totalXP) * 100)

    const completeSkill = (skillId: number) => {
        // Burada backend'e kaydedeceğiz, şimdilik state'te oynayalım
        const updatedSkills = currentSkills.map(skill =>
            skill.id === skillId ? { ...skill, completed: true } : skill
        )
        // Gerçek uygulamada backend update yapılacak
        console.log('Skill completed:', skillId)
    }

    return (
        <div className="bg-gradient-to-br from-gray-50 to-white rounded-2xl border p-6 shadow-lg">
            {/* Header */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8">
                <div>
                    <h3 className="text-2xl font-bold flex items-center gap-2">
                        <Trophy className="w-6 h-6 text-yellow-500" />
                        Developer Skill Tree
                    </h3>
                    <p className="text-gray-600">Unlock skills like a video game</p>
                </div>

                {/* XP Counter */}
                <div className="mt-4 md:mt-0 bg-gradient-to-r from-blue-500 to-purple-500 text-white px-4 py-2 rounded-lg">
                    <div className="flex items-center gap-2">
                        <Star className="w-4 h-4" />
                        <span className="font-bold">{userXP} XP</span>
                    </div>
                </div>
            </div>

            {/* Category Tabs */}
            <div className="flex flex-wrap gap-2 mb-8">
                {Object.keys(skillCategories).map((category) => (
                    <button
                        key={category}
                        onClick={() => setSelectedCategory(category)}
                        className={`px-4 py-2 rounded-lg font-medium transition-all ${selectedCategory === category
                                ? 'bg-blue-600 text-white shadow-md'
                                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                            }`}
                    >
                        {category}
                    </button>
                ))}
            </div>

            {/* Progress Bar */}
            <div className="mb-8">
                <div className="flex justify-between mb-2">
                    <span className="text-sm font-medium">
                        {selectedCategory} Progress
                    </span>
                    <span className="text-sm font-bold">{progress}%</span>
                </div>
                <div className="h-3 bg-gray-200 rounded-full overflow-hidden">
                    <div
                        className="h-full bg-gradient-to-r from-green-400 to-blue-500 rounded-full transition-all duration-500"
                        style={{ width: `${progress}%` }}
                    />
                </div>
                <div className="flex justify-between text-xs text-gray-500 mt-1">
                    <span>{earnedXP} XP earned</span>
                    <span>{totalXP} XP total</span>
                </div>
            </div>

            {/* Skills Grid */}
            <div className="grid md:grid-cols-2 gap-4">
                {currentSkills.map((skill) => (
                    <div
                        key={skill.id}
                        className={`p-4 rounded-xl border transition-all ${skill.completed
                                ? 'bg-green-50 border-green-200'
                                : 'bg-white border-gray-200 hover:border-blue-300 hover:shadow-md'
                            }`}
                    >
                        <div className="flex items-start justify-between">
                            <div className="flex items-start gap-3">
                                <div className={`mt-1 w-10 h-10 rounded-lg flex items-center justify-center ${skill.completed
                                        ? 'bg-green-100 text-green-600'
                                        : 'bg-blue-100 text-blue-600'
                                    }`}>
                                    {skill.completed ? (
                                        <Check className="w-5 h-5" />
                                    ) : (
                                        <Lock className="w-5 h-5" />
                                    )}
                                </div>
                                <div>
                                    <h4 className="font-bold text-lg">{skill.name}</h4>
                                    <div className="flex items-center gap-4 mt-2">
                                        <div className="flex items-center gap-1">
                                            {[1, 2, 3].map((level) => (
                                                <div
                                                    key={level}
                                                    className={`w-2 h-2 rounded-full ${level <= skill.level
                                                            ? 'bg-blue-500'
                                                            : 'bg-gray-300'
                                                        }`}
                                                />
                                            ))}
                                            <span className="text-xs text-gray-500 ml-2">
                                                Level {skill.level}
                                            </span>
                                        </div>
                                        <div className="flex items-center gap-1 text-amber-600">
                                            <Star className="w-3 h-3" />
                                            <span className="text-sm font-bold">{skill.xp} XP</span>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <button
                                onClick={() => completeSkill(skill.id)}
                                disabled={skill.completed}
                                className={`flex items-center gap-1 px-3 py-2 rounded-lg text-sm font-medium ${skill.completed
                                        ? 'bg-green-100 text-green-700 cursor-default'
                                        : 'bg-blue-600 text-white hover:bg-blue-700'
                                    }`}
                            >
                                {skill.completed ? 'Completed' : 'Start'}
                                {!skill.completed && <ChevronRight className="w-4 h-4" />}
                            </button>
                        </div>

                        {/* Prerequisites (ileride ekleyeceğiz) */}
                        {skill.level > 1 && !skill.completed && (
                            <div className="mt-3 pt-3 border-t border-dashed border-gray-300">
                                <p className="text-xs text-gray-500">
                                    <Target className="w-3 h-3 inline mr-1" />
                                    Requires Level {skill.level - 1} in this track
                                </p>
                            </div>
                        )}
                    </div>
                ))}
            </div>

            {/* Level Info */}
            <div className="mt-8 p-4 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl">
                <h4 className="font-bold mb-2 flex items-center gap-2">
                    <Trophy className="w-4 h-4" />
                    How Leveling Works
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                    <div className="text-center p-2">
                        <div className="text-2xl font-bold text-blue-600">Level 1</div>
                        <div className="text-gray-600">Beginner Skills (0-500 XP)</div>
                    </div>
                    <div className="text-center p-2">
                        <div className="text-2xl font-bold text-purple-600">Level 2</div>
                        <div className="text-gray-600">Intermediate (501-1000 XP)</div>
                    </div>
                    <div className="text-center p-2">
                        <div className="text-2xl font-bold text-amber-600">Level 3</div>
                        <div className="text-gray-600">Advanced (1000+ XP)</div>
                    </div>
                </div>
            </div>
        </div>
    )
}