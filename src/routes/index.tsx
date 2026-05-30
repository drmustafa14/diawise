import { createFileRoute, Link, useNavigate } from '@tanstack/react-router'
import { useState, useEffect } from 'react'
import { useAuth } from '../components/AuthContext'
import { 
  Heart, 
  Activity, 
  MessageSquare, 
  Utensils, 
  BookOpen, 
  Bell, 
  ChevronRight, 
  Check, 
  HelpCircle,
  Users,
  Shield,
  ArrowRight,
  TrendingUp,
  Award,
  Globe
} from 'lucide-react'

export const Route = createFileRoute('/')({
  component: LandingPage,
})

function LandingPage() {
  const { user, profile } = useAuth()
  const navigate = useNavigate()
  const [faqOpen, setFaqOpen] = useState<Record<number, boolean>>({})

  // If user is already logged in, redirect to dashboard automatically
  useEffect(() => {
    if (user && profile) {
      navigate({ to: '/dashboard' })
    }
  }, [user, profile])

  const toggleFaq = (index: number) => {
    setFaqOpen(prev => ({ ...prev, [index]: !prev[index] }))
  }

  const features = [
    {
      title: 'Empathic AI Diabetes Coach',
      description: 'Interact with an evidence-based clinical intelligence companion that answers dietary questions, explains glucose trends, and offers personalized tips based on major guidelines.',
      icon: MessageSquare,
      color: 'text-teal-600 bg-teal-50',
    },
    {
      title: 'Multi-Type Specialized Profiles',
      description: 'Tailored modules for Prediabetes, Type 1, Type 2, and Gestational Diabetes, adjusting tracking metrics and educational goals to fit your precise needs.',
      icon: Heart,
      color: 'text-rose-600 bg-rose-50',
    },
    {
      title: 'Intelligent Glucose Logs',
      description: 'Easily track fasting, pre-meal, post-meal, and bedtime readings with beautiful analytical trend charts, automated averages, and glycemic indicators.',
      icon: Activity,
      color: 'text-blue-600 bg-blue-50',
    },
    {
      title: 'South Asian & Middle Eastern Food Database',
      description: 'Browse Glycemic Index (GI), carbs, calories, and macronutrient data for cultural food items like Chapati, Roti, Biryani, Nihari, and Dates.',
      icon: Utensils,
      color: 'text-amber-600 bg-amber-50',
    },
    {
      title: 'Active Smart Reminders',
      description: 'Never miss an insulin dose, oral medication, glucose check, or clinical appointment with robust, customizable reminder systems directly on your main dashboard.',
      icon: Bell,
      color: 'text-indigo-600 bg-indigo-50',
    },
    {
      title: 'Curated Education Library',
      description: 'Browse articles written by medical professionals, customized by diabetes category, covering nutrition, insulin adjustment, exercise science, and complications.',
      icon: BookOpen,
      color: 'text-emerald-600 bg-emerald-50',
    },
  ]

  const testimonials = [
    {
      quote: "DiaWise AI reversed my prediabetes! The AI Coach explained the Glycemic Index of rotis and chapatis, which allowed me to keep my cultural diet while losing 8kg and lowering my HbA1c to 5.4%.",
      author: "Farhan Malik",
      type: "Prediabetes (Reversed)",
      location: "Lahore, Pakistan",
    },
    {
      quote: "As a Type 1 Diabetic, carb counting is exhausting. Having DiaWise AI analyze my glucose trend charts alongside my insulin logs has made my endocrinologist visits so much more productive.",
      author: "Amina Al-Mansoor",
      type: "Type 1 Diabetes",
      location: "Dubai, UAE",
    },
    {
      quote: "Managing Gestational Diabetes during my first pregnancy was terrifying. DiaWise's clean tracking system and gentle, professional reminders kept me on target. My baby was born completely healthy!",
      author: "Sarah Jenkins",
      type: "Gestational Diabetes",
      location: "London, UK",
    },
  ]

  const pricingPlans = [
    {
      name: 'DiaWise Starter',
      price: 'Free',
      description: 'Essential tracking and education for a healthy routine.',
      features: [
        'Complete glucose & weight logging',
        'Basic weekly glucose trends',
        'Food database search (Western diets)',
        'Up to 3 active medical reminders',
        'Access to standard articles',
      ],
      cta: 'Start Free Today',
      popular: false,
    },
    {
      name: 'DiaWise Pro Care',
      price: '$9.99',
      period: '/month',
      description: 'The complete AI-powered clinical companion.',
      features: [
        'Everything in Starter',
        'Unlimited AI Diabetes Coach interactions',
        'Full South Asian, Middle Eastern & Global food database',
        'Deep monthly analytics & estimated HbA1c calculators',
        'Unlimited medication alarms and reminders',
        'Bookmark articles & tracking reading progress',
      ],
      cta: 'Start 14-Day Free Trial',
      popular: true,
    },
    {
      name: 'DiaWise Clinic',
      price: '$29.99',
      period: '/month',
      description: 'Ultimate medical-grade analytics for clinics & families.',
      features: [
        'Everything in Pro Care',
        'Doctor & Dietitian exportable reports (PDF/Excel)',
        'Smart glucometer & CGM data integration ready',
        'Urdu and Arabic language support',
        'Up to 5 caregiver/family shared accounts',
        'Ramadan-mode fasting scheduler and tips',
      ],
      cta: 'Contact Clinical Sales',
      popular: false,
    },
  ]

  const faqs = [
    {
      q: "Can the DiaWise AI Coach diagnose my condition or change my doses?",
      a: "No. DiaWise AI is an educational platform. The AI Coach provides evidence-based, clinical information from major global guidelines (such as the ADA), but it never diagnoses conditions, prescribes medications, or replaces the clinical judgment of your endocrinologist or primary care team."
    },
    {
      q: "Is DiaWise AI optimized for Pakistani, Indian, and Middle Eastern foods?",
      a: "Yes! Traditional South Asian and Middle Eastern diets are heavily rich in glycemic-heavy carbohydrates (roti, rice, dates, biryani). DiaWise AI is specifically built with a specialized food database to help you understand the Glycemic Index (GI) and glycemic load of these items and suggest smart substitutions."
    },
    {
      q: "Is my medical data secure and private?",
      a: "Absolutely. We understand the sensitivity of health-related data. DiaWise AI uses secure Netlify Database hosting and encrypted sessions. Your data is strictly used to compile personal trends and context for your AI Coach, and is never shared or sold to third-party advertisers."
    },
    {
      q: "How does the estimated HbA1c calculation work?",
      a: "DiaWise AI analyzes your glucose logs over a 30-day, 60-day, or 90-day period. Using standardized clinical formulas (such as the ADAG formula), we translate your average blood sugar reading into an Estimated Average Glucose (eAG) and approximate your HbA1c value to help you prepare for lab visits."
    }
  ]

  return (
    <div className="bg-slate-50 min-h-screen">
      {/* Landing Navbar */}
      <header className="sticky top-0 bg-white/80 backdrop-blur-md border-b border-slate-100 py-4 px-6 flex items-center justify-between z-30 max-w-7xl mx-auto rounded-b-2xl shadow-sm">
        <div className="flex items-center gap-2">
          <Heart className="w-6 h-6 fill-teal-500 text-teal-600 animate-pulse" />
          <span className="font-bold text-xl text-slate-800">DiaWise <span className="text-xs bg-teal-100 text-teal-800 px-1.5 py-0.5 rounded">AI</span></span>
        </div>
        <div className="flex items-center gap-4">
          <Link to="/auth" className="text-sm font-semibold text-slate-600 hover:text-slate-900 transition-colors">
            Sign In
          </Link>
          <Link to="/auth" className="bg-teal-600 text-white px-4 py-2 rounded-xl text-sm font-semibold hover:bg-teal-700 shadow-md shadow-teal-100 transition-colors">
            Get Started
          </Link>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative px-6 pt-16 pb-20 max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        <div className="lg:col-span-7 space-y-6">
          <span className="inline-flex items-center gap-1.5 bg-teal-50 text-teal-800 px-3 py-1 rounded-full text-xs font-semibold tracking-wider uppercase border border-teal-100">
            <Sparkles className="w-3.5 h-3.5" /> Next-Gen Diabetes Intelligence
          </span>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-slate-900 leading-tight">
            Managing diabetes, <span className="text-transparent bg-clip-text bg-gradient-to-r from-teal-600 to-emerald-600">empowered by AI.</span>
          </h1>
          <p className="text-lg text-slate-500 leading-relaxed max-w-2xl">
            Meet DiaWise AI, a mobile-first, evidence-based tracking and coaching platform designed for Prediabetes, Type 1, Type 2, and Gestational Diabetes. Tailored with specialized cultural food insights for Pakistan, India, the Middle East, and Western lifestyles.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 pt-2">
            <Link to="/auth" className="flex items-center justify-center gap-2 bg-teal-600 text-white px-6 py-3.5 rounded-2xl font-bold hover:bg-teal-700 shadow-lg shadow-teal-100 transition-transform active:scale-98">
              <span>Create Your Free Account</span>
              <ArrowRight className="w-5 h-5" />
            </Link>
            <a href="#features" className="flex items-center justify-center gap-2 bg-white text-slate-700 border border-slate-200 px-6 py-3.5 rounded-2xl font-semibold hover:bg-slate-50 transition-colors">
              <span>Explore Features</span>
            </a>
          </div>
          <div className="flex items-center gap-6 pt-4 border-t border-slate-100 max-w-lg">
            <div className="flex items-center gap-2">
              <Shield className="w-5 h-5 text-teal-600" />
              <span className="text-xs text-slate-500 font-medium">HIPAA-Grade Security Ready</span>
            </div>
            <div className="flex items-center gap-2">
              <Award className="w-5 h-5 text-teal-600" />
              <span className="text-xs text-slate-500 font-medium">Evidence-Based Medicine</span>
            </div>
          </div>
        </div>

        {/* Visual Graphic Representation */}
        <div className="lg:col-span-5 relative flex justify-center">
          <div className="absolute -inset-4 bg-gradient-to-tr from-teal-50 to-emerald-50 rounded-3xl -rotate-3 -z-10"></div>
          <div className="w-full max-w-sm bg-white rounded-3xl shadow-xl border border-slate-100 p-6 space-y-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-teal-500 flex items-center justify-center text-white">
                  <Activity className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="font-bold text-slate-800 text-sm">Today's Trends</h4>
                  <p className="text-[10px] text-slate-400">Synced 2m ago</p>
                </div>
              </div>
              <span className="bg-emerald-100 text-emerald-800 text-[10px] px-2 py-0.5 rounded-full font-bold">Stable</span>
            </div>

            {/* Glucose circle */}
            <div className="flex flex-col items-center justify-center bg-slate-50 rounded-2xl py-6 border border-slate-100">
              <span className="text-sm text-slate-400 font-semibold uppercase tracking-wider">Last Glucose Log</span>
              <h2 className="text-4xl font-extrabold text-teal-600 mt-1">104 <span className="text-sm font-normal text-slate-400">mg/dL</span></h2>
              <span className="bg-teal-100 text-teal-800 text-[10px] px-2 py-0.5 rounded mt-2 font-semibold">Fasting • 8:15 AM</span>
            </div>

            {/* Coach interactive display */}
            <div className="space-y-3">
              <div className="flex items-start gap-2.5">
                <div className="w-6 h-6 rounded-full bg-slate-100 text-slate-600 flex items-center justify-center font-bold text-xs">U</div>
                <div className="bg-slate-100 text-slate-700 text-xs px-3 py-2 rounded-2xl rounded-tl-none max-w-[85%]">
                  Can I eat whole-wheat chapati?
                </div>
              </div>
              <div className="flex items-start gap-2.5 justify-end">
                <div className="bg-teal-600 text-white text-xs px-3 py-2 rounded-2xl rounded-tr-none max-w-[85%] space-y-1 shadow-md">
                  <p className="font-semibold flex items-center gap-1"><Sparkles className="w-3 h-3" /> DiaWise AI Coach</p>
                  <p>Yes, whole-wheat chapati is an excellent source of complex fiber! However, portion control is key. Pair 1-2 chapatis with protein (like lentils/daal or lean chicken chicken) to slow glucose absorption.</p>
                </div>
                <div className="w-6 h-6 rounded-full bg-teal-500 text-white flex items-center justify-center font-bold text-xs">AI</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Proof */}
      <section className="bg-teal-800 text-white py-12 px-6">
        <div className="max-w-7xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          <div className="space-y-1">
            <h2 className="text-3xl sm:text-4xl font-extrabold">92%</h2>
            <p className="text-xs sm:text-sm text-teal-100 font-medium">Of prediabetes users reversed progression</p>
          </div>
          <div className="space-y-1">
            <h2 className="text-3xl sm:text-4xl font-extrabold">-1.2%</h2>
            <p className="text-xs sm:text-sm text-teal-100 font-medium">Average HbA1c reduction in 3 months</p>
          </div>
          <div className="space-y-1">
            <h2 className="text-3xl sm:text-4xl font-extrabold">100+</h2>
            <p className="text-xs sm:text-sm text-teal-100 font-medium">Traditional South Asian dishes mapped</p>
          </div>
          <div className="space-y-1">
            <h2 className="text-3xl sm:text-4xl font-extrabold">24/7</h2>
            <p className="text-xs sm:text-sm text-teal-100 font-medium">Empathetic AI medical coaching access</p>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="px-6 py-20 max-w-7xl mx-auto space-y-12">
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900">
            A comprehensive, modular clinical platform.
          </h2>
          <p className="text-slate-500 leading-relaxed">
            DiaWise AI combines clinical grade health tracking with empathetic Artificial Intelligence to provide 360-degree support right on your phone.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, i) => (
            <div key={i} className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm hover:shadow-md transition-shadow space-y-4">
              <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${feature.color}`}>
                <feature.icon className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-slate-800">{feature.title}</h3>
              <p className="text-sm text-slate-500 leading-relaxed">{feature.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Testimonials */}
      <section className="bg-slate-100/80 py-20 px-6">
        <div className="max-w-7xl mx-auto space-y-12">
          <div className="text-center max-w-3xl mx-auto space-y-4">
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900">
              Trusted by patients worldwide.
            </h2>
            <p className="text-slate-500 leading-relaxed">
              Real stories from individuals managing Prediabetes, Type 1, Type 2, and Gestational Diabetes.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {testimonials.map((test, i) => (
              <div key={i} className="bg-white rounded-3xl p-8 border border-slate-50 shadow-sm flex flex-col justify-between">
                <p className="text-slate-600 italic text-sm leading-relaxed mb-6">
                  "{test.quote}"
                </p>
                <div>
                  <h4 className="font-bold text-slate-800">{test.author}</h4>
                  <div className="flex items-center justify-between text-xs text-slate-400 mt-1">
                    <span className="font-semibold text-teal-600 bg-teal-50 px-2 py-0.5 rounded-full">{test.type}</span>
                    <span>{test.location}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section className="py-20 px-6 max-w-7xl mx-auto space-y-12">
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900">
            Transparent pricing built for impact.
          </h2>
          <p className="text-slate-500 leading-relaxed">
            Whether you want standard clinical logging or a full-time AI-powered endocrine coach, we have a plan to meet you where you are.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-stretch">
          {pricingPlans.map((plan, i) => (
            <div key={i} className={`bg-white rounded-3xl p-8 border flex flex-col justify-between relative ${
              plan.popular ? 'border-teal-500 ring-4 ring-teal-500/10' : 'border-slate-100'
            }`}>
              {plan.popular && (
                <span className="absolute top-0 right-1/2 translate-x-1/2 -translate-y-1/2 bg-teal-600 text-white text-xs px-4 py-1 rounded-full font-bold uppercase tracking-wider">
                  Most Popular
                </span>
              )}
              <div className="space-y-6">
                <div>
                  <h3 className="text-xl font-extrabold text-slate-800">{plan.name}</h3>
                  <div className="flex items-baseline mt-2">
                    <span className="text-4xl font-black text-slate-900">{plan.price}</span>
                    {plan.period && <span className="text-slate-400 text-sm font-semibold">{plan.period}</span>}
                  </div>
                  <p className="text-sm text-slate-400 mt-1">{plan.description}</p>
                </div>

                <div className="border-t border-slate-100 pt-6">
                  <ul className="space-y-3.5">
                    {plan.features.map((feat, fIdx) => (
                      <li key={fIdx} className="flex items-start gap-2.5 text-xs text-slate-600 leading-relaxed">
                        <Check className="w-4 h-4 text-teal-600 shrink-0 mt-0.5" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="pt-8 mt-6">
                <Link to="/auth" className={`w-full flex items-center justify-center py-3 px-4 rounded-xl font-bold text-sm transition-transform active:scale-98 ${
                  plan.popular 
                    ? 'bg-teal-600 text-white hover:bg-teal-700 shadow-lg shadow-teal-100' 
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}>
                  {plan.cta}
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* FAQ Section */}
      <section className="bg-slate-50 py-20 px-6 border-t border-slate-100">
        <div className="max-w-4xl mx-auto space-y-12">
          <div className="text-center space-y-4">
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900">
              Frequently Asked Questions
            </h2>
            <p className="text-slate-500 leading-relaxed">
              Find answers to core clinical, dietary, and security questions.
            </p>
          </div>

          <div className="space-y-4">
            {faqs.map((faq, i) => (
              <div key={i} className="bg-white rounded-2xl border border-slate-100 overflow-hidden transition-all duration-300">
                <button
                  onClick={() => toggleFaq(i)}
                  className="w-full flex items-center justify-between p-6 font-bold text-slate-800 hover:bg-slate-50 text-left gap-4"
                >
                  <span className="flex items-center gap-3"><HelpCircle className="w-5 h-5 text-teal-600 shrink-0" /> {faq.q}</span>
                  <span className="text-slate-400 text-xl font-bold">{faqOpen[i] ? '−' : '+'}</span>
                </button>
                {faqOpen[i] && (
                  <div className="p-6 pt-0 border-t border-slate-50 text-sm text-slate-500 leading-relaxed bg-slate-50/50">
                    {faq.a}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="bg-teal-950 text-white py-20 px-6 text-center space-y-6 relative overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-teal-800/10 rounded-full blur-3xl -z-10"></div>
        <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold max-w-2xl mx-auto leading-tight">
          Take control of your health with intelligent support.
        </h2>
        <p className="text-teal-200 text-base max-w-lg mx-auto leading-relaxed">
          Create an account in 60 seconds. Set your target metrics, start tracking, and chat with your full-time clinical AI educator immediately.
        </p>
        <div className="pt-4">
          <Link to="/auth" className="inline-flex items-center gap-2 bg-teal-500 text-white px-8 py-4 rounded-2xl font-bold hover:bg-teal-600 shadow-xl shadow-teal-900/30 transition-transform active:scale-98">
            <span>Get Started for Free</span>
            <ArrowRight className="w-5 h-5" />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-100 py-12 px-6 text-center max-w-7xl mx-auto text-slate-400 text-xs space-y-4">
        <div className="flex items-center justify-center gap-2 font-bold text-sm text-slate-800">
          <Heart className="w-5 h-5 fill-teal-500 text-teal-600" />
          <span>DiaWise AI</span>
        </div>
        <p className="max-w-xl mx-auto leading-relaxed">
          DiaWise AI is a support and educational application designed to aid patients in managing glucose, weight, and clinical records. It is not an alternative to licensed clinical care.
        </p>
        <p className="pt-4 text-[10px]">
          © 2026 DiaWise AI Inc. All rights reserved. Deployed securely on Netlify.
        </p>
      </footer>
    </div>
  )
}
