import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { eq, desc, and } from "drizzle-orm";
import { db } from "../../db/index.js";
import {
  profiles,
  glucoseLogs,
  weightLogs,
  medications,
  reminders,
  articles,
  chatHistory,
} from "../../db/schema.js";
import OpenAI from "openai";

// Helper to seed articles if none exist
const seedArticlesIfEmpty = async () => {
  const existing = await db.select().from(articles).limit(1);
  if (existing.length === 0) {
    const sampleArticles = [
      {
        title: "Understanding Prediabetes: Actionable Steps to Prevent Progression",
        content: `Prediabetes is a critical warning sign that your blood glucose levels are higher than normal, but not yet high enough to be classified as Type 2 diabetes. The good news is that prediabetes is highly reversible.

### What is Happening in the Body?
In prediabetes, cells in your muscles, fat, and liver don't respond normally to insulin (insulin resistance). As a result, your pancreas makes more insulin to try to get cells to respond. Eventually, the pancreas can't keep up, and your blood sugar rises.

### Key Strategies for Reversal:
1. **Physical Activity:** Aim for at least 150 minutes of moderate-intensity exercise per week. Walking, swimming, or cycling are excellent choices.
2. **Nutrition:** Focus on a diet rich in whole grains, fiber, and lean proteins. Reduce intake of sugary beverages and refined carbohydrates.
3. **Weight Management:** Research shows that losing just 5% to 7% of your body weight can reduce the risk of developing Type 2 diabetes by nearly 60%.
4. **Regular Screening:** Keep track of your HbA1c levels, aiming to keep them below 5.7%.`,
        category: "Prediabetes",
        author: "Dr. Sarah Mahmood, Endocrinologist",
      },
      {
        title: "Navigating Type 1 Diabetes: Managing Insulin and Lifestyle",
        content: `Type 1 diabetes is an autoimmune condition where the body's immune system attacks and destroys insulin-producing beta cells in the pancreas. Managing Type 1 requires precision, education, and resilience.

### The Role of Insulin
Because the body no longer produces insulin, individuals with Type 1 diabetes must take insulin daily. This is done via Multiple Daily Injections (MDI) or an Insulin Pump.

### Critical Daily Components:
1. **Carbohydrate Counting:** Matching your rapid-acting insulin dose to the amount of carbohydrates you eat is key to preventing post-meal spikes or lows.
2. **Blood Glucose Monitoring:** Check blood sugar frequently or use a Continuous Glucose Monitor (CGM) to observe trends and make proactive adjustments.
3. **Hypoglycemia Prevention:** Always carry fast-acting glucose (such as juice or glucose tablets) to treat low blood sugar (hypoglycemia, < 70 mg/dL).
4. **Support Systems:** Connecting with peer support networks and diabetes educators can drastically reduce burnout.`,
        category: "Type 1 Diabetes",
        author: "Professor Ahmed Ali, Clinical Diabetologist",
      },
      {
        title: "Lifestyle Medicine and Type 2 Diabetes Management",
        content: `Type 2 diabetes is the most common form of diabetes, characterized by insulin resistance and relative insulin deficiency. Effective management centers on lifestyle modifications alongside prescribed medications.

### The Core Pillars of Management:
1. **Nutrition:** The Glycemic Index (GI) is a crucial tool. Choose foods with low GI (like whole oats, lentils, and non-starchy vegetables) that release glucose slowly into the bloodstream.
2. **Strength Training:** Resistance training helps muscles absorb glucose even without insulin, significantly improving insulin sensitivity.
3. **Medication Adherence:** Medications like Metformin or GLP-1 receptor agonists are designed to work in synergy with lifestyle changes. Never adjust doses without consulting your doctor.
4. **Stress and Sleep:** Poor sleep and high cortisol (stress hormone) levels raise blood glucose. Prioritize 7-8 hours of sleep and stress-reduction techniques.`,
        category: "Type 2 Diabetes",
        author: "Dr. Karen Vance, Lifestyle Medicine Specialist",
      },
      {
        title: "Gestational Diabetes: Ensuring a Healthy Pregnancy",
        content: `Gestational diabetes occurs when pregnancy hormones interfere with the way the body uses insulin, leading to elevated blood sugar levels. It typically develops around the 24th to 28th week of pregnancy.

### Protecting Parent and Baby
With proper management, the vast majority of parents with gestational diabetes deliver perfectly healthy babies.

### Management Guidelines:
1. **Consistent Glucose Checks:** Monitoring fasting blood glucose (< 95 mg/dL) and 1-hour post-meal (< 140 mg/dL) or 2-hour post-meal (< 120 mg/dL) levels is standard.
2. **Balanced Meals:** Distribute carbohydrates evenly throughout the day across 3 small meals and 2-3 snacks to prevent sharp spikes.
3. **Gentle Physical Activity:** Walking for 10-15 minutes after meals is a highly effective way to manage postprandial glucose.
4. **Postpartum Follow-up:** While gestational diabetes typically resolves after delivery, it increases the risk of Type 2 diabetes later in life. Get tested 4-12 weeks postpartum.`,
        category: "Gestational Diabetes",
        author: "Dr. Fatima Al-Hussain, OB/GYN & Maternal-Fetal Medicine Specialist",
      },
      {
        title: "The Glycemic Index: A Practical Guide for South Asian & Middle Eastern Diets",
        content: `Traditional South Asian and Middle Eastern diets are rich in flavors, spices, and heritage, but many staples are high in refined carbohydrates. Understanding the Glycemic Index (GI) can help you enjoy cultural favorites while keeping blood sugar in target.

### Rethinking Staple Foods
- **Chapati/Roti:** Traditional white flour rotis have a high glycemic index. Swap for whole wheat, barley, or multi-grain flour (Missi Roti) to reduce the spike.
- **Rice:** Long-grain Basmati rice has a lower glycemic index compared to short-grain jasmine rice. Always control portion size and pair with fiber.
- **Dates:** Common in Middle Eastern diets, dates are nutrient-dense but high in natural sugars. Limit portion size to 1-2 dates, ideally paired with a handful of almonds to slow absorption.
- **Biryani & Curry:** Traditional curries can be oily. Preparing them with less saturated fat and pairing them with high-fiber lentils (daal) or non-starchy vegetable curries helps stabilize glucose.`,
        category: "Nutrition",
        author: "Zainab Chaudhry, RD, Certified Diabetes Educator",
      },
      {
        title: "Diabetes Medications: How They Work and Why Adherence Matters",
        content: `Understanding your medications is a crucial step toward empowering your diabetes care journey. Different medications target different physiological pathways to manage blood sugar.

### Key Drug Classes:
1. **Biguanides (e.g., Metformin):** Decreases glucose production in the liver and improves insulin sensitivity in muscles.
2. **Sulfonylureas (e.g., Glimepiride):** Stimulates the beta cells of the pancreas to release more insulin.
3. **DPP-4 Inhibitors & GLP-1 Receptor Agonists:** Mimic gut hormones that stimulate insulin release in response to meals and delay gastric emptying, boosting satiety.
4. **SGLT2 Inhibitors:** Prevent the kidneys from reabsorbing glucose, allowing excess sugar to be excreted through urine.

### Tips for Adherence:
- Take medications at the same time every day.
- Set reminders (using DiaWise AI's Reminders module!) to build a robust daily routine.
- Keep an updated list of your medications and doses.`,
        category: "Medications",
        author: "Michael Roberts, PharmD, RPh",
      },
    ];

    await db.insert(articles).values(sampleArticles);
  }
};

// Ensure articles are seeded when actions are initialized
seedArticlesIfEmpty().catch(console.error);

// ----------------------------------------------------
// 1. PROFILES & ONBOARDING
// ----------------------------------------------------

export const getProfile = createServerFn({ method: "GET" })
  .inputValidator(z.object({ userId: z.string() }))
  .handler(async ({ input }) => {
    const result = await db.select().from(profiles).where(eq(profiles.id, input.userId)).limit(1);
    return result[0] || null;
  });

export const saveProfile = createServerFn({ method: "POST" })
  .inputValidator(
    z.object({
      id: z.string(),
      fullName: z.string().min(1),
      age: z.number().int().optional().nullable(),
      gender: z.string().optional().nullable(),
      height: z.number().optional().nullable(),
      weight: z.number().optional().nullable(),
      diabetesType: z.string().optional().nullable(),
      diagnosisDate: z.string().optional().nullable(),
      currentMedications: z.string().optional().nullable(),
      latestHba1c: z.number().optional().nullable(),
      glucoseTargetLow: z.number().optional().nullable(),
      glucoseTargetHigh: z.number().optional().nullable(),
      weightTarget: z.number().optional().nullable(),
      notificationSettings: z.string().optional().nullable(),
    })
  )
  .handler(async ({ input }) => {
    // Check if profile exists
    const existing = await db.select().from(profiles).where(eq(profiles.id, input.id)).limit(1);

    if (existing.length > 0) {
      // Update
      const [updated] = await db
        .update(profiles)
        .set({
          ...input,
          updatedAt: new Date(),
        })
        .where(eq(profiles.id, input.id))
        .returning();
      return updated;
    } else {
      // Insert
      const [inserted] = await db
        .insert(profiles)
        .values({
          ...input,
          createdAt: new Date(),
          updatedAt: new Date(),
        })
        .returning();
      return inserted;
    }
  });

// ----------------------------------------------------
// 2. GLUCOSE TRACKING
// ----------------------------------------------------

export const getGlucoseLogs = createServerFn({ method: "GET" })
  .inputValidator(z.object({ userId: z.string() }))
  .handler(async ({ input }) => {
    return await db
      .select()
      .from(glucoseLogs)
      .where(eq(glucoseLogs.userId, input.userId))
      .orderBy(desc(glucoseLogs.dateTime));
  });

export const logGlucose = createServerFn({ method: "POST" })
  .inputValidator(
    z.object({
      userId: z.string(),
      reading: z.number(),
      readingType: z.string(), // Fasting, Pre-meal, Post-meal, Bedtime
      dateTime: z.string().or(z.date()),
      notes: z.string().optional().nullable(),
    })
  )
  .handler(async ({ input }) => {
    const [inserted] = await db
      .insert(glucoseLogs)
      .values({
        userId: input.userId,
        reading: input.reading,
        readingType: input.readingType,
        dateTime: new Date(input.dateTime),
        notes: input.notes,
      })
      .returning();
    return inserted;
  });

export const deleteGlucoseLog = createServerFn({ method: "POST" })
  .inputValidator(z.object({ id: z.number(), userId: z.string() }))
  .handler(async ({ input }) => {
    await db
      .delete(glucoseLogs)
      .where(and(eq(glucoseLogs.id, input.id), eq(glucoseLogs.userId, input.userId)));
    return { success: true };
  });

export const updateGlucoseLog = createServerFn({ method: "POST" })
  .inputValidator(
    z.object({
      id: z.number(),
      userId: z.string(),
      reading: z.number(),
      readingType: z.string(),
      dateTime: z.string().or(z.date()),
      notes: z.string().optional().nullable(),
    })
  )
  .handler(async ({ input }) => {
    const [updated] = await db
      .update(glucoseLogs)
      .set({
        reading: input.reading,
        readingType: input.readingType,
        dateTime: new Date(input.dateTime),
        notes: input.notes,
      })
      .where(and(eq(glucoseLogs.id, input.id), eq(glucoseLogs.userId, input.userId)))
      .returning();
    return updated;
  });

// ----------------------------------------------------
// 3. WEIGHT TRACKING
// ----------------------------------------------------

export const getWeightLogs = createServerFn({ method: "GET" })
  .inputValidator(z.object({ userId: z.string() }))
  .handler(async ({ input }) => {
    return await db
      .select()
      .from(weightLogs)
      .where(eq(weightLogs.userId, input.userId))
      .orderBy(desc(weightLogs.dateTime));
  });

export const logWeight = createServerFn({ method: "POST" })
  .inputValidator(
    z.object({
      userId: z.string(),
      weight: z.number(),
      dateTime: z.string().or(z.date()),
    })
  )
  .handler(async ({ input }) => {
    const [inserted] = await db
      .insert(weightLogs)
      .values({
        userId: input.userId,
        weight: input.weight,
        dateTime: new Date(input.dateTime),
      })
      .returning();
    return inserted;
  });

export const deleteWeightLog = createServerFn({ method: "POST" })
  .inputValidator(z.object({ id: z.number(), userId: z.string() }))
  .handler(async ({ input }) => {
    await db
      .delete(weightLogs)
      .where(and(eq(weightLogs.id, input.id), eq(weightLogs.userId, input.userId)));
    return { success: true };
  });

// ----------------------------------------------------
// 4. MEDICATIONS
// ----------------------------------------------------

export const getMedications = createServerFn({ method: "GET" })
  .inputValidator(z.object({ userId: z.string() }))
  .handler(async ({ input }) => {
    return await db.select().from(medications).where(eq(medications.userId, input.userId));
  });

export const addMedication = createServerFn({ method: "POST" })
  .inputValidator(
    z.object({
      userId: z.string(),
      medicationName: z.string().min(1),
      dose: z.string().min(1),
      frequency: z.string().min(1),
      notes: z.string().optional().nullable(),
    })
  )
  .handler(async ({ input }) => {
    const [inserted] = await db.insert(medications).values(input).returning();
    return inserted;
  });

export const editMedication = createServerFn({ method: "POST" })
  .inputValidator(
    z.object({
      id: z.number(),
      userId: z.string(),
      medicationName: z.string().min(1),
      dose: z.string().min(1),
      frequency: z.string().min(1),
      notes: z.string().optional().nullable(),
    })
  )
  .handler(async ({ input }) => {
    const [updated] = await db
      .update(medications)
      .set({
        medicationName: input.medicationName,
        dose: input.dose,
        frequency: input.frequency,
        notes: input.notes,
      })
      .where(and(eq(medications.id, input.id), eq(medications.userId, input.userId)))
      .returning();
    return updated;
  });

export const deleteMedication = createServerFn({ method: "POST" })
  .inputValidator(z.object({ id: z.number(), userId: z.string() }))
  .handler(async ({ input }) => {
    await db
      .delete(medications)
      .where(and(eq(medications.id, input.id), eq(medications.userId, input.userId)));
    return { success: true };
  });

// ----------------------------------------------------
// 5. REMINDERS
// ----------------------------------------------------

export const getReminders = createServerFn({ method: "GET" })
  .inputValidator(z.object({ userId: z.string() }))
  .handler(async ({ input }) => {
    return await db.select().from(reminders).where(eq(reminders.userId, input.userId));
  });

export const addReminder = createServerFn({ method: "POST" })
  .inputValidator(
    z.object({
      userId: z.string(),
      title: z.string().min(1),
      type: z.string().min(1), // Medication | Glucose check | Exercise | Appointment
      time: z.string().min(1), // "08:00"
      days: z.string().min(1), // "Mon,Tue..."
    })
  )
  .handler(async ({ input }) => {
    const [inserted] = await db.insert(reminders).values(input).returning();
    return inserted;
  });

export const editReminder = createServerFn({ method: "POST" })
  .inputValidator(
    z.object({
      id: z.number(),
      userId: z.string(),
      title: z.string().min(1),
      type: z.string().min(1),
      time: z.string().min(1),
      days: z.string().min(1),
    })
  )
  .handler(async ({ input }) => {
    const [updated] = await db
      .update(reminders)
      .set({
        title: input.title,
        type: input.type,
        time: input.time,
        days: input.days,
      })
      .where(and(eq(reminders.id, input.id), eq(reminders.userId, input.userId)))
      .returning();
    return updated;
  });

export const toggleReminder = createServerFn({ method: "POST" })
  .inputValidator(z.object({ id: z.number(), userId: z.string(), isActive: z.boolean() }))
  .handler(async ({ input }) => {
    const [updated] = await db
      .update(reminders)
      .set({ isActive: input.isActive })
      .where(and(eq(reminders.id, input.id), eq(reminders.userId, input.userId)))
      .returning();
    return updated;
  });

export const deleteReminder = createServerFn({ method: "POST" })
  .inputValidator(z.object({ id: z.number(), userId: z.string() }))
  .handler(async ({ input }) => {
    await db
      .delete(reminders)
      .where(and(eq(reminders.id, input.id), eq(reminders.userId, input.userId)));
    return { success: true };
  });

// ----------------------------------------------------
// 6. EDUCATION CENTER (ARTICLES)
// ----------------------------------------------------

export const getArticles = createServerFn({ method: "GET" }).handler(async () => {
  return await db.select().from(articles).orderBy(desc(articles.createdAt));
});

export const getArticle = createServerFn({ method: "GET" })
  .inputValidator(z.object({ id: z.number() }))
  .handler(async ({ input }) => {
    const result = await db.select().from(articles).where(eq(articles.id, input.id)).limit(1);
    return result[0] || null;
  });

export const createArticle = createServerFn({ method: "POST" })
  .inputValidator(
    z.object({
      title: z.string().min(1),
      content: z.string().min(1),
      category: z.string().min(1),
      author: z.string().min(1),
    })
  )
  .handler(async ({ input }) => {
    const [inserted] = await db.insert(articles).values(input).returning();
    return inserted;
  });

export const deleteArticle = createServerFn({ method: "POST" })
  .inputValidator(z.object({ id: z.number() }))
  .handler(async ({ input }) => {
    await db.delete(articles).where(eq(articles.id, input.id));
    return { success: true };
  });

// ----------------------------------------------------
// 7. CHAT HISTORY
// ----------------------------------------------------

export const getChatHistory = createServerFn({ method: "GET" })
  .inputValidator(z.object({ userId: z.string() }))
  .handler(async ({ input }) => {
    return await db
      .select()
      .from(chatHistory)
      .where(eq(chatHistory.userId, input.userId))
      .orderBy(chatHistory.createdAt);
  });

export const saveChat = createServerFn({ method: "POST" })
  .inputValidator(
    z.object({
      userId: z.string(),
      message: z.string().min(1),
      sender: z.string(), // 'user' | 'ai'
    })
  )
  .handler(async ({ input }) => {
    const [inserted] = await db.insert(chatHistory).values(input).returning();
    return inserted;
  });

// ----------------------------------------------------
// 8. AI DIABETES COACH (OPENAI VIA NETLIFY AI GATEWAY)
// ----------------------------------------------------

export const askCoach = createServerFn({ method: "POST" })
  .inputValidator(
    z.object({
      userId: z.string(),
      message: z.string().min(1),
    })
  )
  .handler(async ({ input }) => {
    // 1. Fetch user context
    const profile = await db
      .select()
      .from(profiles)
      .where(eq(profiles.id, input.userId))
      .limit(1)
      .then((r) => r[0] || null);

    const latestGlucose = await db
      .select()
      .from(glucoseLogs)
      .where(eq(glucoseLogs.userId, input.userId))
      .orderBy(desc(glucoseLogs.dateTime))
      .limit(10);

    const latestWeight = await db
      .select()
      .from(weightLogs)
      .where(eq(weightLogs.userId, input.userId))
      .orderBy(desc(weightLogs.dateTime))
      .limit(5);

    const meds = await db.select().from(medications).where(eq(medications.userId, input.userId));

    // Save user's chat message first
    await db.insert(chatHistory).values({
      userId: input.userId,
      message: input.message,
      sender: "user",
    });

    // 2. Format clinical context for the prompt
    let userContext = ``;
    if (profile) {
      userContext += `Diabetes Type: ${profile.diabetesType || "Not specified"}\n`;
      userContext += `Age: ${profile.age || "Not specified"}, Gender: ${profile.gender || "Not specified"}\n`;
      userContext += `Height: ${profile.height || "Not specified"} cm, Weight: ${profile.weight || "Not specified"} kg\n`;
      if (profile.latestHba1c) userContext += `Latest HbA1c: ${profile.latestHba1c}%\n`;
      userContext += `Glucose Target Range: ${profile.glucoseTargetLow || 70} - ${profile.glucoseTargetHigh || 180} mg/dL\n`;
    }

    if (meds.length > 0) {
      userContext += `Medications:\n` + meds.map((m) => `- ${m.medicationName}: ${m.dose} (${m.frequency})`).join("\n") + "\n";
    } else {
      userContext += `Medications: None listed.\n`;
    }

    if (latestGlucose.length > 0) {
      userContext += `Recent Glucose Logs (latest first):\n` + latestGlucose.map((g) => `- ${g.reading} mg/dL (${g.readingType}) on ${g.dateTime.toLocaleDateString()}`).join("\n") + "\n";
    }

    if (latestWeight.length > 0) {
      userContext += `Recent Weight Logs (latest first):\n` + latestWeight.map((w) => `- ${w.weight} kg on ${w.dateTime.toLocaleDateString()}`).join("\n") + "\n";
    }

    const systemPrompt = `You are "DiaWise AI Coach", an advanced, evidence-based, compassionate AI diabetes educator.
You assist individuals with Prediabetes, Type 1 Diabetes, Type 2 Diabetes, and Gestational Diabetes in managing their health, optimizing their nutrition, and understanding their glucose patterns.

Here is the current clinical context of the user you are talking to:
-----------------------------
${userContext}
-----------------------------

CRITICAL RULES & CLINICAL DIRECTIONS:
1. **Scope of Practice:** You are an AI educational coach. You are NOT a doctor. You cannot prescribe, diagnose, or modify medical treatments.
2. **Disclaimer Requirement:** Never give definitive medical advice. Provide evidence-based, supportive educational information.
3. **Evidence-Based Answers:** Base your answers on major endocrine guidelines (ADA, AACE, NICE).
4. **Actionable Suggestions:** Provide specific, gentle tips on meals, physical activity, and behavior (e.g. glycemic load, portion size, fiber pairing).
5. **No Diagnosis:** If the user asks if they have diabetes or asks for a treatment dose change, politely explain that you cannot diagnose or prescribe, and direct them to their endocrinologist or healthcare provider.
6. **South Asian/Middle Eastern diet focus:** If appropriate (e.g. if Pakistani/Indian/Middle Eastern items like chapati, roti, biryani, dates are brought up), explain their impact on glycemic index and suggest practical adjustments (e.g., portion control, pairing with healthy fats/proteins, switching to whole wheat/barley flour).
7. **Always include a standard healthcare disclaimer** at the very end of your response, separated by a horizontal rule: "Disclaimer: This information is for educational purposes only and does not constitute medical advice. Please consult your physician or diabetes care team before making changes to your medication or diet."

Answer the user's question with warmth, medical precision, and accessible language.`;

    try {
      // Netlify AI Gateway automatically sets OPENAI_API_KEY and OPENAI_BASE_URL.
      // We initialize the OpenAI client with no constructor arguments, as specified in the skill guide.
      const openai = new OpenAI();

      // We'll fetch the recent chat history to maintain conversational context (latest 6 messages)
      const pastMessages = await db
        .select()
        .from(chatHistory)
        .where(eq(chatHistory.userId, input.userId))
        .orderBy(desc(chatHistory.createdAt))
        .limit(6);

      const formattedHistory = pastMessages
        .reverse()
        .map((m) => ({
          role: m.sender === "user" ? ("user" as const) : ("assistant" as const),
          content: m.message,
        }));

      const response = await openai.chat.completions.create({
        model: "gpt-4o-mini", // high-performance, cost-effective model supported by Netlify AI Gateway
        messages: [
          { role: "system", content: systemPrompt },
          ...formattedHistory,
          { role: "user", content: input.message },
        ],
        temperature: 0.7,
        max_tokens: 800,
      });

      const aiResponseText = response.choices[0]?.message?.content || "I'm sorry, I couldn't process your request right now. Please try again.";

      // Save AI's response in history
      await db.insert(chatHistory).values({
        userId: input.userId,
        message: aiResponseText,
        sender: "ai",
      });

      return { response: aiResponseText };
    } catch (err: any) {
      console.error("AI Coach Error:", err);
      // Fallback response if AI Gateway is not provisioned or active
      const fallbackText = `As your DiaWise AI Diabetes Coach, I'm currently experiencing a connection issue with our intelligence servers. 

However, looking at your profile (${profile?.diabetesType || "diabetes"}), here is some general guidance:
- Keep monitoring your blood glucose and log your readings.
- Ensure you follow your prescribed medication schedule.
- Focus on low-glycemic, fiber-rich foods like non-starchy vegetables and lentils, and pair any carbs with protein or healthy fats.

---
Disclaimer: This information is for educational purposes only and does not constitute medical advice. Please consult your physician or diabetes care team before making changes to your medication or diet.`;

      await db.insert(chatHistory).values({
        userId: input.userId,
        message: fallbackText,
        sender: "ai",
      });

      return { response: fallbackText };
    }
  });

// ----------------------------------------------------
// 9. ADMIN ANALYTICS & USERS
// ----------------------------------------------------

export const getAdminStats = createServerFn({ method: "GET" }).handler(async () => {
  const allProfiles = await db.select().from(profiles);
  const totalGlucoseLogs = await db.select().from(glucoseLogs);
  const totalWeightLogs = await db.select().from(weightLogs);
  const totalMedications = await db.select().from(medications);
  const totalReminders = await db.select().from(reminders);
  const totalArticles = await db.select().from(articles);

  // Simple aggregation for demographics and types
  const typeCounts: Record<string, number> = {};
  allProfiles.forEach((p) => {
    const t = p.diabetesType || "Unknown";
    typeCounts[t] = (typeCounts[t] || 0) + 1;
  });

  return {
    usersCount: allProfiles.length,
    glucoseCount: totalGlucoseLogs.length,
    weightCount: totalWeightLogs.length,
    medsCount: totalMedications.length,
    remindersCount: totalReminders.length,
    articlesCount: totalArticles.length,
    diabetesTypes: typeCounts,
    users: allProfiles.map((p) => ({
      id: p.id,
      fullName: p.fullName,
      diabetesType: p.diabetesType,
      age: p.age,
      createdAt: p.createdAt,
    })),
  };
});
