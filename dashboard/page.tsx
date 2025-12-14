'use client'

import { createClient } from '@/lib/supabase/client'
import { Book, Trophy, Clock, Target, FileText, PlusCircle, User } from 'lucide-react'
import Link from 'next/link'
import { useEffect, useState } from 'react'

export default function DashboardPage() {
    const [user, setUser] = useState<any>(null)
    const [profile, setProfile] = useState<any>(null)
    const supabase = createClient()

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

    if (!user) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="text-center">
                    <h2 className="text-2xl font-bold mb-4">Please sign in</h2>
                    <Link href="/login" className="text-blue-600 hover:underline">
                        Go to Login
                    </Link>
                </div>
            </div>
        )
    }

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Header */}
            <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white">
                <div className="container mx-auto px-4 py-12">
                    <h1 className="text-3xl font-bold mb-2">Welcome back, {profile?.username || 'Developer'}!</h1>
                    <p className="opacity-90">
                        {profile?.role === 'student' && 'Continue your learning journey'}
                        {profile?.role === 'senior' && 'Manage your content and help others'}
                        {profile?.role === 'admin' && 'Manage platform and review content'}
                    </p>
                </div>
            </div>

            {/* Dashboard Content */}
            <div className="container mx-auto px-4 py-8 -mt-8">
                {/* Role Badge */}
                <div className="mb-8">
                    <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-white ${profile?.role === 'admin' ? 'bg-red-500' :
                        profile?.role === 'senior' ? 'bg-green-500' :
                            'bg-blue-500'
                        }`}>
                        <span className="font-medium capitalize">{profile?.role || 'student'}</span>
                    </div>
                </div>

                {/* Quick Stats */}
                <div className="grid md:grid-cols-4 gap-6 mb-8">
                    <div className="bg-white p-6 rounded-xl border shadow-sm">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-gray-600 text-sm">Total XP</p>
                                <p className="text-2xl font-bold mt-1">1,250</p>
                            </div>
                            <Trophy className="w-8 h-8 text-yellow-500" />
                        </div>
                    </div>

                    <div className="bg-white p-6 rounded-xl border shadow-sm">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-gray-600 text-sm">Tests Taken</p>
                                <p className="text-2xl font-bold mt-1">8</p>
                            </div>
                            <Book className="w-8 h-8 text-blue-500" />
                        </div>
                    </div>

                    <div className="bg-white p-6 rounded-xl border shadow-sm">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-gray-600 text-sm">Current Level</p>
                                <p className="text-2xl font-bold mt-1">2</p>
                            </div>
                            <Target className="w-8 h-8 text-green-500" />
                        </div>
                    </div>

                    <div className="bg-white p-6 rounded-xl border shadow-sm">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-gray-600 text-sm">Avg. Score</p>
                                <p className="text-2xl font-bold mt-1">85%</p>
                            </div>
                            <Clock className="w-8 h-8 text-purple-500" />
                        </div>
                    </div>
                </div>

                {/* Action Cards */}
                <div className="grid md:grid-cols-2 gap-6">
                    {/* Student Actions */}
                    {profile?.role === 'student' && (
                        <>
                            <Link
                                href="/tests"
                                className="bg-white p-6 rounded-xl border hover:shadow-lg transition-shadow"
                            >
                                <div className="flex items-center gap-4">
                                    <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                                        <Book className="w-6 h-6 text-blue-600" />
                                    </div>
                                    <div>
                                        <h3 className="font-bold text-lg">Take a Test</h3>
                                        <p className="text-gray-600 mt-1">Test your knowledge and earn XP</p>
                                    </div>
                                </div>
                            </Link>

                            <Link
                                href="/articles"
                                className="bg-white p-6 rounded-xl border hover:shadow-lg transition-shadow"
                            >
                                <div className="flex items-center gap-4">
                                    <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                                        <FileText className="w-6 h-6 text-green-600" />
                                    </div>
                                    <div>
                                        <h3 className="font-bold text-lg">Read Articles</h3>
                                        <p className="text-gray-600 mt-1">Learn from community articles</p>
                                    </div>
                                </div>
                            </Link>
                        </>
                    )}

                    {/* Senior Actions */}
                    {profile?.role === 'senior' && (
                        <>
                            <Link
                                href="/create/test"
                                className="bg-white p-6 rounded-xl border hover:shadow-lg transition-shadow"
                            >
                                <div className="flex items-center gap-4">
                                    <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                                        <PlusCircle className="w-6 h-6 text-green-600" />
                                    </div>
                                    <div>
                                        <h3 className="font-bold text-lg">Create Test</h3>
                                        <p className="text-gray-600 mt-1">Create and share knowledge tests</p>
                                    </div>
                                </div>
                            </Link>

                            <Link
                                href="/create/article"
                                className="bg-white p-6 rounded-xl border hover:shadow-lg transition-shadow"
                            >
                                <div className="flex items-center gap-4">
                                    <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                                        <FileText className="w-6 h-6 text-blue-600" />
                                    </div>
                                    <div>
                                        <h3 className="font-bold text-lg">Write Article</h3>
                                        <p className="text-gray-600 mt-1">Share your knowledge with others</p>
                                    </div>
                                </div>
                            </Link>
                        </>
                    )}

                    {/* Admin Actions */}
                    {profile?.role === 'admin' && (
                        <>
                            <Link
                                href="/admin/pending"
                                className="bg-white p-6 rounded-xl border hover:shadow-lg transition-shadow"
                            >
                                <div className="flex items-center gap-4">
                                    <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center">
                                        <Clock className="w-6 h-6 text-red-600" />
                                    </div>
                                    <div>
                                        <h3 className="font-bold text-lg">Pending Reviews</h3>
                                        <p className="text-gray-600 mt-1">Review tests and articles</p>
                                    </div>
                                </div>
                            </Link>

                            <Link
                                href="/admin/users"
                                className="bg-white p-6 rounded-xl border hover:shadow-lg transition-shadow"
                            >
                                <div className="flex items-center gap-4">
                                    <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                                        <User className="w-6 h-6 text-purple-600" />
                                    </div>
                                    <div>
                                        <h3 className="font-bold text-lg">Manage Users</h3>
                                        <p className="text-gray-600 mt-1">View and manage all users</p>
                                    </div>
                                </div>
                            </Link>
                        </>
                    )}
                </div>

                {/* Recent Activity */}
                <div className="mt-8 bg-white rounded-xl border p-6">
                    <h3 className="font-bold text-xl mb-4">Recent Activity</h3>
                    <div className="text-gray-500 text-center py-8">
                        <p>No recent activity yet</p>
                        <p className="text-sm mt-2">Start by taking a test or creating content!</p>
                    </div>
                </div>
            </div>
        </div>
    )
}