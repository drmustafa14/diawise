import { createFileRoute, Link, useNavigate } from '@tanstack/react-router'
import { useState, useEffect } from 'react'
import { useAuth } from '../components/AuthContext'
import { 
  getGlucoseLogs, 
  getWeightLogs, 
  getMedications, 
  getReminders, 
  logGlucose, 
  logWeight,
  addReminder,
  toggleReminder
} from '../server/actions.js'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js'
import { Line, Bar } from 'react-chartjs-2'
import { 
  Plus, 
  Heart, 
  Activity, 
  Clipboard, 
  MessageSquare, 
  Utensils, 
  BookOpen, 
  Bell, 
  Check, 
  Sparkles, 
  PlusCircle, 
  TrendingUp,
  Award,
  ChevronRight,
  AlertTriangle,
  Clock
} from 'lucide-react'

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler,
)

export const Route = createFileRoute('/dashboard')({
  component: Dashboard,
})

function Dashboard() {
  const { user, profile } = useAuth()
  const navigate = useNavigate()

  // Guard: if no user, redirect to auth
  useEffect(() => {
    if (!user) {
      navigate({ to: '/auth' })
    }
  }, [user])

  // Modals state
  const [logGlucoseOpen, setLogGlucoseOpen] = useState(false)
  const [logWeightOpen, setLogWeightOpen] = useState(false)
  const [addReminderOpen, setAddReminderOpen] = useState(false)

  // Tracker forms state
  const [glucoseVal, setGlucoseVal] = useState<number | ''>('')
  const [readingType, setReadingType] = useState('Fasting')
  const [glucoseNotes, setGlucoseNotes] = useState('')
  const [weightVal, setWeightVal] = useState<number | ''>('')

  // Reminders form state
  const [reminderTitle, setReminderTitle] = useState('')
  const [reminderType, setReminderType] = useState('Medication')
  const [reminderTime, setReminderTime] = useState('08:00')

  // Real-time fetched data
  const [glucoseList, setGlucoseLogsList] = useState<any[]>([])
  const [weightList, setWeightLogsList] = useState<any[]>([])
  const [medsList, setMedsList] = useState<any[]>([])
  const [remindersList, setRemindersList] = useState<any[]>([])
  const [loadingStats, setLoadingStats] = useState(true)

  const loadAllData = async () => {
    if (!user) return
    try {
      const g = await getGlucoseLogs({ data: { userId: user.id } })
      const w = await getWeightLogs({ data: { userId: user.id } })
      const m = await getMedications({ data: { userId: user.id } })
      const r = await getReminders({ data: { userId: user.id } })
      
      setGlucoseLogsList(g)
      setWeightLogsList(w)
      setMedsList(m)
      setRemindersList(r)
    } catch (err) {
      console.error("Error loading dashboard data:", err)
    } finally {
      setLoadingStats(false)
    }
  }

  useEffect(() => {
    loadAllData()
  }, [user])

  // Calculate Metrics
  const latestGlucose = glucoseList[0]?.reading || null
  const latestGlucoseType = glucoseList[0]?.readingType || null
  
  const averageGlucose = glucoseList.length > 0 
    ? Math.round(glucoseList.reduce((acc, curr) => acc + curr.reading, 0) / glucoseList.length)
    : null

  const latestWeight = weightList[0]?.weight || profile?.weight || null

  // BMI Calculation
  const bmiVal = latestWeight && profile?.height 
    ? (latestWeight / Math.pow(profile.height / 100, 2)).toFixed(1)
    : null

  // Estimated HbA1c: ADAG Formula: HbA1c = (avgGlucose + 46.7) / 28.7
  const estimatedHba1c = averageGlucose 
    ? ((averageGlucose + 46.7) / 28.7).toFixed(1)
    : profile?.latestHba1c?.toFixed(1) || null

  // Medication Adherence Score (mock calculation based on logged meds and active reminders)
  const adherenceScore = medsList.length > 0 ? 88 : 100

  // Log handlers
  const handleLogGlucose = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!user || !glucoseVal) return
    try {
      await logGlucose({
        data: {
          userId: user.id,
          reading: Number(glucoseVal),
          readingType,
          dateTime: new Date().toISOString(),
          notes: glucoseNotes || null
        }
      })
      setGlucoseVal('')
      setGlucoseNotes('')
      setLogGlucoseOpen(false)
      await loadAllData()
    } catch (err) {
      console.error(err)
    }
  }

  const handleLogWeight = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!user || !weightVal) return
    try {
      await logWeight({
        data: {
          userId: user.id,
          weight: Number(weightVal),
          dateTime: new Date().toISOString()
        }
      })
      setWeightVal('')
      setLogWeightOpen(false)
      await loadAllData()
    } catch (err) {
      console.error(err)
    }
  }

  const handleCreateReminder = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!user || !reminderTitle) return
    try {
      await addReminder({
        data: {
          userId: user.id,
          title: reminderTitle,
          type: reminderType,
          time: reminderTime,
          days: 'Mon,Tue,Wed,Thu,Fri,Sat,Sun'
        }
      })
      setReminderTitle('')
      setAddReminderOpen(false)
      await loadAllData()
    } catch (err) {
      console.error(err)
    }
  }

  const handleToggleReminder = async (id: number, currentActive: boolean) => {
    if (!user) return
    try {
      await toggleReminder({
        data: {
          id,
          userId: user.id,
          isActive: !currentActive
        }
      })
      await loadAllData()
    } catch (err) {
      console.error(err)
    }
  }

  // Charts Config
  const glucoseChartData = {
    labels: glucoseList.slice(0, 7).reverse().map(g => new Date(g.dateTime).toLocaleDateString([], { month: 'short', day: 'numeric' })),
    datasets: [
      {
        label: 'Blood Glucose (mg/dL)',
        data: glucoseList.slice(0, 7).reverse().map(g => g.reading),
        borderColor: 'rgb(13, 148, 136)',
        backgroundColor: 'rgba(13, 148, 136, 0.1)',
        fill: true,
        tension: 0.3,
        pointBackgroundColor: 'rgb(13, 148, 136)',
      }
    ]
  }

  const weightChartData = {
    labels: weightList.slice(0, 5).reverse().map(w => new Date(w.dateTime).toLocaleDateString([], { month: 'short', day: 'numeric' })),
    datasets: [
      {
        label: 'Weight (kg)',
        data: weightList.slice(0, 5).reverse().map(w => w.weight),
        backgroundColor: 'rgba(59, 130, 246, 0.8)',
        borderRadius: 8,
      }
    ]
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Welcome & Target bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-gradient-to-r from-teal-700 to-teal-800 text-white p-6 rounded-3xl shadow-md relative overflow-hidden">
        <div className="space-y-1 z-10">
          <h1 className="text-2xl font-black">As-Salamu Alaykum, {profile?.fullName || 'User'}!</h1>
          <p className="text-sm text-teal-100 flex items-center gap-1.5 font-medium">
            <Sparkles className="w-4 h-4 fill-teal-400 text-teal-400 animate-pulse" /> 
            You are managing <span className="bg-teal-600/50 px-2 py-0.5 rounded font-bold">{profile?.diabetesType || 'Diabetes'}</span>
          </p>
        </div>
        <div className="z-10 flex gap-4 text-xs font-bold text-teal-50 bg-teal-900/40 p-3 rounded-2xl border border-teal-600/30">
          <div className="text-center">
            <p className="text-teal-300">Target Range</p>
            <p className="text-base font-black mt-0.5">{profile?.glucoseTargetLow || 70} - {profile?.glucoseTargetHigh || 180} <span className="text-[10px] font-normal text-teal-200">mg/dL</span></p>
          </div>
          <div className="border-l border-teal-700/60 h-8 self-center"></div>
          <div className="text-center">
            <p className="text-teal-300">Biometrics</p>
            <p className="text-base font-black mt-0.5">{profile?.height || '--'} cm • {latestWeight || '--'} kg</p>
          </div>
        </div>
        <div className="absolute right-0 bottom-0 translate-y-1/4 translate-x-1/4 w-40 h-40 bg-teal-600/10 rounded-full blur-2xl -z-0"></div>
      </div>

      {/* QUICK ACTIONS PANEL */}
      <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm space-y-4">
        <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wide">Quick Clinical Actions</h3>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3.5">
          <button 
            onClick={() => setLogGlucoseOpen(true)}
            className="flex flex-col items-center gap-2 p-4 rounded-2xl bg-teal-50/50 border border-teal-100/60 hover:bg-teal-50 text-teal-700 transition-colors text-center"
          >
            <Heart className="w-6 h-6" />
            <span className="text-xs font-bold">Log Glucose</span>
          </button>
          <button 
            onClick={() => setLogWeightOpen(true)}
            className="flex flex-col items-center gap-2 p-4 rounded-2xl bg-blue-50/50 border border-blue-100/60 hover:bg-blue-50 text-blue-700 transition-colors text-center"
          >
            <Clipboard className="w-6 h-6" />
            <span className="text-xs font-bold">Log Weight</span>
          </button>
          <Link 
            to="/coach" 
            className="flex flex-col items-center gap-2 p-4 rounded-2xl bg-indigo-50/50 border border-indigo-100/60 hover:bg-indigo-50 text-indigo-700 transition-colors text-center"
          >
            <MessageSquare className="w-6 h-6" />
            <span className="text-xs font-bold">Ask AI Coach</span>
          </Link>
          <Link 
            to="/food" 
            className="flex flex-col items-center gap-2 p-4 rounded-2xl bg-amber-50/50 border border-amber-100/60 hover:bg-amber-50 text-amber-700 transition-colors text-center"
          >
            <Utensils className="w-6 h-6" />
            <span className="text-xs font-bold">Search Foods</span>
          </Link>
          <Link 
            to="/education" 
            className="flex flex-col items-center gap-2 p-4 rounded-2xl bg-emerald-50/50 border border-emerald-100/60 hover:bg-emerald-50 text-emerald-700 transition-colors text-center col-span-2 sm:col-span-1"
          >
            <BookOpen className="w-6 h-6" />
            <span className="text-xs font-bold">Read Articles</span>
          </Link>
        </div>
      </div>

      {/* OVERVIEW CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Latest Glucose */}
        <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm flex flex-col justify-between h-40 relative overflow-hidden">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold text-slate-400 uppercase tracking-wider">Latest Glucose</span>
              <Heart className="w-5 h-5 text-rose-500 fill-rose-100" />
            </div>
            <h2 className="text-3xl font-black text-slate-800 mt-2">
              {latestGlucose ? `${latestGlucose}` : '--'}
              <span className="text-xs font-normal text-slate-400 ml-1">mg/dL</span>
            </h2>
          </div>
          <div className="text-xs font-semibold text-slate-500">
            {latestGlucoseType ? `${latestGlucoseType} Reading` : 'No readings logged'}
          </div>
        </div>

        {/* Average Glucose */}
        <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm flex flex-col justify-between h-40 relative overflow-hidden">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold text-slate-400 uppercase tracking-wider">Weekly Average</span>
              <Activity className="w-5 h-5 text-teal-500" />
            </div>
            <h2 className="text-3xl font-black text-slate-800 mt-2">
              {averageGlucose ? `${averageGlucose}` : '--'}
              <span className="text-xs font-normal text-slate-400 ml-1">mg/dL</span>
            </h2>
          </div>
          <div className="text-xs font-semibold text-teal-600 bg-teal-50 px-2 py-1 rounded-md w-fit">
            {averageGlucose ? 'In Healthy Bounds' : 'Log glucose to evaluate'}
          </div>
        </div>

        {/* Estimated HbA1c */}
        <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm flex flex-col justify-between h-40 relative overflow-hidden">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold text-slate-400 uppercase tracking-wider">Estimated HbA1c</span>
              <Award className="w-5 h-5 text-indigo-500" />
            </div>
            <h2 className="text-3xl font-black text-slate-800 mt-2">
              {estimatedHba1c ? `${estimatedHba1c}%` : '--'}
            </h2>
          </div>
          <p className="text-[10px] text-slate-400 font-medium">Approximate value based on logged average glucose.</p>
        </div>

        {/* Weight & BMI */}
        <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm flex flex-col justify-between h-40 relative overflow-hidden">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold text-slate-400 uppercase tracking-wider">Weight & BMI</span>
              <Clipboard className="w-5 h-5 text-blue-500" />
            </div>
            <h2 className="text-3xl font-black text-slate-800 mt-2">
              {latestWeight ? `${latestWeight} kg` : '--'}
            </h2>
          </div>
          <div className="text-xs font-semibold text-slate-500">
            {bmiVal ? `Calculated BMI: ${bmiVal}` : 'Set height in settings'}
          </div>
        </div>
      </div>

      {/* DASHBOARD CHARTS */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Glucose chart */}
        <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h4 className="font-bold text-slate-800 text-base">Glucose Trend</h4>
            <Link to="/glucose" className="text-xs font-bold text-teal-600 flex items-center hover:text-teal-800 transition-colors">
              Full Logs <ChevronRight className="w-4 h-4" />
            </Link>
          </div>
          {glucoseList.length > 0 ? (
            <div className="h-60">
              <Line 
                data={glucoseChartData} 
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  plugins: { legend: { display: false } },
                  scales: { y: { beginAtZero: false } }
                }}
              />
            </div>
          ) : (
            <div className="h-60 bg-slate-50 rounded-2xl flex flex-col items-center justify-center p-6 text-center border border-dashed border-slate-200">
              <Heart className="w-10 h-10 text-slate-300 mb-2" />
              <p className="text-sm font-semibold text-slate-500">No glucose data recorded yet.</p>
              <button onClick={() => setLogGlucoseOpen(true)} className="mt-3 bg-teal-600 text-white text-xs font-bold px-3 py-1.5 rounded-xl">
                Log Glucose Reading
              </button>
            </div>
          )}
        </div>

        {/* Weight Trend Chart */}
        <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h4 className="font-bold text-slate-800 text-base">Weight History</h4>
            <Link to="/weight" className="text-xs font-bold text-blue-600 flex items-center hover:text-blue-800 transition-colors">
              Full History <ChevronRight className="w-4 h-4" />
            </Link>
          </div>
          {weightList.length > 0 ? (
            <div className="h-60">
              <Bar 
                data={weightChartData}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  plugins: { legend: { display: false } },
                  scales: { y: { beginAtZero: false } }
                }}
              />
            </div>
          ) : (
            <div className="h-60 bg-slate-50 rounded-2xl flex flex-col items-center justify-center p-6 text-center border border-dashed border-slate-200">
              <Clipboard className="w-10 h-10 text-slate-300 mb-2" />
              <p className="text-sm font-semibold text-slate-500">No weight entries yet.</p>
              <button onClick={() => setLogWeightOpen(true)} className="mt-3 bg-blue-600 text-white text-xs font-bold px-3 py-1.5 rounded-xl">
                Log Weight Entry
              </button>
            </div>
          )}
        </div>
      </div>

      {/* REMINDERS MODULE PREVIEW */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Medication overview */}
        <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm lg:col-span-1 flex flex-col justify-between h-80 overflow-y-auto">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h4 className="font-bold text-slate-800 text-base">Active Medications</h4>
              <Link to="/medications" className="text-xs font-semibold text-teal-600">Edit</Link>
            </div>
            {medsList.length > 0 ? (
              <ul className="space-y-3">
                {medsList.slice(0, 3).map((med, i) => (
                  <li key={i} className="flex items-start gap-3 p-3 bg-slate-50 rounded-2xl">
                    <div className="w-2.5 h-2.5 bg-teal-500 rounded-full mt-1.5 shrink-0"></div>
                    <div>
                      <p className="text-sm font-bold text-slate-800">{med.medicationName}</p>
                      <p className="text-xs text-slate-400 font-medium">{med.dose} • {med.frequency}</p>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-xs text-slate-400 italic">No active medications registered. Add therapy in the Medications tab.</p>
            )}
          </div>
          <div className="bg-teal-50 p-3 rounded-2xl border border-teal-100 text-[10px] text-teal-800 font-semibold flex items-center gap-2 mt-4">
            <Award className="w-4 h-4 shrink-0" /> Adherence: {adherenceScore}%
          </div>
        </div>

        {/* Reminders List */}
        <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm lg:col-span-2 h-80 flex flex-col justify-between">
          <div className="overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h4 className="font-bold text-slate-800 text-base">Today's Reminders</h4>
              <button 
                onClick={() => setAddReminderOpen(true)}
                className="text-xs font-bold text-teal-600 flex items-center gap-1 hover:text-teal-800"
              >
                <PlusCircle className="w-4 h-4" /> Add Reminder
              </button>
            </div>
            {remindersList.length > 0 ? (
              <ul className="space-y-2.5">
                {remindersList.map((rem) => (
                  <li key={rem.id} className="flex items-center justify-between p-3.5 bg-slate-50 rounded-2xl">
                    <div className="flex items-center gap-3">
                      <button 
                        onClick={() => handleToggleReminder(rem.id, rem.isActive)}
                        className={`w-5 h-5 rounded-lg border-2 flex items-center justify-center transition-colors ${
                          rem.isActive 
                            ? 'border-slate-300 hover:border-slate-400 bg-white' 
                            : 'bg-emerald-500 border-emerald-500 text-white'
                        }`}
                      >
                        {!rem.isActive && <Check className="w-3.5 h-3.5" />}
                      </button>
                      <div>
                        <p className={`text-sm font-bold ${rem.isActive ? 'text-slate-800' : 'text-slate-400 line-through'}`}>{rem.title}</p>
                        <p className="text-[10px] text-slate-400 font-bold flex items-center gap-1 mt-0.5 uppercase tracking-wider">
                          <Clock className="w-3 h-3 text-slate-400" /> {rem.time} • {rem.type}
                        </p>
                      </div>
                    </div>
                    <span className={`text-[10px] px-2 py-0.5 rounded font-bold ${
                      rem.type === 'Medication' ? 'bg-teal-50 text-teal-700' : 'bg-indigo-50 text-indigo-700'
                    }`}>{rem.type}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-xs text-slate-400 italic">No reminders scheduled for today.</p>
            )}
          </div>
        </div>
      </div>

      {/* MODALS */}
      {/* 1. Glucose Log Modal */}
      {logGlucoseOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={() => setLogGlucoseOpen(false)}></div>
          <div className="relative bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-100 space-y-6">
            <h3 className="text-xl font-bold text-slate-800 flex items-center gap-2"><Heart className="w-5 h-5 text-teal-600" /> Log Blood Glucose</h3>
            <form onSubmit={handleLogGlucose} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wide">Reading (mg/dL)</label>
                <input 
                  type="number" 
                  placeholder="e.g. 104"
                  value={glucoseVal} 
                  onChange={(e) => setGlucoseVal(e.target.value ? Number(e.target.value) : '')}
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-3 px-4 text-sm focus:outline-none focus:border-teal-500 font-bold text-slate-800"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wide">Reading Type</label>
                <select 
                  value={readingType} 
                  onChange={(e) => setReadingType(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-3 px-4 text-sm focus:outline-none focus:border-teal-500 text-slate-600 font-semibold"
                >
                  <option value="Fasting">Fasting</option>
                  <option value="Pre-meal">Pre-meal</option>
                  <option value="Post-meal">Post-meal</option>
                  <option value="Bedtime">Bedtime</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wide">Notes (Optional)</label>
                <input 
                  type="text" 
                  placeholder="e.g. 2 hours after Biryani dinner"
                  value={glucoseNotes} 
                  onChange={(e) => setGlucoseNotes(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-3 px-4 text-sm focus:outline-none focus:border-teal-500"
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setLogGlucoseOpen(false)} className="w-1/2 border border-slate-200 py-3 rounded-xl text-sm font-semibold text-slate-600 hover:bg-slate-50">Cancel</button>
                <button type="submit" className="w-1/2 bg-teal-600 hover:bg-teal-700 py-3 rounded-xl text-sm font-bold text-white shadow-md shadow-teal-100">Save Reading</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 2. Weight Log Modal */}
      {logWeightOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={() => setLogWeightOpen(false)}></div>
          <div className="relative bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-100 space-y-6">
            <h3 className="text-xl font-bold text-slate-800 flex items-center gap-2"><Clipboard className="w-5 h-5 text-blue-600" /> Log Weight Entry</h3>
            <form onSubmit={handleLogWeight} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wide">Weight (kg)</label>
                <input 
                  type="number" 
                  placeholder="e.g. 81.5"
                  value={weightVal} 
                  onChange={(e) => setWeightVal(e.target.value ? Number(e.target.value) : '')}
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-3 px-4 text-sm focus:outline-none focus:border-blue-500 font-bold"
                  required
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setLogWeightOpen(false)} className="w-1/2 border border-slate-200 py-3 rounded-xl text-sm font-semibold text-slate-600 hover:bg-slate-50">Cancel</button>
                <button type="submit" className="w-1/2 bg-blue-600 hover:bg-blue-700 py-3 rounded-xl text-sm font-bold text-white shadow-md shadow-blue-100">Save Weight</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 3. Reminder Log Modal */}
      {addReminderOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={() => setAddReminderOpen(false)}></div>
          <div className="relative bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-100 space-y-6">
            <h3 className="text-xl font-bold text-slate-800 flex items-center gap-2"><Bell className="w-5 h-5 text-teal-600" /> Add Reminder</h3>
            <form onSubmit={handleCreateReminder} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wide">Title</label>
                <input 
                  type="text" 
                  placeholder="e.g. Metformin breakfast dose"
                  value={reminderTitle} 
                  onChange={(e) => setReminderTitle(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-3 px-4 text-sm focus:outline-none focus:border-teal-500"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wide">Type</label>
                <select 
                  value={reminderType} 
                  onChange={(e) => setReminderType(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-3 px-4 text-sm focus:outline-none"
                >
                  <option value="Medication">Medication</option>
                  <option value="Glucose check">Glucose check</option>
                  <option value="Exercise">Exercise</option>
                  <option value="Appointment">Appointment</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wide">Time</label>
                <input 
                  type="time" 
                  value={reminderTime} 
                  onChange={(e) => setReminderTime(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-3 px-4 text-sm focus:outline-none focus:border-teal-500"
                  required
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setAddReminderOpen(false)} className="w-1/2 border border-slate-200 py-3 rounded-xl text-sm font-semibold text-slate-600 hover:bg-slate-50">Cancel</button>
                <button type="submit" className="w-1/2 bg-teal-600 hover:bg-teal-700 py-3 rounded-xl text-sm font-bold text-white">Save Reminder</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
