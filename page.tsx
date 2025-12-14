import Navbar from '@/components/navbar'
import { ArrowRight, BookOpen, Code, Users, Zap } from 'lucide-react'
import Link from 'next/link'
import SkillTree from '@/components/skill-tree'

export default function HomePage() {
  const features = [
    {
      icon: <BookOpen className="w-6 h-6" />,
      title: 'Interactive Learning',
      description: 'Learn with articles that have live code exercises embedded.'
    },
    {
      icon: <Code className="w-6 h-6" />,
      title: 'Skill Tree',
      description: 'Track your progress like a video game with unlockable skills.'
    },
    {
      icon: <Users className="w-6 h-6" />,
      title: 'Mentor Matching',
      description: 'Get paired with experienced developers for guidance.'
    },
    {
      icon: <Zap className="w-6 h-6" />,
      title: 'Career Roadmaps',
      description: 'Step-by-step paths from junior to senior developer.'
    }
  ]

  return (
    <>
      <Navbar />

      {/* Hero Section */}
      <section className="pt-20 pb-16 px-4">
        <div className="container mx-auto max-w-6xl">
          <div className="text-center">
            <h1 className="text-5xl md:text-6xl font-bold mb-6">
              Your Journey from
              <span className="text-blue-600"> Junior</span> to
              <span className="text-green-600"> Senior</span>
            </h1>
            <p className="text-xl text-gray-600 mb-10 max-w-3xl mx-auto">
              CodePath combines interactive learning, community mentoring, and personalized roadmaps to accelerate your developer career.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                href="/signup"
                className="inline-flex items-center justify-center gap-2 px-8 py-3 text-lg font-semibold bg-blue-600 text-white rounded-lg hover:bg-blue-700"
              >
                Start Free Journey
                <ArrowRight className="w-5 h-5" />
              </Link>
              <Link
                href="/tests"
                className="inline-flex items-center justify-center px-8 py-3 text-lg font-semibold border-2 border-gray-300 rounded-lg hover:bg-gray-50"
              >
                Test Çöz
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-16 bg-gray-50">
        <div className="container mx-auto px-4 max-w-6xl">
          <h2 className="text-3xl font-bold text-center mb-12">Why CodePath?</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature, index) => (
              <div key={index} className="bg-white p-6 rounded-xl border hover:shadow-lg transition-shadow">
                <div className="text-blue-600 mb-4">{feature.icon}</div>
                <h3 className="text-xl font-bold mb-2">{feature.title}</h3>
                <p className="text-gray-600">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Skill Tree Preview */}
      <section className="py-16">
        <div className="container mx-auto px-4 max-w-6xl">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4">Learn Like a Game 🎮</h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              Unlock skills, earn XP, and track your progress with our interactive skill tree system.
            </p>
          </div>
          <SkillTree />
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold mb-6">Ready to Level Up?</h2>
          <p className="text-gray-600 mb-8 max-w-2xl mx-auto">
            Join thousands of developers who are accelerating their careers with CodePath.
          </p>
          <Link
            href="/signup"
            className="inline-flex items-center gap-2 px-8 py-3 text-lg font-semibold bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:opacity-90"
          >
            Get Started for Free
          </Link>
        </div>
      </section>
    </>
  )
}