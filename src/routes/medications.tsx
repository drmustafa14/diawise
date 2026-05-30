import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useState, useEffect } from 'react'
import { useAuth } from '../components/AuthContext'
import { getMedications, addMedication, editMedication, deleteMedication } from '../server/actions.js'
import { Plus, Trash2, Edit2, Check, Calendar, Clipboard } from 'lucide-react'

export const Route = createFileRoute('/medications')({
  component: MedicationsModule,
})

function WeightModule() {
  // Wait, let's keep the module name clean
}

function MedicationsModule() {
  const { user } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    if (!user) {
      navigate({ to: '/auth' })
    }
  }, [user])

  const [meds, setMeds] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  // Medication Form State
  const [medicationName, setMedicationName] = useState('')
  const [dose, setDose] = useState('')
  const [frequency, setFrequency] = useState('Once Daily')
  const [notes, setNotes] = useState('')

  // Edit State
  const [editMedId, setEditMedId] = useState<number | null>(null)
  const [editName, setEditName] = useState('')
  const [editDose, setEditDose] = useState('')
  const [editFrequency, setEditFrequency] = useState('')
  const [editNotes, setEditNotes] = useState('')

  const fetchMeds = async () => {
    if (!user) return
    try {
      const m = await getMedications({ data: { userId: user.id } })
      setMeds(m)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchMeds()
  }, [user])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!user || !medicationName || !dose) return
    try {
      await addMedication({
        data: {
          userId: user.id,
          medicationName,
          dose,
          frequency,
          notes: notes || null
        }
      })
      setMedicationName('')
      setDose('')
      setNotes('')
      await fetchMeds()
    } catch (err) {
      console.error(err)
    }
  }

  const handleDelete = async (id: number) => {
    if (!user) return
    if (!confirm("Are you sure you want to stop tracking this medication?")) return
    try {
      await deleteMedication({ data: { id, userId: user.id } })
      await fetchMeds()
    } catch (err) {
      console.error(err)
    }
  }

  const handleStartEdit = (item: any) => {
    setEditMedId(item.id)
    setEditName(item.medicationName)
    setEditDose(item.dose)
    setEditFrequency(item.frequency)
    setEditNotes(item.notes || '')
  }

  const handleSaveEdit = async (e: React.FormEvent, item: any) => {
    e.preventDefault()
    if (!user || !editName || !editDose) return
    try {
      await editMedication({
        data: {
          id: item.id,
          userId: user.id,
          medicationName: editName,
          dose: editDose,
          frequency: editFrequency,
          notes: editNotes || null
        }
      })
      setEditMedId(null)
      await fetchMeds()
    } catch (err) {
      console.error(err)
    }
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Module Title */}
      <div className="space-y-1">
        <h1 className="text-2xl font-black text-slate-800 flex items-center gap-2">
          <Calendar className="w-6 h-6 text-teal-600" />
          Active Medications
        </h1>
        <p className="text-sm text-slate-400">Keep an updated medical record of your insulin types, oral tablets, and other therapies.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Add Medication Form */}
        <div className="lg:col-span-4">
          <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm space-y-4">
            <h3 className="font-bold text-slate-800 text-base">Add Active Therapy</h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wide">Medication Name</label>
                <input
                  type="text"
                  placeholder="e.g. Metformin HCl, Lantus Solostar"
                  value={medicationName}
                  onChange={(e) => setMedicationName(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-3 px-4 text-sm focus:outline-none focus:border-teal-500 font-bold"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wide">Dose / Strength</label>
                <input
                  type="text"
                  placeholder="e.g. 500 mg, 12 units"
                  value={dose}
                  onChange={(e) => setDose(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-3 px-4 text-sm focus:outline-none focus:border-teal-500"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wide">Frequency</label>
                <select
                  value={frequency}
                  onChange={(e) => setFrequency(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-3 px-4 text-sm focus:outline-none"
                >
                  <option value="Once Daily">Once Daily</option>
                  <option value="Twice Daily">Twice Daily</option>
                  <option value="Three Times Daily">Three Times Daily</option>
                  <option value="Before Meals">Before Meals</option>
                  <option value="Bedtime">Bedtime</option>
                  <option value="As Needed">As Needed (PRN)</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wide">Special Instructions / Notes</label>
                <input
                  type="text"
                  placeholder="e.g. Take with breakfast"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-3 px-4 text-sm focus:outline-none focus:border-teal-500"
                />
              </div>

              <button
                type="submit"
                className="w-full bg-teal-600 hover:bg-teal-700 text-white rounded-2xl py-3.5 text-sm font-bold shadow-md shadow-teal-100 transition-colors flex items-center justify-center gap-1"
              >
                <Plus className="w-5 h-5" /> <span>Add Medication</span>
              </button>
            </form>
          </div>
        </div>

        {/* Right: List of meds */}
        <div className="lg:col-span-8">
          <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
            <div className="p-6 border-b border-slate-50">
              <h3 className="font-bold text-slate-800 text-base">Active Medications List</h3>
            </div>

            {loading ? (
              <div className="p-8 text-center text-slate-400">Loading therapy database...</div>
            ) : meds.length > 0 ? (
              <div className="divide-y divide-slate-50">
                {meds.map((item) => {
                  const isEditing = editMedId === item.id
                  return (
                    <div key={item.id} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50/50 transition-colors">
                      {isEditing ? (
                        <form onSubmit={(e) => handleSaveEdit(e, item)} className="flex-1 grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
                          <div className="sm:col-span-3">
                            <input
                              type="text"
                              value={editName}
                              onChange={(e) => setEditName(e.target.value)}
                              className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-xs font-bold"
                              placeholder="Name"
                              required
                            />
                          </div>
                          <div className="sm:col-span-3">
                            <input
                              type="text"
                              value={editDose}
                              onChange={(e) => setEditDose(e.target.value)}
                              className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-xs"
                              placeholder="Dose"
                              required
                            />
                          </div>
                          <div className="sm:col-span-3">
                            <select
                              value={editFrequency}
                              onChange={(e) => setEditFrequency(e.target.value)}
                              className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-xs"
                            >
                              <option value="Once Daily">Once Daily</option>
                              <option value="Twice Daily">Twice Daily</option>
                              <option value="Three Times Daily">Three Times Daily</option>
                              <option value="Before Meals">Before Meals</option>
                              <option value="Bedtime">Bedtime</option>
                              <option value="As Needed">As Needed (PRN)</option>
                            </select>
                          </div>
                          <div className="sm:col-span-2">
                            <input
                              type="text"
                              value={editNotes}
                              onChange={(e) => setEditNotes(e.target.value)}
                              className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-xs"
                              placeholder="Notes"
                            />
                          </div>
                          <div className="sm:col-span-1 flex gap-1.5">
                            <button type="submit" className="bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg p-1.5 shrink-0"><Check className="w-4 h-4" /></button>
                            <button type="button" onClick={() => setEditMedId(null)} className="border border-slate-200 text-slate-500 rounded-lg p-1.5 shrink-0">X</button>
                          </div>
                        </form>
                      ) : (
                        <>
                          <div className="flex items-center gap-4">
                            <div className="w-12 h-12 bg-teal-50 text-teal-700 rounded-2xl flex items-center justify-center font-bold text-sm shrink-0 border border-teal-100">
                              Rx
                            </div>
                            <div>
                              <div className="flex items-baseline gap-2">
                                <span className="font-bold text-slate-800 text-base">{item.medicationName}</span>
                                <span className="text-xs font-semibold text-slate-500 bg-slate-100 px-2 py-0.5 rounded">{item.dose}</span>
                              </div>
                              <p className="text-xs text-teal-700 font-semibold mt-1">Frequency: {item.frequency}</p>
                              {item.notes && <p className="text-xs text-slate-400 font-medium leading-relaxed">{item.notes}</p>}
                            </div>
                          </div>

                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => handleStartEdit(item)}
                              className="p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700 rounded-xl transition-colors"
                            >
                              <Edit2 className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleDelete(item.id)}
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
              <div className="p-12 text-center text-slate-400 italic">No medications listed yet. Complete your clinical profile list on the left.</div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
