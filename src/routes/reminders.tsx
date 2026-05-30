import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useState, useEffect } from 'react'
import { useAuth } from '../components/AuthContext'
import { getReminders, addReminder, toggleReminder, deleteReminder } from '../server/actions.js'
import { Bell, Plus, Trash2, Clock, Check, Calendar } from 'lucide-react'

export const Route = createFileRoute('/reminders')({
  component: RemindersModule,
})

function RemindersModule() {
  const { user } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    if (!user) {
      navigate({ to: '/auth' })
    }
  }, [user])

  const [remindersList, setRemindersList] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  // Reminders Form State
  const [title, setTitle] = useState('')
  const [type, setType] = useState('Medication')
  const [time, setTime] = useState('08:00')

  const fetchReminders = async () => {
    if (!user) return
    try {
      const r = await getReminders({ data: { userId: user.id } })
      setRemindersList(r)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchReminders()
  }, [user])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!user || !title) return
    try {
      await addReminder({
        data: {
          userId: user.id,
          title,
          type,
          time,
          days: 'Mon,Tue,Wed,Thu,Fri,Sat,Sun'
        }
      })
      setTitle('')
      await fetchReminders()
    } catch (err) {
      console.error(err)
    }
  }

  const handleToggle = async (id: number, currentActive: boolean) => {
    if (!user) return
    try {
      await toggleReminder({
        data: {
          id,
          userId: user.id,
          isActive: !currentActive
        }
      })
      await fetchReminders()
    } catch (err) {
      console.error(err)
    }
  }

  const handleDelete = async (id: number) => {
    if (!user) return
    if (!confirm("Are you sure you want to remove this medical reminder?")) return
    try {
      await deleteReminder({ data: { id, userId: user.id } })
      await fetchReminders()
    } catch (err) {
      console.error(err)
    }
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Module Title */}
      <div className="space-y-1">
        <h1 className="text-2xl font-black text-slate-800 flex items-center gap-2">
          <Bell className="w-6 h-6 text-teal-600" />
          Medication & Check Alarms
        </h1>
        <p className="text-sm text-slate-400">Schedule alerts for glucose logs, oral medications, insulin, and exercise routines.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Form */}
        <div className="lg:col-span-4">
          <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm space-y-4">
            <h3 className="font-bold text-slate-800 text-base">Schedule New Reminder</h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wide">Reminder Title</label>
                <input
                  type="text"
                  placeholder="e.g. Log Fasting Sugar"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-3 px-4 text-sm focus:outline-none focus:border-teal-500 font-bold"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wide">Category</label>
                <select
                  value={type}
                  onChange={(e) => setType(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-3 px-4 text-sm focus:outline-none"
                >
                  <option value="Medication">Medication / Insulin</option>
                  <option value="Glucose check">Glucose check</option>
                  <option value="Exercise">Exercise</option>
                  <option value="Appointment">Appointment</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wide">Time</label>
                <input
                  type="time"
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-3 px-4 text-sm focus:outline-none focus:border-teal-500"
                  required
                />
              </div>

              <button
                type="submit"
                className="w-full bg-teal-600 hover:bg-teal-700 text-white rounded-2xl py-3.5 text-sm font-bold shadow-md shadow-teal-100 transition-colors flex items-center justify-center gap-1"
              >
                <Plus className="w-5 h-5" /> <span>Create Alarm</span>
              </button>
            </form>
          </div>
        </div>

        {/* Right List */}
        <div className="lg:col-span-8">
          <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
            <div className="p-6 border-b border-slate-50">
              <h3 className="font-bold text-slate-800 text-base">Alarms Registry</h3>
            </div>

            {loading ? (
              <div className="p-8 text-center text-slate-400">Loading scheduled alerts...</div>
            ) : remindersList.length > 0 ? (
              <div className="divide-y divide-slate-50">
                {remindersList.map((rem) => (
                  <div key={rem.id} className="p-5 flex items-center justify-between hover:bg-slate-50/50 transition-colors">
                    <div className="flex items-center gap-4">
                      <button 
                        onClick={() => handleToggle(rem.id, rem.isActive)}
                        className={`w-6 h-6 rounded-xl border-2 flex items-center justify-center transition-colors ${
                          rem.isActive 
                            ? 'border-slate-200 hover:border-slate-300 bg-white' 
                            : 'bg-emerald-500 border-emerald-500 text-white'
                        }`}
                      >
                        {!rem.isActive && <Check className="w-4 h-4" />}
                      </button>
                      <div>
                        <p className={`text-base font-bold ${rem.isActive ? 'text-slate-800' : 'text-slate-400 line-through'}`}>{rem.title}</p>
                        <p className="text-[10px] text-slate-400 font-bold flex items-center gap-1 mt-1 uppercase tracking-wide">
                          <Clock className="w-3.5 h-3.5" /> {rem.time} • Every day
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <span className={`text-[10px] px-2.5 py-1 rounded-full font-bold uppercase tracking-wider ${
                        rem.type === 'Medication' ? 'bg-teal-50 text-teal-700' : 'bg-indigo-50 text-indigo-700'
                      }`}>{rem.type}</span>
                      
                      <button
                        onClick={() => handleDelete(rem.id)}
                        className="p-2 text-slate-400 hover:bg-red-50 hover:text-red-600 rounded-xl transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-12 text-center text-slate-400 italic">No scheduled reminders found. Create one using the menu on the left.</div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
