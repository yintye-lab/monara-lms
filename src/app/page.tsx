import Link from "next/link";
import {
  GraduationCap,
  Video,
  BookOpen,
  Users,
  ClipboardList,
  BarChart3,
  ArrowRight,
  Shield,
  Zap,
  Globe,
} from "lucide-react";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <header className="border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-indigo-600 to-purple-600 rounded-xl flex items-center justify-center">
              <GraduationCap className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-900">Monara LMS</h1>
              <p className="text-[10px] text-gray-500 -mt-0.5">Learning Management System</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <Link
              href="/login"
              className="text-sm font-medium text-gray-600 hover:text-gray-900 transition-colors"
            >
              Sign In
            </Link>
            <Link
              href="/register"
              className="bg-indigo-600 text-white px-5 py-2.5 rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors"
            >
              Get Started
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-indigo-50 via-white to-purple-50" />
        <div className="relative max-w-7xl mx-auto px-6 py-24 lg:py-32">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 bg-indigo-100 text-indigo-700 rounded-full px-4 py-1.5 text-sm font-medium mb-6">
              <Video className="w-4 h-4" />
              Powered by Monara Video Engine
            </div>
            <h1 className="text-5xl lg:text-6xl font-bold text-gray-900 mb-6 leading-tight">
              Professional Learning
              <span className="bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
                {" "}Management System
              </span>
            </h1>
            <p className="text-xl text-gray-600 mb-8 leading-relaxed">
              A comprehensive platform for large education institutions featuring live
              interactive video classes, course management, assignments, grading, and
              real-time collaboration. Built with the open-source Monara video engine.
            </p>
            <div className="flex items-center gap-4">
              <Link
                href="/register"
                className="bg-indigo-600 text-white px-8 py-3.5 rounded-xl text-base font-medium hover:bg-indigo-700 transition-colors inline-flex items-center gap-2"
              >
                Start Learning <ArrowRight className="w-5 h-5" />
              </Link>
              <Link
                href="/login"
                className="border border-gray-300 text-gray-700 px-8 py-3.5 rounded-xl text-base font-medium hover:bg-gray-50 transition-colors"
              >
                Sign In
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Everything You Need for Modern Education
            </h2>
            <p className="text-lg text-gray-500 max-w-2xl mx-auto">
              Monara LMS provides a complete suite of tools for teachers and students
              to create engaging learning experiences.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              {
                icon: Video,
                title: "Monara Live Video Classes",
                description:
                  "Interactive live video sessions with real-time chat, screen sharing, and recording. Powered by the open-source Monara video engine.",
                color: "from-red-500 to-pink-500",
              },
              {
                icon: BookOpen,
                title: "Course Management",
                description:
                  "Create and organize courses with lessons, materials, and structured learning paths. Support for multiple categories and levels.",
                color: "from-blue-500 to-indigo-500",
              },
              {
                icon: ClipboardList,
                title: "Assignments & Grading",
                description:
                  "Create assignments, receive submissions, and grade with detailed feedback. Automatic notifications keep everyone informed.",
                color: "from-amber-500 to-orange-500",
              },
              {
                icon: Users,
                title: "User Management",
                description:
                  "Multi-role support with Admin, Teacher, and Student accounts. Enrollment management and progress tracking.",
                color: "from-emerald-500 to-teal-500",
              },
              {
                icon: BarChart3,
                title: "Dashboard & Analytics",
                description:
                  "Comprehensive dashboards with role-specific views. Track courses, attendance, grades, and overall platform metrics.",
                color: "from-purple-500 to-violet-500",
              },
              {
                icon: Globe,
                title: "Open Source Video",
                description:
                  "Built on open-source video technology ensuring no vendor lock-in. Full WebRTC support for low-latency communication.",
                color: "from-cyan-500 to-blue-500",
              },
            ].map((feature) => (
              <div
                key={feature.title}
                className="group p-6 rounded-2xl border border-gray-200 hover:border-indigo-200 hover:shadow-lg transition-all"
              >
                <div
                  className={`w-12 h-12 bg-gradient-to-br ${feature.color} rounded-xl flex items-center justify-center mb-4`}
                >
                  <feature.icon className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">{feature.title}</h3>
                <p className="text-gray-500 text-sm leading-relaxed">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-16 bg-gradient-to-br from-indigo-600 to-purple-700">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              { label: "Active Courses", value: "100+" },
              { label: "Live Classes/Month", value: "500+" },
              { label: "Students Supported", value: "10,000+" },
              { label: "Video Hours", value: "1,000+" },
            ].map((stat) => (
              <div key={stat.label} className="text-center">
                <p className="text-4xl font-bold text-white mb-1">{stat.value}</p>
                <p className="text-indigo-200">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Tech */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-12">
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Built with Modern Technology</h2>
            <p className="text-gray-500">Enterprise-grade architecture for reliable education delivery</p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-6">
            {[
              { icon: Zap, label: "Next.js" },
              { icon: Shield, label: "Prisma ORM" },
              { icon: Video, label: "Monara Engine" },
              { icon: Globe, label: "WebRTC" },
              { icon: Users, label: "NextAuth" },
            ].map((tech) => (
              <div key={tech.label} className="flex items-center gap-2 bg-white border border-gray-200 rounded-lg px-4 py-2.5">
                <tech.icon className="w-5 h-5 text-indigo-600" />
                <span className="text-sm font-medium text-gray-700">{tech.label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 border-t border-gray-200">
        <div className="max-w-7xl mx-auto px-6 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 bg-gradient-to-br from-indigo-600 to-purple-600 rounded-lg flex items-center justify-center">
              <GraduationCap className="w-4 h-4 text-white" />
            </div>
            <span className="text-sm font-medium text-gray-700">Monara LMS</span>
          </div>
          <p className="text-sm text-gray-400">
            Open-source learning platform with Monara Video Engine
          </p>
        </div>
      </footer>
    </div>
  );
}
