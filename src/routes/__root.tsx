import { HeadContent, Scripts, createRootRoute, Outlet, Link, useRouterState, useNavigate } from '@tanstack/react-router'
import React, { useState, useEffect } from 'react'
import { AuthProvider, useAuth } from '../components/AuthContext'
import { 
  Activity, 
  Heart, 
  Clipboard, 
  MessageSquare, 
  Utensils, 
  BookOpen, 
  Bell, 
  Settings, 
  ShieldAlert, 
  User, 
  LogOut, 
  Menu, 
  X,
  Sparkles,
  Calendar,
  CheckSquare
} from 'lucide-react'
import '../styles.css'

export const Route = createRootRoute({
  head: () => ({
    meta: [
      {
        charSet: 'utf-8',
      },
      {
        name: 'viewport',
        content: 'width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover',
      },
      {
        title: 'DiaWise AI - Intelligent Diabetes Management & Coaching',
      },
      {
        name: 'theme-color',
        content: '#0d9488'
      },
      {
        name: 'description',
        content: 'Empathetic, evidence-based AI-powered diabetes management, tracking, and education for Prediabetes, Type 1, Type 2, and Gestational Diabetes.'
      }
    ],
    links: [
      {
        rel: 'manifest',
        href: '/manifest.json'
      },
      {
        rel: 'apple-touch-icon',
        href: '/icon-192.png'
      }
    ]
  }),
  shellComponent: RootDocument,
})

function RootDocument({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="h-full">
      <head>
        <HeadContent />
      </head>
      <body className="h-full bg-slate-50 text-slate-800 antialiased overflow-x-hidden">
        <AuthProvider>
          <AppShell>
            {children}
          </AppShell>
        </AuthProvider>
        <Scripts />
      </body>
    </html>
  )
}

function AppShell({ children }: { children: React.ReactNode }) {
  const { user, profile, loading, onboardingRequired, handleLogout, isAdmin } = useAuth()
  const routerState = useRouterState()
  const navigate = useNavigate()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const currentPath = routerState.location.pathname

  // Redirect to onboarding if required and user is logged in
  useEffect(() => {
    if (user && onboardingRequired && currentPath !== '/onboarding') {
      navigate({ to: '/onboarding' })
    }
  }, [user, onboardingRequired, currentPath])

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-slate-50">
        <div className="relative flex items-center justify-center">
          <div className="w-16 h-16 border-4 border-teal-200 border-t-teal-600 rounded-full animate-spin"></div>
          <Heart className="w-6 h-6 text-teal-600 absolute animate-pulse" />
        </div>
        <h2 className="mt-4 text-xl font-semibold text-slate-700">DiaWise AI</h2>
        <p className="mt-1 text-sm text-slate-400">Loading clinical workspace...</p>
      </div>
    )
  }

  // If not logged in, we let the route render directly (e.g. landing page / or /auth)
  const isAuthPage = currentPath === '/auth' || currentPath === '/'
  if (!user || isAuthPage) {
    return <>{children}</>
  }

  // Navigation Links
  const navItems = [
    { label: 'Dashboard', to: '/dashboard', icon: Activity },
    { label: 'Glucose', to: '/glucose', icon: Heart },
    { label: 'Weight & BMI', to: '/weight', icon: Clipboard },
    { label: 'Medications', to: '/medications', icon: Calendar },
    { label: 'AI Coach', to: '/coach', icon: MessageSquare, highlight: true },
    { label: 'Food Library', to: '/food', icon: Utensils },
    { label: 'Education', to: '/education', icon: BookOpen },
    { label: 'Reminders', to: '/reminders', icon: Bell },
    { label: 'Settings', to: '/settings', icon: Settings },
  ]

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex md:flex-col md:w-64 bg-white border-r border-slate-100 flex-shrink-0">
        {/* Sidebar Header */}
        <div className="h-16 flex items-center justify-between px-6 border-b border-slate-50">
          <Link to="/dashboard" className="flex items-center gap-2 font-bold text-xl text-teal-700">
            <Heart className="w-6 h-6 fill-teal-500 text-teal-600" />
            <span>DiaWise <span className="text-xs bg-teal-100 text-teal-800 px-1.5 py-0.5 rounded font-normal">AI</span></span>
          </Link>
        </div>

        {/* Sidebar Body */}
        <nav className="flex-1 overflow-y-auto px-4 py-4 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon
            const isActive = currentPath === item.to
            return (
              <Link
                key={item.label}
                to={item.to}
                onClick={() => setMobileMenuOpen(false)}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                  isActive
                    ? item.highlight
                      ? 'bg-teal-600 text-white shadow-md shadow-teal-100'
                      : 'bg-teal-50 text-teal-700'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <Icon className={`w-5 h-5 ${isActive ? '' : 'text-slate-400'}`} />
                <span>{item.label}</span>
                {item.highlight && !isActive && (
                  <span className="ml-auto bg-teal-100 text-teal-800 text-[10px] px-1.5 py-0.5 rounded-full font-bold uppercase tracking-wider">AI</span>
                )}
              </Link>
            )
          })}

          {isAdmin && (
            <Link
              to="/admin"
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                currentPath === '/admin'
                  ? 'bg-red-50 text-red-700'
                  : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              <ShieldAlert className="w-5 h-5 text-red-500" />
              <span>Admin Panel</span>
            </Link>
          )}
        </nav>

        {/* Sidebar Footer */}
        <div className="p-4 border-t border-slate-50">
          <div className="flex items-center gap-3 px-2 py-1 mb-3">
            <div className="w-9 h-9 rounded-full bg-teal-100 text-teal-700 flex items-center justify-center font-bold">
              {profile?.fullName?.[0]?.toUpperCase() || user?.email?.[0]?.toUpperCase() || 'U'}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-slate-800 truncate">{profile?.fullName || 'DiaWise User'}</p>
              <p className="text-xs text-slate-400 truncate">{profile?.diabetesType || 'Diabetes Management'}</p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-red-600 hover:bg-red-50 transition-colors"
          >
            <LogOut className="w-5 h-5 text-red-400" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex flex-col flex-1 h-screen overflow-hidden">
        {/* Top Navbar */}
        <header className="h-16 bg-white border-b border-slate-100 flex items-center justify-between px-6 z-10 flex-shrink-0">
          {/* Mobile Menu Button */}
          <button
            onClick={() => setMobileMenuOpen(true)}
            className="md:hidden p-1.5 text-slate-500 hover:bg-slate-100 rounded-lg transition-colors"
          >
            <Menu className="w-6 h-6" />
          </button>

          {/* Page Title Context for Mobile */}
          <div className="md:hidden flex items-center gap-2">
            <Heart className="w-5 h-5 text-teal-600 fill-teal-400 animate-pulse" />
            <span className="font-bold text-lg text-slate-800">DiaWise</span>
          </div>

          <div className="hidden md:flex items-center gap-4 text-sm text-slate-500">
            <span className="flex items-center gap-1 bg-emerald-50 text-emerald-700 px-2.5 py-1 rounded-full text-xs font-semibold">
              <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-ping"></span>
              Secure Healthcare Workspace
            </span>
          </div>

          {/* User profile actions */}
          <div className="flex items-center gap-4">
            <Link to="/reminders" className="relative p-1.5 text-slate-500 hover:bg-slate-50 rounded-full transition-colors">
              <Bell className="w-5 h-5" />
              <span className="absolute top-1 right-1 w-2 h-2 bg-teal-500 rounded-full"></span>
            </Link>
            <Link to="/settings" className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-teal-600 text-white flex items-center justify-center font-bold text-sm">
                {profile?.fullName?.[0]?.toUpperCase() || user?.email?.[0]?.toUpperCase() || 'U'}
              </div>
            </Link>
          </div>
        </header>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-40 md:hidden flex">
            {/* Overlay */}
            <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={() => setMobileMenuOpen(false)}></div>
            
            {/* Drawer */}
            <div className="relative flex flex-col w-4/5 max-w-sm bg-white h-full shadow-2xl">
              <div className="h-16 flex items-center justify-between px-6 border-b border-slate-50">
                <div className="flex items-center gap-2 font-bold text-xl text-teal-700">
                  <Heart className="w-6 h-6 fill-teal-500 text-teal-600" />
                  <span>DiaWise AI</span>
                </div>
                <button
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-1.5 text-slate-500 hover:bg-slate-100 rounded-lg transition-colors"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              <nav className="flex-1 overflow-y-auto px-4 py-6 space-y-1.5">
                {navItems.map((item) => {
                  const Icon = item.icon
                  const isActive = currentPath === item.to
                  return (
                    <Link
                      key={item.label}
                      to={item.to}
                      onClick={() => setMobileMenuOpen(false)}
                      className={`flex items-center gap-3 px-4 py-3 rounded-xl text-base font-semibold transition-colors ${
                        isActive
                          ? 'bg-teal-600 text-white'
                          : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                      }`}
                    >
                      <Icon className="w-5 h-5" />
                      <span>{item.label}</span>
                    </Link>
                  )
                })}
              </nav>

              <div className="p-4 border-t border-slate-50 bg-slate-50">
                <button
                  onClick={() => {
                    setMobileMenuOpen(false)
                    handleLogout()
                  }}
                  className="w-full flex items-center justify-center gap-3 px-4 py-3 rounded-xl text-base font-semibold text-red-600 bg-white border border-red-100 shadow-sm hover:bg-red-50 transition-colors"
                >
                  <LogOut className="w-5 h-5" />
                  <span>Sign Out</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Scrollable Content Shell */}
        <main className="flex-1 overflow-y-auto pb-20 md:pb-6 focus:outline-none">
          {children}
        </main>

        {/* Mobile Bottom Navigation Bar */}
        <div className="fixed bottom-0 left-0 right-0 h-16 bg-white border-t border-slate-100 flex md:hidden items-center justify-around px-2 z-20 pb-safe shadow-[0_-4px_12px_rgba(0,0,0,0.03)]">
          <Link
            to="/dashboard"
            className={`flex flex-col items-center justify-center w-12 h-12 rounded-lg transition-colors ${
              currentPath === '/dashboard' ? 'text-teal-600' : 'text-slate-400'
            }`}
          >
            <Activity className="w-5 h-5" />
            <span className="text-[10px] mt-1 font-semibold">Home</span>
          </Link>
          <Link
            to="/glucose"
            className={`flex flex-col items-center justify-center w-12 h-12 rounded-lg transition-colors ${
              currentPath === '/glucose' ? 'text-teal-600' : 'text-slate-400'
            }`}
          >
            <Heart className="w-5 h-5" />
            <span className="text-[10px] mt-1 font-semibold">Glucose</span>
          </Link>
          <Link
            to="/coach"
            className={`relative flex flex-col items-center justify-center w-12 h-12 rounded-full bg-teal-600 text-white shadow-lg shadow-teal-200 -translate-y-4 border-4 border-slate-50 transition-transform active:scale-95`}
          >
            <MessageSquare className="w-5 h-5" />
            <span className="absolute -bottom-5 text-[10px] text-teal-700 font-bold">Coach</span>
          </Link>
          <Link
            to="/education"
            className={`flex flex-col items-center justify-center w-12 h-12 rounded-lg transition-colors ${
              currentPath === '/education' ? 'text-teal-600' : 'text-slate-400'
            }`}
          >
            <BookOpen className="w-5 h-5" />
            <span className="text-[10px] mt-1 font-semibold">Learn</span>
          </Link>
          <button
            onClick={() => setMobileMenuOpen(true)}
            className="flex flex-col items-center justify-center w-12 h-12 text-slate-400 hover:text-slate-600 rounded-lg transition-colors"
          >
            <Menu className="w-5 h-5" />
            <span className="text-[10px] mt-1 font-semibold">More</span>
          </button>
        </div>
      </div>
    </div>
  )
}
