import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useState, useEffect } from 'react'
import { useAuth } from '../components/AuthContext'
import { Utensils, Search, Filter, HelpCircle, Award, Sparkles, BookOpen } from 'lucide-react'

export const Route = createFileRoute('/food')({
  component: FoodLibrary,
})

interface FoodItem {
  name: string;
  category: 'South Asian' | 'Middle Eastern' | 'Western' | 'General';
  calories: number;
  carbs: number; // in grams
  protein: number;
  fat: number;
  fiber: number;
  gi: number; // Glycemic Index
  giCategory: 'Low' | 'Medium' | 'High';
  advice: string;
}

function FoodLibrary() {
  const { user } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    if (!user) {
      navigate({ to: '/auth' })
    }
  }, [user])

  const [search, setSearch] = useState('')
  const [activeCategory, setActiveCategory] = useState<'All' | 'South Asian' | 'Middle Eastern' | 'Western'>('All')
  const [activeGi, setActiveGi] = useState<'All' | 'Low' | 'Medium' | 'High'>('All')

  const foodDatabase: FoodItem[] = [
    {
      name: 'Tandoori Roti (Whole Wheat Chapati)',
      category: 'South Asian',
      calories: 120,
      carbs: 24,
      protein: 4,
      fat: 1,
      fiber: 4,
      gi: 62,
      giCategory: 'Medium',
      advice: 'A healthy source of complex carbohydrates. Pair with high-fiber lentils or lean chicken to slow absorption further.'
    },
    {
      name: 'White Roti / Naan (Refined Flour)',
      category: 'South Asian',
      calories: 260,
      carbs: 48,
      protein: 7,
      fat: 3,
      fiber: 1.5,
      gi: 78,
      giCategory: 'High',
      advice: 'Causes rapid blood sugar spikes. Switch to whole-wheat chapati, multigrain flour, or limit portion to half naan.'
    },
    {
      name: 'Chicken Biryani',
      category: 'South Asian',
      calories: 450,
      carbs: 55,
      protein: 24,
      fat: 14,
      fiber: 2,
      gi: 72,
      giCategory: 'High',
      advice: 'Very high glycemic load. Opt for Basmati rice, control portion sizes strictly, and pair with non-starchy salad and raita.'
    },
    {
      name: 'Nihari (Beef)',
      category: 'South Asian',
      calories: 380,
      carbs: 12,
      protein: 28,
      fat: 26,
      fiber: 1,
      gi: 40,
      giCategory: 'Low',
      advice: 'Low glycemic index but high in saturated fat and calories. Limit oil/tarka and pair with a single whole-wheat chapati.'
    },
    {
      name: 'Haleem (Beef & Mixed Grains)',
      category: 'South Asian',
      calories: 320,
      carbs: 34,
      protein: 22,
      fat: 10,
      fiber: 8,
      gi: 54,
      giCategory: 'Low',
      advice: 'The lentils and whole grains provide high fiber, reducing the glucose spike. An excellent, slow-digesting meal option.'
    },
    {
      name: 'Basmati Rice (Steamed)',
      category: 'South Asian',
      calories: 200,
      carbs: 44,
      protein: 4,
      fat: 0.5,
      fiber: 1,
      gi: 58,
      giCategory: 'Medium',
      advice: 'Has a lower GI than short-grain jasmine white rice. Ensure portion control (e.g., 1 cup) and pair with fiber/protein.'
    },
    {
      name: 'Medjool Dates (2 pieces)',
      category: 'Middle Eastern',
      calories: 130,
      carbs: 36,
      protein: 1,
      fat: 0,
      fiber: 3,
      gi: 64,
      giCategory: 'Medium',
      advice: 'High in natural sugars, but rich in fiber. Limit to 1-2 dates max. Pair with a handful of almonds or walnuts to curb spikes.'
    },
    {
      name: 'Hummus (with Chickpeas & Tahini)',
      category: 'Middle Eastern',
      calories: 160,
      carbs: 14,
      protein: 5,
      fat: 10,
      fiber: 6,
      gi: 15,
      giCategory: 'Low',
      advice: 'Very low glycemic index. Loaded with healthy monounsaturated fats and fiber. Pair with cucumber or celery sticks instead of pita.'
    },
    {
      name: 'Falafel (4 pieces)',
      category: 'Middle Eastern',
      calories: 290,
      carbs: 30,
      protein: 12,
      fat: 15,
      fiber: 8,
      gi: 51,
      giCategory: 'Low',
      advice: 'Chickpea-based, giving low GI and high fiber. However, falafel is deep-fried. Baked falafel is a superior choice.'
    },
    {
      name: 'Oatmeal (Rolled Oats)',
      category: 'Western',
      calories: 150,
      carbs: 27,
      protein: 5,
      fat: 2.5,
      fiber: 4,
      gi: 55,
      giCategory: 'Low',
      advice: 'Contains beta-glucan soluble fiber, which improves insulin response. Avoid instant flavored oats which have added sugars.'
    },
    {
      name: 'Grilled Chicken Salad',
      category: 'Western',
      calories: 280,
      carbs: 8,
      protein: 32,
      fat: 12,
      fiber: 3,
      gi: 10,
      giCategory: 'Low',
      advice: 'Outstanding diabetes-friendly meal. Very low carb and glycemic footprint. Use olive oil and lemon as dressing.'
    },
    {
      name: 'Mango (1/2 cup sliced)',
      category: 'General',
      calories: 80,
      carbs: 18,
      protein: 1,
      fat: 0,
      fiber: 1.5,
      gi: 51,
      giCategory: 'Low',
      advice: 'Known as the king of fruits in South Asia. Has a low-medium GI but can spike glucose if eaten in excess. Stick to 1/2 cup.'
    },
    {
      name: 'Almonds (Handful - 28g)',
      category: 'General',
      calories: 160,
      carbs: 6,
      protein: 6,
      fat: 14,
      fiber: 3.5,
      gi: 15,
      giCategory: 'Low',
      advice: 'Excellent diabetic snack. The high fat, protein, and fiber stabilize blood sugar and reduce hunger hormones.'
    }
  ]

  const filteredFoods = foodDatabase.filter(food => {
    const matchesSearch = food.name.toLowerCase().includes(search.toLowerCase()) || 
                          food.advice.toLowerCase().includes(search.toLowerCase())
    const matchesCategory = activeCategory === 'All' || food.category === activeCategory
    const matchesGi = activeGi === 'All' || food.giCategory === activeGi
    return matchesSearch && matchesCategory && matchesGi
  })

  const getGiBadge = (category: 'Low' | 'Medium' | 'High') => {
    if (category === 'Low') return 'bg-emerald-100 text-emerald-800'
    if (category === 'Medium') return 'bg-amber-100 text-amber-800'
    return 'bg-red-100 text-red-800'
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Module Title */}
      <div className="space-y-1">
        <h1 className="text-2xl font-black text-slate-800 flex items-center gap-2">
          <Utensils className="w-6 h-6 text-teal-600" />
          Glycemic Index & Food Library
        </h1>
        <p className="text-sm text-slate-400">Search and explore carbs, calories, fiber, and Glycemic Index (GI) values for cultural and global foods.</p>
      </div>

      {/* Filter and Search Panel */}
      <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm space-y-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
          <input
            type="text"
            placeholder="Search Roti, Biryani, Dates, Hummus..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-3 pl-10 pr-4 text-xs focus:outline-none focus:border-teal-500"
          />
        </div>

        {/* Categories toggles */}
        <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
          <div className="flex flex-wrap gap-1.5">
            {(['All', 'South Asian', 'Middle Eastern', 'Western'] as const).map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`text-xs px-3.5 py-1.5 rounded-full font-bold transition-colors ${
                  activeCategory === cat 
                    ? 'bg-teal-600 text-white' 
                    : 'bg-slate-50 text-slate-500 hover:bg-slate-100'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap gap-1.5">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider self-center mr-1">GI Level:</span>
            {(['All', 'Low', 'Medium', 'High'] as const).map((giLvl) => (
              <button
                key={giLvl}
                onClick={() => setActiveGi(giLvl)}
                className={`text-xs px-3 py-1 rounded-full font-bold transition-colors ${
                  activeGi === giLvl
                    ? giLvl === 'Low' ? 'bg-emerald-600 text-white' : giLvl === 'Medium' ? 'bg-amber-500 text-white' : 'bg-rose-600 text-white'
                    : 'bg-slate-50 text-slate-500 hover:bg-slate-100'
                }`}
              >
                {giLvl}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Grid of items */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filteredFoods.map((food, i) => (
          <div key={i} className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between gap-4">
            <div className="space-y-3">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">{food.category} Diet</span>
                  <h3 className="text-base font-bold text-slate-800 mt-0.5">{food.name}</h3>
                </div>
                <span className={`text-[10px] px-2.5 py-1 rounded-full font-bold uppercase tracking-wider shrink-0 ${getGiBadge(food.giCategory)}`}>
                  {food.giCategory} GI ({food.gi})
                </span>
              </div>

              {/* Nutrition row */}
              <div className="grid grid-cols-5 gap-2 text-center bg-slate-50 rounded-2xl p-3 border border-slate-100">
                <div>
                  <p className="text-[9px] font-bold text-slate-400 uppercase">Calories</p>
                  <p className="text-sm font-black text-slate-700 mt-0.5">{food.calories}</p>
                </div>
                <div>
                  <p className="text-[9px] font-bold text-slate-400 uppercase">Carbs</p>
                  <p className="text-sm font-black text-slate-700 mt-0.5">{food.carbs}g</p>
                </div>
                <div>
                  <p className="text-[9px] font-bold text-slate-400 uppercase">Protein</p>
                  <p className="text-sm font-black text-slate-700 mt-0.5">{food.protein}g</p>
                </div>
                <div>
                  <p className="text-[9px] font-bold text-slate-400 uppercase">Fat</p>
                  <p className="text-sm font-black text-slate-700 mt-0.5">{food.fat}g</p>
                </div>
                <div>
                  <p className="text-[9px] font-bold text-slate-400 uppercase">Fiber</p>
                  <p className="text-sm font-black text-teal-700 mt-0.5">{food.fiber}g</p>
                </div>
              </div>
            </div>

            {/* Clinical advice */}
            <div className="p-3 bg-teal-50/50 rounded-2xl border border-teal-100/60 text-xs text-slate-600 leading-relaxed font-medium flex items-start gap-2">
              <Sparkles className="w-4 h-4 text-teal-600 shrink-0 mt-0.5" />
              <p>{food.advice}</p>
            </div>
          </div>
        ))}

        {filteredFoods.length === 0 && (
          <div className="col-span-1 md:col-span-2 bg-white rounded-3xl p-12 text-center text-slate-400 italic">
            No foods match your search criteria. Try typing "Roti", "Basmati", "Dates", or "Hummus".
          </div>
        )}
      </div>
    </div>
  )
}
