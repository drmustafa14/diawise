import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useState, useEffect } from 'react'
import { useAuth } from '../components/AuthContext'
import { getGlucoseLogs, logGlucose, deleteGlucoseLog, updateGlucoseLog } from '../server/actions.js'
import { Heart, Plus, Search, Filter, Trash2, Edit2, Calendar, Clock, BookOpen, ChevronRight, Check } from 'lucide-react'

export const Route = createFileRoute('/glucose')({
  component: GlucoseModule,
})

function GlucoseModule() {
  const { user, profile } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    if (!user) {
      navigate({ to: '/auth' })
    }
  }, [user])

  const [logs, setLogs] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [filterType, setFilterType] = useState('All')

  // Log Form State
  const [reading, setReading] = useState<number | ''>('')
  const [readingType, setReadingType] = useState('Fasting')
  const [notes, setNotes] = useState('')
  const [logDate, setLogDate] = useState(new Date().toISOString().split('T')[0])
  const [logTime, setLogTime] = useState(new Date().toTimeString().slice(0, 5))

  // Edit State
  const [editLogId, setEditLogId] = useState<number | null>(null)
  const [editReading, setEditReading] = useState<number | ''>('')
  const [editReadingType, setEditReadingType] = useState('Fasting')
  const [editNotes, setEditNotes] = useState('')

  const fetchLogs = async () => {
    if (!user) return
    try {
      const g = await getGlucoseLogs({ data: { userId: user.id } })
      setLogs(g)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchLogs()
  }, [user])

  const handleSubmitLog = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!user || !reading) return

    const combinedDateTime = new Date(`${logDate}T${logTime}`).toISOString()

    try {
      await logGlucose({
        data: {
          userId: user.id,
          reading: Number(reading),
          readingType,
          dateTime: combinedDateTime,
          notes: notes || null,
        }
      })
      setReading('')
      setNotes('')
      await fetchLogs()
    } catch (err) {
      console.error(err)
    }
  }

  const handleDelete = async (id: number) => {
    if (!user) return
    if (!confirm("Are you sure you want to delete this clinical log entry?")) return
    try {
      await deleteGlucoseLog({ data: { id, userId: user.id } })
      await fetchLogs()
    } catch (err) {
      console.error(err)
    }
  }

  const handleStartEdit = (item: any) => {
    setEditLogId(item.id)
    setEditReading(item.reading)
    setEditReadingType(item.readingType)
    setEditNotes(item.notes || '')
  }

  const handleSaveEdit = async (e: React.FormEvent, item: any) => {
    e.preventDefault()
    if (!user || !editReading) return
    try {
      await updateGlucoseLog({
        data: {
          id: item.id,
          userId: user.id,
          reading: Number(editReading),
          readingType: editReadingType,
          dateTime: item.dateTime,
          notes: editNotes || null
        }
      })
      setEditLogId(null)
      await fetchLogs()
    } catch (err) {
      console.error(err)
    }
  }

  // Search & Filter
  const filteredLogs = logs.filter(log => {
    const matchesSearch = log.notes?.toLowerCase().includes(search.toLowerCase()) || 
                          log.readingType.toLowerCase().includes(search.toLowerCase()) ||
                          String(log.reading).includes(search)
    const matchesFilter = filterType === 'All' || log.readingType === filterType
    return matchesSearch && matchesFilter
  })

  // Basic analytics compilation
  const fastings = logs.filter(l => l.readingType === 'Fasting')
  const averageFasting = fastings.length > 0
    ? Math.round(fastings.reduce((sum, current) => sum + current.reading, 0) / fastings.length)
    : null

  const postMeals = logs.filter(l => l.readingType === 'Post-meal')
  const averagePostMeal = postMeals.length > 0
    ? Math.round(postMeals.reduce((sum, current) => sum + current.reading, 0) / postMeals.length)
    : null

  const getLogStatus = (val: number, type: string) => {
    const low = profile?.glucoseTargetLow || 70
    const high = profile?.glucoseTargetHigh || 180
    if (val < low) return { label: 'LOW', color: 'text-red-700 bg-red-50 border-red-100' }
    if (val > (type === 'Fasting' ? 130 : high)) return { label: 'HIGH', color: 'text-amber-700 bg-amber-50 border-amber-100' }
    return { label: 'IN RANGE', color: 'text-teal-700 bg-teal-50 border-teal-100' }
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Module Title */}
      <div className="space-y-1">
        <h1 className="text-2xl font-black text-slate-800 flex items-center gap-2">
          <Heart className="w-6 h-6 text-teal-600 fill-teal-100" />
          Clinical Glucose Tracker
        </h1>
        <p className="text-sm text-slate-400">Keep precise record of your fasting, pre-meal, post-meal, and bedtime readings.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Side: Logging Form & Analytics */}
        <div className="lg:col-span-4 space-y-6">
          
          {/* Form */}
          <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm space-y-4">
            <h3 className="font-bold text-slate-800 text-base">New Log Entry</h3>
            <form onSubmit={handleSubmitLog} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wide">Reading (mg/dL)</label>
                <input
                  type="number"
                  placeholder="e.g. 115"
                  value={reading}
                  onChange={(e) => setReading(e.target.value ? Number(e.target.value) : '')}
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-3 px-4 text-sm focus:outline-none focus:border-teal-500 font-bold"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wide">Reading Category</label>
                <select
                  value={readingType}
                  onChange={(e) => setReadingType(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-3 px-4 text-sm focus:outline-none"
                >
                  <option value="Fasting">Fasting</option>
                  <option value="Pre-meal">Pre-meal</option>
                  <option value="Post-meal">Post-meal</option>
                  <option value="Bedtime">Bedtime</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wide">Date</label>
                  <input
                    type="date"
                    value={logDate}
                    onChange={(e) => setLogDate(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-xs focus:outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wide">Time</label>
                  <input
                    type="time"
                    value={logTime}
                    onChange={(e) => setLogTime(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-xs focus:outline-none"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wide">Notes</label>
                <input
                  type="text"
                  placeholder="e.g. Felt slightly dizzy"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-3 px-4 text-sm focus:outline-none"
                />
              </div>

              <button
                type="submit"
                className="w-full bg-teal-600 hover:bg-teal-700 text-white rounded-2xl py-3.5 text-sm font-bold shadow-md shadow-teal-100 transition-colors flex items-center justify-center gap-1"
              >
                <Plus className="w-5 h-5" /> <span>Save Clinical Log</span>
              </button>
            </form>
          </div>

          {/* Quick Stats */}
          <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm space-y-4">
            <h3 className="font-bold text-slate-800 text-sm uppercase tracking-wider text-slate-400">Log Averages</h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-slate-50 p-4 rounded-2xl text-center border border-slate-100">
                <p className="text-xs font-bold text-slate-400 uppercase">Avg Fasting</p>
                <h3 className="text-2xl font-black text-slate-800 mt-1">
                  {averageFasting ? `${averageFasting}` : '--'}
                  <span className="text-xs font-normal text-slate-400 ml-0.5">mg/dL</span>
                </h3>
              </div>
              <div className="bg-slate-50 p-4 rounded-2xl text-center border border-slate-100">
                <p className="text-xs font-bold text-slate-400 uppercase">Avg Post-Meal</p>
                <h3 className="text-2xl font-black text-slate-800 mt-1">
                  {averagePostMeal ? `${averagePostMeal}` : '--'}
                  <span className="text-xs font-normal text-slate-400 ml-0.5">mg/dL</span>
                </h3>
              </div>
            </div>
          </div>
        </div>

        {/* Right Side: Historical Log List & Filtering */}
        <div className="lg:col-span-8 space-y-6">
          
          {/* Filtering bar */}
          <div className="bg-white rounded-2xl p-4 border border-slate-100 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="relative w-full sm:w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                placeholder="Search notes or readings..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 pl-9 pr-4 text-xs focus:outline-none focus:border-teal-500"
              />
            </div>

            <div className="flex gap-1.5 overflow-x-auto w-full sm:w-auto">
              {['All', 'Fasting', 'Pre-meal', 'Post-meal', 'Bedtime'].map((type) => (
                <button
                  key={type}
                  onClick={() => setFilterType(type)}
                  className={`text-xs px-3.5 py-1.5 rounded-full font-bold transition-colors shrink-0 ${
                    filterType === type 
                      ? 'bg-teal-600 text-white shadow-sm' 
                      : 'bg-slate-50 text-slate-500 hover:bg-slate-100'
                  }`}
                >
                  {type}
                </button>
              ))}
            </div>
          </div>

          {/* Historical Logs List */}
          <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
            <div className="p-6 border-b border-slate-50">
              <h3 className="font-bold text-slate-800 text-base">Historical Records</h3>
            </div>
            
            {loading ? (
              <div className="p-8 text-center text-slate-400">Loading historical clinical logs...</div>
            ) : filteredLogs.length > 0 ? (
              <div className="divide-y divide-slate-50">
                {filteredLogs.map((log) => {
                  const isEditing = editLogId === log.id
                  const status = getLogStatus(log.reading, log.readingType)
                  return (
                    <div key={log.id} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-colors hover:bg-slate-50/50">
                      
                      {isEditing ? (
                        <form onSubmit={(e) => handleSaveEdit(e, log)} className="flex-1 grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
                          <div className="sm:col-span-3">
                            <input
                              type="number"
                              value={editReading}
                              onChange={(e) => setEditReading(e.target.value ? Number(e.target.value) : '')}
                              className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-sm font-bold focus:outline-none"
                              required
                            />
                          </div>
                          <div className="sm:col-span-3">
                            <select
                              value={editReadingType}
                              onChange={(e) => setEditReadingType(e.target.value)}
                              className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-xs focus:outline-none"
                            >
                              <option value="Fasting">Fasting</option>
                              <option value="Pre-meal">Pre-meal</option>
                              <option value="Post-meal">Post-meal</option>
                              <option value="Bedtime">Bedtime</option>
                            </select>
                          </div>
                          <div className="sm:col-span-4">
                            <input
                              type="text"
                              value={editNotes}
                              onChange={(e) => setEditNotes(e.target.value)}
                              placeholder="Notes"
                              className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-xs focus:outline-none"
                            />
                          </div>
                          <div className="sm:col-span-2 flex gap-1.5">
                            <button type="submit" className="bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg p-1.5 shrink-0"><Check className="w-4 h-4" /></button>
                            <button type="button" onClick={() => setEditLogId(null)} className="border border-slate-200 text-slate-500 rounded-lg p-1.5 shrink-0">Cancel</button>
                          </div>
                        </form>
                      ) : (
                        <>
                          <div className="flex items-center gap-4">
                            {/* Glucose Number bubble */}
                            <div className="w-14 h-14 rounded-2xl bg-teal-50 text-teal-700 font-black text-xl flex items-center justify-center border border-teal-100 shrink-0">
                              {log.reading}
                            </div>
                            <div className="space-y-1">
                              <div className="flex items-center gap-2">
                                <span className="font-bold text-slate-800 text-sm">{log.readingType}</span>
                                <span className={`text-[9px] px-1.5 py-0.5 rounded border font-bold uppercase tracking-wider ${status.color}`}>
                                  {status.label}
                                </span>
                              </div>
                              {log.notes && <p className="text-xs text-slate-500 leading-relaxed font-medium">{log.notes}</p>}
                              <p className="text-[10px] text-slate-400 font-bold flex items-center gap-1 uppercase tracking-wide">
                                <Calendar className="w-3 h-3" /> {new Date(log.dateTime).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })}
                                <span className="text-slate-200">|</span>
                                <Clock className="w-3 h-3" /> {new Date(log.dateTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => handleStartEdit(log)}
                              className="p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700 rounded-xl transition-colors"
                            >
                              <Edit2 className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleDelete(log.id)}
                              className="p-2 text-slate-400 hover:bg-red-50 hover:text-red-600 rounded-xl transition-colors"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </>
                      )}
                    </div>
                  )
                })}
              </div>
            ) : (
              <div className="p-12 text-center text-slate-400 italic">No entries match your search/filter parameters.</div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
