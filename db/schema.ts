import { pgTable, text, integer, real, timestamp, boolean, serial } from "drizzle-orm/pg-core";

// Profiles table: linked to Netlify Identity User ID
export const profiles = pgTable("profiles", {
  id: text("id").primaryKey(), // Netlify Identity User ID
  fullName: text("full_name").notNull(),
  age: integer("age"),
  gender: text("gender"),
  height: real("height"), // in cm or inches
  weight: real("weight"), // in kg or lbs
  diabetesType: text("diabetes_type"), // 'Prediabetes' | 'Type 1' | 'Type 2' | 'Gestational'
  diagnosisDate: text("diagnosis_date"),
  currentMedications: text("current_medications"),
  latestHba1c: real("latest_hba1c"),
  glucoseTargetLow: real("blood_glucose_target_low").default(70),
  glucoseTargetHigh: real("blood_glucose_target_high").default(180),
  weightTarget: real("weight_target"),
  notificationSettings: text("notification_settings").default('{"email":true,"push":false}'),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Glucose logs table
export const glucoseLogs = pgTable("glucose_logs", {
  id: serial("id").primaryKey(),
  userId: text("user_id").notNull().references(() => profiles.id, { onDelete: "cascade" }),
  reading: real("reading").notNull(), // glucose reading (mg/dL or mmol/L)
  readingType: text("reading_type").notNull(), // 'Fasting' | 'Pre-meal' | 'Post-meal' | 'Bedtime'
  dateTime: timestamp("date_time").notNull(),
  notes: text("notes"),
});

// Weight logs table
export const weightLogs = pgTable("weight_logs", {
  id: serial("id").primaryKey(),
  userId: text("user_id").notNull().references(() => profiles.id, { onDelete: "cascade" }),
  weight: real("weight").notNull(), // in kg or lbs
  dateTime: timestamp("date_time").notNull(),
});

// Medications table
export const medications = pgTable("medications", {
  id: serial("id").primaryKey(),
  userId: text("user_id").notNull().references(() => profiles.id, { onDelete: "cascade" }),
  medicationName: text("medication_name").notNull(),
  dose: text("dose").notNull(),
  frequency: text("frequency").notNull(),
  notes: text("notes"),
});

// Reminders table
export const reminders = pgTable("reminders", {
  id: serial("id").primaryKey(),
  userId: text("user_id").notNull().references(() => profiles.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  type: text("type").notNull(), // 'Medication' | 'Glucose check' | 'Exercise' | 'Appointment'
  time: text("time").notNull(), // e.g. "08:00"
  days: text("days").notNull(), // e.g. "Mon,Tue,Wed,Thu,Fri,Sat,Sun" or JSON
  isActive: boolean("is_active").default(true).notNull(),
});

// Articles table for Education Center
export const articles = pgTable("articles", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  content: text("content").notNull(),
  category: text("category").notNull(), // 'Prediabetes' | 'Type 1 Diabetes' | 'Type 2 Diabetes' | 'Gestational Diabetes' | 'Nutrition' | 'Medications' | 'Exercise' | 'Complications'
  author: text("author").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

// Chat history table for AI Diabetes Coach
export const chatHistory = pgTable("chat_history", {
  id: serial("id").primaryKey(),
  userId: text("user_id").notNull().references(() => profiles.id, { onDelete: "cascade" }),
  message: text("message").notNull(),
  sender: text("sender").notNull(), // 'user' | 'ai'
  createdAt: timestamp("created_at").defaultNow(),
});
