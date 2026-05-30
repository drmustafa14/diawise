import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useState, useEffect } from 'react'
import { useAuth } from '../components/AuthContext'
import { getWeightLogs, logWeight, deleteWeightLog } from '../server/actions.js'
import { Clipboard, Plus, Trash2, Calendar, Clock, Activity, Award } from 'lucide-react'

export const Route = createFileRoute('/weight')({
  component: WeightModule,
})

function WeightModule() {
  const { user, profile } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    if (!user) {
      navigate({ to: '/auth' })
    }
  }, [user])

  const [logs, setLogs] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [weight, setWeight] = useState<number | ''>('')

  const fetchLogs = async () => {
    if (!user) return
    try {
      const w = await getWeightLogs({ data: { userId: user.id } })
      setLogs(w)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchLogs()
  }, [user])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!user || !weight) return
    try {
      await logWeight({
        data: {
          userId: user.id,
          weight: Number(weight),
          dateTime: new Date().toISOString()
        }
      })
      setWeight('')
      await fetchLogs()
    } catch (err) {
      console.error(err)
    }
  }

  const handleDelete = async (id: number) => {
    if (!user) return
    if (!confirm("Delete this weight log?")) return
    try {
      await deleteWeightLog({ data: { id, userId: user.id } })
      await fetchLogs()
    } catch (err) {
      console.error(err)
    }
  }

  const currentWeight = logs[0]?.weight || profile?.weight || null
  const heightMeters = profile?.height ? profile.height / 100 : null
  const currentBmi = currentWeight && heightMeters
    ? (currentWeight / Math.pow(heightMeters, 2)).toFixed(1)
    : null

  const getBmiDetails = (bmi: number) => {
    if (bmi < 18.5) return { text: 'Underweight', color: 'text-amber-600 bg-amber-50' }
    if (bmi < 25) return { text: 'Healthy Range', color: 'text-emerald-600 bg-emerald-50' }
    if (bmi < 30) return { text: 'Overweight', color: 'text-amber-600 bg-amber-50' }
    return { text: 'Obese Range', color: 'text-rose-600 bg-rose-50' }
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Module Title */}
      <div className="space-y-1">
        <h1 className="text-2xl font-black text-slate-800 flex items-center gap-2">
          <Clipboard className="w-6 h-6 text-blue-600" />
          Weight & BMI Tracker
        </h1>
        <p className="text-sm text-slate-400">Regularly logging your weight helps the DiaWise AI Coach calculate trends and glycemic goals.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Log & Biometrics */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm space-y-4">
            <h3 className="font-bold text-slate-800 text-base">Log Today's Weight</h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wide">Weight (kg)</label>
                <input
                  type="number"
                  step="0.1"
                  placeholder="e.g. 78.4"
                  value={weight}
                  onChange={(e) => setWeight(e.target.value ? Number(e.target.value) : '')}
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-3 px-4 text-sm focus:outline-none focus:border-blue-500 font-bold"
                  required
                />
              </div>
              <button
                type="submit"
                className="w-full bg-blue-600 hover:bg-blue-700 text-white rounded-2xl py-3.5 text-sm font-bold shadow-md shadow-blue-100 transition-colors flex items-center justify-center gap-1.5"
              >
                <Plus className="w-5 h-5" /> <span>Save Weight Log</span>
              </button>
            </form>
          </div>

          {/* BMI card */}
          {currentBmi && (
            <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm space-y-4">
              <h3 className="font-bold text-slate-400 text-xs uppercase tracking-wider">Calculated BMI Index</h3>
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-4xl font-black text-slate-850">{currentBmi} <span className="text-xs font-normal text-slate-400">kg/m²</span></h2>
                  <p className="text-xs text-slate-400 font-medium mt-1">Height: {profile?.height} cm</p>
                </div>
                <span className={`text-xs font-bold px-3 py-1 rounded-full ${getBmiDetails(Number(currentBmi)).color}`}>
                  {getBmiDetails(Number(currentBmi)).text}
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Right: History */}
        <div className="lg:col-span-7">
          <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
            <div className="p-6 border-b border-slate-50">
              <h3 className="font-bold text-slate-800 text-base">Weight History</h3>
            </div>

            {loading ? (
              <div className="p-8 text-center text-slate-400">Loading historical log files...</div>
            ) : logs.length > 0 ? (
              <div className="divide-y divide-slate-50">
                {logs.map((log) => (
                  <div key={log.id} className="p-5 flex items-center justify-between hover:bg-slate-50/50 transition-colors">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-blue-50 text-blue-700 font-black rounded-2xl flex items-center justify-center border border-blue-100 shrink-0">
                        {log.weight}
                      </div>
                      <div>
                        <p className="text-sm font-bold text-slate-800">Logged Weight</p>
                        <p className="text-[10px] text-slate-400 font-bold flex items-center gap-1 mt-0.5 uppercase tracking-wide">
                          <Calendar className="w-3 h-3" /> {new Date(log.dateTime).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })}
                          <span>|</span>
                          <Clock className="w-3 h-3" /> {new Date(log.dateTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </p>
                      </div>
                    </div>

                    <button
                      onClick={() => handleDelete(log.id)}
                      className="p-2 text-slate-400 hover:bg-red-50 hover:text-red-600 rounded-xl transition-colors"
                    >
                      <Trash2 className="w-4.5 h-4.5" />
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-12 text-center text-slate-400 italic">No weight entries logged yet.</div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
