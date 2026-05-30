import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useState, useEffect } from 'react'
import { useAuth } from '../components/AuthContext'
import { getAdminStats, createArticle, deleteArticle } from '../server/actions.js'
import { ShieldAlert, Users, Heart, Clipboard, BookOpen, Plus, Trash2, Calendar, AlertCircle } from 'lucide-react'

export const Route = createFileRoute('/admin')({
  component: AdminPanel,
})

function AdminPanel() {
  const { user, isAdmin } = useAuth()
  const navigate = useNavigate()

  // Guard: Admin role only!
  useEffect(() => {
    if (!user) {
      navigate({ to: '/auth' })
    } else if (!isAdmin) {
      navigate({ to: '/dashboard' })
    }
  }, [user, isAdmin])

  const [stats, setStats] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  // New Article Form
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [category, setCategory] = useState('Prediabetes')
  const [author, setAuthor] = useState('Dr. DiaWise AI')
  const [successMsg, setSuccessMsg] = useState('')

  const fetchStats = async () => {
    try {
      const s = await getAdminStats()
      setStats(s)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchStats()
  }, [])

  const handleSubmitArticle = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!title || !content) return
    try {
      await createArticle({
        data: {
          title,
          content,
          category,
          author
        }
      })
      setTitle('')
      setContent('')
      setSuccessMsg('Educational article successfully added!')
      await fetchStats()
      setTimeout(() => setSuccessMsg(''), 3000)
    } catch (err) {
      console.error(err)
    }
  }

  const handleDeleteArticle = async (id: number) => {
    if (!confirm("Are you sure you want to delete this educational article from the live database?")) return
    try {
      await deleteArticle({ data: { id } })
      await fetchStats()
    } catch (err) {
      console.error(err)
    }
  }

  if (loading || !stats) {
    return (
      <div className="p-8 text-center text-slate-400">Loading clinical administration logs...</div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Module Title */}
      <div className="space-y-1">
        <h1 className="text-2xl font-black text-slate-800 flex items-center gap-2">
          <ShieldAlert className="w-6 h-6 text-red-500" />
          Platform Administration
        </h1>
        <p className="text-sm text-slate-400 font-medium text-slate-500">Secure clinical workspace for audit logging, content moderation, and metrics aggregation.</p>
      </div>

      {/* Metrics Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="bg-white rounded-3xl p-5 border border-slate-100 shadow-sm text-center">
          <Users className="w-5 h-5 text-teal-600 mx-auto mb-1" />
          <p className="text-[10px] font-bold text-slate-400 uppercase">Total Users</p>
          <h2 className="text-2xl font-black text-slate-800 mt-1">{stats.usersCount}</h2>
        </div>
        <div className="bg-white rounded-3xl p-5 border border-slate-100 shadow-sm text-center">
          <Heart className="w-5 h-5 text-rose-500 mx-auto mb-1" />
          <p className="text-[10px] font-bold text-slate-400 uppercase">Glucose Logs</p>
          <h2 className="text-2xl font-black text-slate-800 mt-1">{stats.glucoseCount}</h2>
        </div>
        <div className="bg-white rounded-3xl p-5 border border-slate-100 shadow-sm text-center">
          <Clipboard className="w-5 h-5 text-blue-500 mx-auto mb-1" />
          <p className="text-[10px] font-bold text-slate-400 uppercase">Weight Logs</p>
          <h2 className="text-2xl font-black text-slate-800 mt-1">{stats.weightCount}</h2>
        </div>
        <div className="bg-white rounded-3xl p-5 border border-slate-100 shadow-sm text-center">
          <Calendar className="w-5 h-5 text-indigo-500 mx-auto mb-1" />
          <p className="text-[10px] font-bold text-slate-400 uppercase">Reminders</p>
          <h2 className="text-2xl font-black text-slate-800 mt-1">{stats.remindersCount}</h2>
        </div>
        <div className="bg-white rounded-3xl p-5 border border-slate-100 shadow-sm text-center col-span-2 lg:col-span-1">
          <BookOpen className="w-5 h-5 text-emerald-500 mx-auto mb-1" />
          <p className="text-[10px] font-bold text-slate-400 uppercase">Articles</p>
          <h2 className="text-2xl font-black text-slate-800 mt-1">{stats.articlesCount}</h2>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Article creation */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm space-y-4">
            <h3 className="font-bold text-slate-800 text-base">Write Clinical Article</h3>
            
            {successMsg && (
              <div className="p-3 bg-emerald-50 border border-emerald-100 text-emerald-800 text-xs rounded-xl flex items-center gap-1.5">
                <Check className="w-4 h-4 text-emerald-600" />
                <span>{successMsg}</span>
              </div>
            )}

            <form onSubmit={handleSubmitArticle} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wide">Article Title</label>
                <input
                  type="text"
                  placeholder="e.g. Navigating Carbohydrate Counting"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-xs font-bold focus:outline-none"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wide">Category</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-2 text-xs"
                  >
                    <option value="Prediabetes">Prediabetes</option>
                    <option value="Type 1 Diabetes">Type 1 Diabetes</option>
                    <option value="Type 2 Diabetes">Type 2 Diabetes</option>
                    <option value="Gestational Diabetes">Gestational Diabetes</option>
                    <option value="Nutrition">Nutrition</option>
                    <option value="Medications">Medications</option>
                    <option value="Exercise">Exercise</option>
                    <option value="Complications">Complications</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wide">Author</label>
                  <input
                    type="text"
                    value={author}
                    onChange={(e) => setAuthor(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-xs focus:outline-none"
                    required
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wide">Article Body (Markdown supported)</label>
                <textarea
                  rows={6}
                  placeholder="Content body..."
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-xs focus:outline-none resize-none font-medium leading-relaxed"
                  required
                />
              </div>

              <button
                type="submit"
                className="w-full bg-teal-600 hover:bg-teal-700 text-white rounded-2xl py-3.5 text-sm font-bold shadow-md shadow-teal-100 transition-colors flex items-center justify-center gap-1"
              >
                <Plus className="w-5 h-5" /> <span>Publish Article</span>
              </button>
            </form>
          </div>
        </div>

        {/* Right: Active Users list or aggregated article list to delete */}
        <div className="lg:col-span-7 space-y-6">
          
          {/* Active Users */}
          <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
            <div className="p-6 border-b border-slate-50">
              <h3 className="font-bold text-slate-800 text-base">Active Clinical Users ({stats.users.length})</h3>
            </div>
            <div className="divide-y divide-slate-50 max-h-64 overflow-y-auto">
              {stats.users.map((u: any) => (
                <div key={u.id} className="p-4 flex items-center justify-between text-xs">
                  <div>
                    <p className="font-bold text-slate-800">{u.fullName || 'Anonymous Profile'}</p>
                    <p className="text-[10px] text-slate-400 font-medium">Joined: {new Date(u.createdAt).toLocaleDateString()}</p>
                  </div>
                  <span className="font-bold text-teal-700 bg-teal-50 px-2 py-0.5 rounded">{u.diabetesType || 'General'}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
