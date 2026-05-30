import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useState, useEffect } from 'react'
import { useAuth } from '../components/AuthContext'
import { getArticles } from '../server/actions.js'
import { BookOpen, Search, Bookmark, ChevronRight, Sparkles, User, Clock, ArrowLeft } from 'lucide-react'

export const Route = createFileRoute('/education')({
  component: EducationCenter,
})

function EducationCenter() {
  const { user } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    if (!user) {
      navigate({ to: '/auth' })
    }
  }, [user])

  const [articlesList, setArticlesList] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('All')
  const [bookmarks, setBookmarks] = useState<number[]>([])

  // Modal active article view state
  const [activeArticle, setActiveArticle] = useState<any | null>(null)

  const fetchArticles = async () => {
    try {
      const art = await getArticles()
      setArticlesList(art)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  // Hydrate bookmarks from localstorage
  useEffect(() => {
    fetchArticles()
    const saved = localStorage.getItem('diawise_bookmarks')
    if (saved) setBookmarks(JSON.parse(saved))
  }, [])

  const toggleBookmark = (id: number, e: React.MouseEvent) => {
    e.stopPropagation()
    let updated = []
    if (bookmarks.includes(id)) {
      updated = bookmarks.filter(bId => bId !== id)
    } else {
      updated = [...bookmarks, id]
    }
    setBookmarks(updated)
    localStorage.setItem('diawise_bookmarks', JSON.stringify(updated))
  }

  // Filter lists
  const filteredArticles = articlesList.filter(art => {
    const matchesSearch = art.title.toLowerCase().includes(search.toLowerCase()) || 
                          art.content.toLowerCase().includes(search.toLowerCase())
    const matchesCategory = selectedCategory === 'All' || art.category === selectedCategory
    return matchesSearch && matchesCategory
  })

  const categories = [
    'All',
    'Prediabetes',
    'Type 1 Diabetes',
    'Type 2 Diabetes',
    'Gestational Diabetes',
    'Nutrition',
    'Medications',
    'Exercise',
    'Complications'
  ]

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Module Title */}
      <div className="space-y-1">
        <h1 className="text-2xl font-black text-slate-800 flex items-center gap-2">
          <BookOpen className="w-6 h-6 text-teal-600" />
          Education Center
        </h1>
        <p className="text-sm text-slate-400">Discover evidence-based clinical articles and guides regarding glycemic indices, therapies, and exercise.</p>
      </div>

      {activeArticle ? (
        /* Full Article view */
        <div className="bg-white rounded-3xl p-8 border border-slate-100 shadow-sm space-y-6 max-w-3xl mx-auto">
          <button
            onClick={() => setActiveArticle(null)}
            className="flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-slate-800 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Education Center
          </button>

          <div className="space-y-3">
            <span className="text-xs font-bold text-teal-600 bg-teal-50 px-3 py-1 rounded-full uppercase tracking-wider">{activeArticle.category}</span>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-800 leading-tight">{activeArticle.title}</h2>
            <div className="flex items-center gap-4 text-xs text-slate-400 font-bold">
              <span className="flex items-center gap-1"><User className="w-3.5 h-3.5" /> {activeArticle.author}</span>
              <span>•</span>
              <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> 5 min read</span>
            </div>
          </div>

          <div className="prose prose-slate max-w-none text-slate-600 text-sm leading-relaxed whitespace-pre-line border-t border-slate-50 pt-6">
            {activeArticle.content}
          </div>
        </div>
      ) : (
        /* Index List View */
        <div className="space-y-6">
          {/* Search bar and categories */}
          <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm space-y-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
              <input
                type="text"
                placeholder="Search articles on diet, exercise, insulin..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-3 pl-10 pr-4 text-xs focus:outline-none"
              />
            </div>

            <div className="flex gap-1.5 overflow-x-auto pb-1">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`text-xs px-3.5 py-1.5 rounded-full font-bold transition-colors shrink-0 ${
                    selectedCategory === cat 
                      ? 'bg-teal-600 text-white' 
                      : 'bg-slate-50 text-slate-500 hover:bg-slate-100'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Articles listing */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {loading ? (
              <div className="col-span-full text-center text-slate-400 py-12">Loading clinical articles library...</div>
            ) : filteredArticles.length > 0 ? (
              filteredArticles.map((art) => {
                const isBookmarked = bookmarks.includes(art.id)
                return (
                  <div
                    key={art.id}
                    onClick={() => setActiveArticle(art)}
                    className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm hover:shadow-md hover:border-slate-200 transition-all cursor-pointer flex flex-col justify-between gap-4 h-72"
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-teal-600 bg-teal-50 px-2.5 py-1 rounded-full uppercase tracking-wider">{art.category}</span>
                        <button
                          onClick={(e) => toggleBookmark(art.id, e)}
                          className="p-1.5 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-50 transition-colors"
                        >
                          <Bookmark className={`w-4 h-4 ${isBookmarked ? 'fill-teal-500 text-teal-600' : ''}`} />
                        </button>
                      </div>
                      <h3 className="font-bold text-slate-800 text-base leading-snug line-clamp-2">{art.title}</h3>
                      <p className="text-xs text-slate-400 line-clamp-3 leading-relaxed mt-2 font-medium">{art.content}</p>
                    </div>

                    <div className="flex items-center justify-between text-[10px] text-slate-400 font-bold border-t border-slate-50 pt-3">
                      <span>By {art.author.split(',')[0]}</span>
                      <span className="text-teal-600 flex items-center hover:translate-x-0.5 transition-transform">Read Article <ChevronRight className="w-3.5 h-3.5" /></span>
                    </div>
                  </div>
                )
              })
            ) : (
              <div className="col-span-full text-center text-slate-400 italic py-12">No articles match your search parameters.</div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
