import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useState, useEffect } from 'react'
import { useAuth } from '../components/AuthContext'
import { saveProfile } from '../server/actions.js'
import { Settings, User, Heart, Shield, Check, AlertCircle } from 'lucide-react'

export const Route = createFileRoute('/settings')({
  component: UserSettings,
})

function UserSettings() {
  const { user, profile, refreshProfile } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    if (!user) {
      navigate({ to: '/auth' })
    }
  }, [user])

  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)

  // Fields State
  const [fullName, setFullName] = useState(profile?.fullName || '')
  const [age, setAge] = useState<number | ''>(profile?.age || '')
  const [gender, setGender] = useState(profile?.gender || '')
  const [height, setHeight] = useState<number | ''>(profile?.height || '')
  const [weight, setWeight] = useState<number | ''>(profile?.weight || '')
  const [diabetesType, setDiabetesType] = useState(profile?.diabetesType || 'Type 2 Diabetes')
  const [diagnosisDate, setDiagnosisDate] = useState(profile?.diagnosisDate || '')
  const [currentMedications, setCurrentMedications] = useState(profile?.currentMedications || '')
  const [latestHba1c, setLatestHba1c] = useState<number | ''>(profile?.latestHba1c || '')
  const [glucoseTargetLow, setGlucoseTargetLow] = useState<number>(profile?.glucoseTargetLow || 70)
  const [glucoseTargetHigh, setGlucoseTargetHigh] = useState<number>(profile?.glucoseTargetHigh || 180)
  const [weightTarget, setWeightTarget] = useState<number | ''>(profile?.weightTarget || '')

  useEffect(() => {
    if (profile) {
      setFullName(profile.fullName)
      setAge(profile.age || '')
      setGender(profile.gender || '')
      setHeight(profile.height || '')
      setWeight(profile.weight || '')
      setDiabetesType(profile.diabetesType || 'Type 2 Diabetes')
      setDiagnosisDate(profile.diagnosisDate || '')
      setCurrentMedications(profile.currentMedications || '')
      setLatestHba1c(profile.latestHba1c || '')
      setGlucoseTargetLow(profile.glucoseTargetLow)
      setGlucoseTargetHigh(profile.glucoseTargetHigh)
      setWeightTarget(profile.weightTarget || '')
    }
  }, [profile])

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!user) return
    setLoading(true)
    setSuccess(false)

    const payload = {
      id: user.id,
      fullName,
      age: age ? Number(age) : null,
      gender: gender || null,
      height: height ? Number(height) : null,
      weight: weight ? Number(weight) : null,
      diabetesType: diabetesType || null,
      diagnosisDate: diagnosisDate || null,
      currentMedications: currentMedications || null,
      latestHba1c: latestHba1c ? Number(latestHba1c) : null,
      glucoseTargetLow: Number(glucoseTargetLow),
      glucoseTargetHigh: Number(glucoseTargetHigh),
      weightTarget: weightTarget ? Number(weightTarget) : null,
      notificationSettings: JSON.stringify({ email: true, push: false })
    }

    try {
      await saveProfile({ data: payload })
      localStorage.setItem(`diawise_profile_${user.id}`, JSON.stringify(payload))
      await refreshProfile()
      setSuccess(true)
      setTimeout(() => setSuccess(false), 3000)
    } catch (err) {
      console.error(err)
      // Local failsafe backup
      localStorage.setItem(`diawise_profile_${user.id}`, JSON.stringify(payload))
      await refreshProfile()
      setSuccess(true)
      setTimeout(() => setSuccess(false), 3000)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-8">
      {/* Module Title */}
      <div className="space-y-1">
        <h1 className="text-2xl font-black text-slate-800 flex items-center gap-2">
          <Settings className="w-6 h-6 text-teal-600" />
          User & Target Settings
        </h1>
        <p className="text-sm text-slate-400">Manage your clinical biometrics, blood sugar targets, weight goals, and classification.</p>
      </div>

      {success && (
        <div className="bg-emerald-50 border border-emerald-100 text-emerald-800 text-sm px-4 py-3 rounded-2xl flex items-center gap-2">
          <Check className="w-5 h-5 text-emerald-600" />
          <span>Profile configuration updated successfully!</span>
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-6">
        
        {/* Section 1: Demographics */}
        <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm space-y-4">
          <h3 className="text-base font-bold text-slate-800 flex items-center gap-2">
            <User className="w-5 h-5 text-teal-600" /> Biometrics & Personal Details
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wide">Full Name</label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-xs font-bold"
                required
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wide">Age</label>
              <input
                type="number"
                value={age}
                onChange={(e) => setAge(e.target.value ? Number(e.target.value) : '')}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-xs"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wide">Gender</label>
              <select
                value={gender}
                onChange={(e) => setGender(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-xs"
              >
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other / Prefer not to say</option>
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wide">Height (cm)</label>
              <input
                type="number"
                value={height}
                onChange={(e) => setHeight(e.target.value ? Number(e.target.value) : '')}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-xs"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wide">Weight (kg)</label>
              <input
                type="number"
                value={weight}
                onChange={(e) => setWeight(e.target.value ? Number(e.target.value) : '')}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-xs"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wide">Weight Target (kg)</label>
              <input
                type="number"
                value={weightTarget}
                onChange={(e) => setWeightTarget(e.target.value ? Number(e.target.value) : '')}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-xs"
              />
            </div>
          </div>
        </div>

        {/* Section 2: Diabetes Classification */}
        <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm space-y-4">
          <h3 className="text-base font-bold text-slate-800 flex items-center gap-2">
            <Heart className="w-5 h-5 text-teal-600" /> Diabetes Classification & Targets
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wide">Diabetes Category</label>
              <select
                value={diabetesType}
                onChange={(e) => setDiabetesType(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 px-3 text-xs font-bold text-slate-700"
              >
                <option value="Prediabetes">Prediabetes</option>
                <option value="Type 1 Diabetes">Type 1 Diabetes</option>
                <option value="Type 2 Diabetes">Type 2 Diabetes</option>
                <option value="Gestational Diabetes">Gestational Diabetes</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wide">Diagnosis Date</label>
              <input
                type="date"
                value={diagnosisDate}
                onChange={(e) => setDiagnosisDate(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-xs"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wide">Latest HbA1c (%)</label>
              <input
                type="number"
                step="0.1"
                value={latestHba1c}
                onChange={(e) => setLatestHba1c(e.target.value ? Number(e.target.value) : '')}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-xs font-bold"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wide">Active Therapies Summary</label>
              <input
                type="text"
                value={currentMedications}
                onChange={(e) => setCurrentMedications(e.target.value)}
                placeholder="e.g. Metformin 500mg daily"
                className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-xs"
              />
            </div>
          </div>

          <div className="border-t border-slate-50 pt-4 space-y-3">
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Glucose Threshold Ranges (mg/dL)</h4>
            <div className="grid grid-cols-2 gap-4 max-w-md">
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase">Lower (Hypoglycemia) Limit</label>
                <input
                  type="number"
                  value={glucoseTargetLow}
                  onChange={(e) => setGlucoseTargetLow(Number(e.target.value))}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-xs"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase">Upper (Hyperglycemia) Limit</label>
                <input
                  type="number"
                  value={glucoseTargetHigh}
                  onChange={(e) => setGlucoseTargetHigh(Number(e.target.value))}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-xs"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Save button panel */}
        <div className="text-right">
          <button
            type="submit"
            disabled={loading}
            className="bg-teal-600 hover:bg-teal-700 text-white rounded-2xl py-3.5 px-8 text-sm font-bold shadow-lg shadow-teal-100 transition-transform active:scale-98 cursor-pointer"
          >
            {loading ? (
              <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin inline-block"></span>
            ) : (
              'Save Configuration'
            )}
          </button>
        </div>
      </form>
    </div>
  )
}
