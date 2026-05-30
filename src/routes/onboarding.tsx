import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useState, useEffect } from 'react'
import { useAuth } from '../components/AuthContext'
import { saveProfile } from '../server/actions.js'
import { Heart, User, Activity, Calendar, Shield, ChevronRight, ChevronLeft, Sparkles, Check } from 'lucide-react'

export const Route = createFileRoute('/onboarding')({
  component: OnboardingPage,
})

function OnboardingPage() {
  const { user, profile, refreshProfile } = useAuth()
  const navigate = useNavigate()

  // Guard: if no user, send to auth page. If profile already exists, send to dashboard.
  useEffect(() => {
    if (!user) {
      navigate({ to: '/auth' })
    } else if (profile) {
      navigate({ to: '/dashboard' })
    }
  }, [user, profile])

  const [step, setStep] = useState(1)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Form Fields State
  const [fullName, setFullName] = useState(user?.user_metadata?.full_name || '')
  const [age, setAge] = useState<number | ''>('')
  const [gender, setGender] = useState('')
  const [height, setHeight] = useState<number | ''>('')
  const [weight, setWeight] = useState<number | ''>('')
  const [diabetesType, setDiabetesType] = useState('Type 2 Diabetes') // Default common type
  const [diagnosisDate, setDiagnosisDate] = useState('')
  const [currentMedications, setCurrentMedications] = useState('')
  const [latestHba1c, setLatestHba1c] = useState<number | ''>('')
  const [glucoseTargetLow, setGlucoseTargetLow] = useState<number>(70)
  const [glucoseTargetHigh, setGlucoseTargetHigh] = useState<number>(180)
  const [weightTarget, setWeightTarget] = useState<number | ''>('')

  // Automatically estimate weight target if user inputs weight
  useEffect(() => {
    if (weight && !weightTarget) {
      setWeightTarget(weight)
    }
  }, [weight])

  // Calculate BMI to show live helpful metadata
  const bmi = height && weight ? (weight / Math.pow(height / 100, 2)).toFixed(1) : null
  const getBmiCategory = (val: number) => {
    if (val < 18.5) return { label: 'Underweight', color: 'text-amber-600' }
    if (val < 25) return { label: 'Normal weight', color: 'text-emerald-600' }
    if (val < 30) return { label: 'Overweight', color: 'text-amber-600' }
    return { label: 'Obese', color: 'text-rose-600' }
  }

  const nextStep = () => {
    setError(null)
    if (step === 1) {
      if (!fullName) {
        setError('Please enter your full name to proceed.')
        return
      }
      if (!age || age <= 0) {
        setError('Please enter a valid age.')
        return
      }
      if (!gender) {
        setError('Please select a gender profile.')
        return
      }
    }
    if (step === 2) {
      if (!diabetesType) {
        setError('Please select your diabetes type.')
        return
      }
    }
    setStep(prev => prev + 1)
  }

  const prevStep = () => {
    setError(null)
    setStep(prev => prev - 1)
  }

  const handleCompleteOnboarding = async () => {
    if (!user) return
    setLoading(true)
    setError(null)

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
      notificationSettings: JSON.stringify({ email: true, push: false }),
    }

    try {
      await saveProfile({ data: payload })
      
      // Save local backup as a failsafe
      localStorage.setItem(`diawise_profile_${user.id}`, JSON.stringify(payload))

      await refreshProfile()
      navigate({ to: '/dashboard' })
    } catch (err: any) {
      console.error(err)
      // Failsafe fallback if connection fails
      localStorage.setItem(`diawise_profile_${user.id}`, JSON.stringify(payload))
      await refreshProfile()
      navigate({ to: '/dashboard' })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4">
      {/* Container */}
      <div className="w-full max-w-2xl bg-white rounded-3xl shadow-xl border border-slate-100 p-8 space-y-8 relative overflow-hidden">
        
        {/* Step Indicator Header */}
        <div className="flex items-center justify-between border-b border-slate-50 pb-5">
          <div className="flex items-center gap-2">
            <Heart className="w-6 h-6 fill-teal-500 text-teal-600" />
            <span className="font-extrabold text-lg text-slate-800">DiaWise Onboarding</span>
          </div>
          <span className="text-xs font-bold text-slate-400 bg-slate-100 px-3 py-1 rounded-full uppercase tracking-wider">
            Step {step} of 4
          </span>
        </div>

        {/* Progress Bar */}
        <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
          <div 
            className="h-full bg-teal-600 transition-all duration-300 rounded-full"
            style={{ width: `${(step / 4) * 100}%` }}
          ></div>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-100 text-red-700 text-sm px-4 py-3 rounded-2xl">
            {error}
          </div>
        )}

        {/* STEP 1: Personal Demographics */}
        {step === 1 && (
          <div className="space-y-6">
            <div className="space-y-1">
              <h3 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                <User className="w-5 h-5 text-teal-600" /> Personal Medical Details
              </h3>
              <p className="text-sm text-slate-400">Tell us a bit about yourself so we can calibrate your biometric index.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wide">Full Name</label>
                <input
                  type="text"
                  placeholder="e.g. Farhan Malik"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-3 px-4 text-sm focus:outline-none focus:border-teal-500"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wide">Age</label>
                <input
                  type="number"
                  placeholder="e.g. 42"
                  value={age}
                  onChange={(e) => setAge(e.target.value ? Number(e.target.value) : '')}
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-3 px-4 text-sm focus:outline-none focus:border-teal-500"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wide">Gender</label>
                <select
                  value={gender}
                  onChange={(e) => setGender(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-3 px-4 text-sm focus:outline-none focus:border-teal-500 text-slate-600"
                >
                  <option value="">Select Gender</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other / Prefer not to say</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wide">Height (cm)</label>
                <input
                  type="number"
                  placeholder="e.g. 175"
                  value={height}
                  onChange={(e) => setHeight(e.target.value ? Number(e.target.value) : '')}
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-3 px-4 text-sm focus:outline-none focus:border-teal-500"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wide">Current Weight (kg)</label>
                <input
                  type="number"
                  placeholder="e.g. 82"
                  value={weight}
                  onChange={(e) => setWeight(e.target.value ? Number(e.target.value) : '')}
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-3 px-4 text-sm focus:outline-none focus:border-teal-500"
                />
              </div>

              {bmi && (
                <div className="bg-slate-50 rounded-2xl p-4 flex flex-col justify-center border border-slate-100 col-span-1 md:col-span-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Calculated BMI</span>
                    <span className={`text-xs font-bold ${getBmiCategory(Number(bmi)).color}`}>
                      {getBmiCategory(Number(bmi)).label}
                    </span>
                  </div>
                  <h3 className="text-2xl font-black text-slate-800 mt-1">{bmi} kg/m²</h3>
                </div>
              )}
            </div>
          </div>
        )}

        {/* STEP 2: Diabetes Profile */}
        {step === 2 && (
          <div className="space-y-6">
            <div className="space-y-1">
              <h3 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                <Activity className="w-5 h-5 text-teal-600" /> Diabetes Classification
              </h3>
              <p className="text-sm text-slate-400">Select your specific clinical type to customize tracking algorithms.</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[
                { name: 'Prediabetes', desc: 'Slightly elevated glucose, high reversibility potential.' },
                { name: 'Type 1 Diabetes', desc: 'Autoimmune pancreas insulin deficiency.' },
                { name: 'Type 2 Diabetes', desc: 'Insulin resistance lifestyle management.' },
                { name: 'Gestational Diabetes', desc: 'Pregnancy-onset, requiring careful maternal care.' },
              ].map((type) => (
                <button
                  type="button"
                  key={type.name}
                  onClick={() => setDiabetesType(type.name)}
                  className={`p-5 rounded-2xl border text-left transition-all duration-200 flex flex-col justify-between ${
                    diabetesType === type.name
                      ? 'border-teal-600 bg-teal-50 ring-2 ring-teal-500/10'
                      : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center justify-between w-full">
                    <span className="font-bold text-slate-800">{type.name}</span>
                    {diabetesType === type.name && <div className="w-4 h-4 bg-teal-600 rounded-full flex items-center justify-center text-white"><Check className="w-2.5 h-2.5" /></div>}
                  </div>
                  <p className="text-xs text-slate-400 mt-2 leading-relaxed">{type.desc}</p>
                </button>
              ))}
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wide">Diagnosis Date (Optional)</label>
              <div className="relative">
                <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input
                  type="date"
                  value={diagnosisDate}
                  onChange={(e) => setDiagnosisDate(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-3 pl-10 pr-4 text-sm focus:outline-none focus:border-teal-500"
                />
              </div>
            </div>
          </div>
        )}

        {/* STEP 3: Clinical Metrics */}
        {step === 3 && (
          <div className="space-y-6">
            <div className="space-y-1">
              <h3 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                <Shield className="w-5 h-5 text-teal-600" /> Clinical Biomarkers
              </h3>
              <p className="text-sm text-slate-400">Set up your blood glucose boundaries and list current therapies.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wide">Latest HbA1c (%)</label>
                <input
                  type="number"
                  step="0.1"
                  placeholder="e.g. 6.8"
                  value={latestHba1c}
                  onChange={(e) => setLatestHba1c(e.target.value ? Number(e.target.value) : '')}
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-3 px-4 text-sm focus:outline-none focus:border-teal-500"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wide">Weight Goal (kg)</label>
                <input
                  type="number"
                  placeholder="e.g. 75"
                  value={weightTarget}
                  onChange={(e) => setWeightTarget(e.target.value ? Number(e.target.value) : '')}
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-3 px-4 text-sm focus:outline-none focus:border-teal-500"
                />
              </div>

              <div className="space-y-1.5 col-span-1 md:col-span-2">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wide">Current Diabetes Medications (Optional)</label>
                <input
                  type="text"
                  placeholder="e.g. Metformin 500mg (Twice daily), Lantus 12 units (Bedtime)"
                  value={currentMedications}
                  onChange={(e) => setCurrentMedications(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-3 px-4 text-sm focus:outline-none focus:border-teal-500"
                />
              </div>

              <div className="bg-slate-50 p-5 rounded-2xl border border-slate-100 col-span-1 md:col-span-2 space-y-4">
                <h4 className="text-xs font-extrabold text-slate-500 uppercase tracking-wider">Blood Glucose Targets (mg/dL)</h4>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Hypoglycemia (Low) Limit</label>
                    <input
                      type="number"
                      value={glucoseTargetLow}
                      onChange={(e) => setGlucoseTargetLow(Number(e.target.value))}
                      className="w-full bg-white border border-slate-200 rounded-xl py-2 px-3 text-sm focus:outline-none"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Hyperglycemia (High) Limit</label>
                    <input
                      type="number"
                      value={glucoseTargetHigh}
                      onChange={(e) => setGlucoseTargetHigh(Number(e.target.value))}
                      className="w-full bg-white border border-slate-200 rounded-xl py-2 px-3 text-sm focus:outline-none"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* STEP 4: Summary Preview */}
        {step === 4 && (
          <div className="space-y-6">
            <div className="space-y-1">
              <h3 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-teal-600 animate-pulse" /> Verify Profile Summary
              </h3>
              <p className="text-sm text-slate-400">Confirm your biometric and clinical values before launching your dashboard.</p>
            </div>

            <div className="bg-slate-50 rounded-2xl border border-slate-100 divide-y divide-slate-100 text-sm">
              <div className="p-4 flex items-center justify-between">
                <span className="font-bold text-slate-500">Full Name</span>
                <span className="font-semibold text-slate-800">{fullName}</span>
              </div>
              <div className="p-4 flex items-center justify-between">
                <span className="font-bold text-slate-500">Biometrics</span>
                <span className="font-semibold text-slate-800">{age} yrs • {gender} • {height}cm • {weight}kg</span>
              </div>
              <div className="p-4 flex items-center justify-between">
                <span className="font-bold text-slate-500">Diabetes Classification</span>
                <span className="font-bold text-teal-700 bg-teal-50 px-2 py-0.5 rounded">{diabetesType}</span>
              </div>
              {latestHba1c && (
                <div className="p-4 flex items-center justify-between">
                  <span className="font-bold text-slate-500">Latest HbA1c</span>
                  <span className="font-bold text-slate-800">{latestHba1c}%</span>
                </div>
              )}
              {currentMedications && (
                <div className="p-4 flex flex-col gap-1 items-start">
                  <span className="font-bold text-slate-500">Active Therapies</span>
                  <span className="text-slate-600 text-xs">{currentMedications}</span>
                </div>
              )}
              <div className="p-4 flex items-center justify-between">
                <span className="font-bold text-slate-500">Blood Glucose Targets</span>
                <span className="font-semibold text-slate-800">{glucoseTargetLow} - {glucoseTargetHigh} mg/dL</span>
              </div>
            </div>

            <div className="p-4 bg-teal-50 rounded-2xl border border-teal-100 flex items-start gap-2.5">
              <Shield className="w-5 h-5 text-teal-600 shrink-0 mt-0.5" />
              <p className="text-[10px] text-teal-800 leading-relaxed font-semibold">
                By completing onboarding, you acknowledge that DiaWise AI provides clinical metrics compilation and AI-powered education support only. This is not a diagnostic service or substitute for certified endocrinology treatment.
              </p>
            </div>
          </div>
        )}

        {/* Buttons Panel */}
        <div className="flex items-center justify-between border-t border-slate-50 pt-5">
          {step > 1 ? (
            <button
              onClick={prevStep}
              className="flex items-center gap-1.5 text-sm font-semibold text-slate-500 hover:text-slate-800 transition-colors"
            >
              <ChevronLeft className="w-4 h-4" /> Back
            </button>
          ) : (
            <div></div>
          )}

          {step < 4 ? (
            <button
              onClick={nextStep}
              className="bg-teal-600 text-white rounded-xl py-2.5 px-5 text-sm font-bold hover:bg-teal-700 transition-colors flex items-center gap-1.5 shadow-md shadow-teal-100"
            >
              <span>Continue</span> <ChevronRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              onClick={handleCompleteOnboarding}
              disabled={loading}
              className="bg-teal-600 text-white rounded-xl py-2.5 px-6 text-sm font-bold hover:bg-teal-700 transition-colors flex items-center gap-1.5 shadow-lg shadow-teal-100"
            >
              {loading ? (
                <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
              ) : (
                <>
                  <span>Launch Workspace</span> <Check className="w-4 h-4" />
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
