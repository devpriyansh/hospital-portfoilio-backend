/**
 * NovaCare Medical Center — Database Seed Script
 * ─────────────────────────────────────────────────────────────────
 * Populates the Neon PostgreSQL database with:
 *   • 8 Services (departments)
 *   • 8 Doctors with day schedules
 *   • 33 Conditions linked to services
 *   • 4 Testimonials
 *   • 1 SiteConfig (contact/hours)
 *
 * Usage: node seed.js
 * ─────────────────────────────────────────────────────────────────
 */

import dotenv from 'dotenv'
import fs from 'fs'
import Sequelize from 'sequelize'
import * as databaseConfig from './src/configs/database.config.js'

if (fs.existsSync('.env')) {
  dotenv.config()
}

const env = process.env.NODE_ENV || 'development'
const config = databaseConfig[env]

const sequelize = new Sequelize(
  config.database,
  config.username,
  config.password,
  config
)

// ── Seed Data ──────────────────────────────────────────────────────

const SERVICES = [
  { name: 'Cardiology',       slug: 'cardiology',       iconName: 'Heart',       description: 'Comprehensive cardiac care including diagnostics, interventional procedures, and long-term heart health management.' },
  { name: 'Orthopedics',      slug: 'orthopedics',      iconName: 'Bone',        description: 'Expert care for bones, joints, and muscles — from sports injuries to joint replacement surgeries.' },
  { name: 'Neurology',        slug: 'neurology',        iconName: 'Brain',       description: 'Specialized diagnosis and treatment for disorders of the brain, spinal cord, and nervous system.' },
  { name: 'Pediatrics',       slug: 'pediatrics',       iconName: 'Baby',        description: 'Gentle, expert healthcare for infants, children, and teenagers in a warm and welcoming environment.' },
  { name: 'Dermatology',      slug: 'dermatology',      iconName: 'Microscope',  description: 'Medical and cosmetic treatment for all skin conditions, from acne and eczema to skin cancer screening.' },
  { name: 'General Medicine', slug: 'general-medicine', iconName: 'Stethoscope', description: 'Primary care for adults covering preventive health, chronic disease management, and routine check-ups.' },
  { name: 'Gastroenterology', slug: 'gastroenterology', iconName: 'Activity',    description: 'Expert in digestive disorders, colonoscopy, and management of inflammatory bowel disease.' },
  { name: 'Pulmonology',      slug: 'pulmonology',      iconName: 'Wind',        description: 'Diagnosis and management of lung conditions including asthma, COPD, sleep apnea, and respiratory infections.' },
  { name: 'Oncology',         slug: 'oncology',         iconName: 'Shield',      description: 'Dedicated oncology team focused on breast cancer, immunotherapy, and precision medicine approaches to cancer care.' },
]

// Doctor schedule helper — Mon-Sat availability with standard slots
// Slots vary per doctor to add realism
const STANDARD_SLOTS = [
  '09:00 AM', '09:30 AM', '10:00 AM', '10:30 AM',
  '11:00 AM', '11:30 AM', '12:00 PM',
  '02:00 PM', '02:30 PM', '03:00 PM', '03:30 PM',
  '04:00 PM', '04:30 PM', '05:00 PM'
]

const MORNING_SLOTS = ['09:00 AM', '09:30 AM', '10:00 AM', '10:30 AM', '11:00 AM', '11:30 AM', '12:00 PM']
const AFTERNOON_SLOTS = ['02:00 PM', '02:30 PM', '03:00 PM', '03:30 PM', '04:00 PM', '04:30 PM', '05:00 PM']

// Days: 1=Mon, 2=Tue, 3=Wed, 4=Thu, 5=Fri, 6=Sat (0=Sun is off for all)
const MON_FRI = [1, 2, 3, 4, 5]
const MON_SAT = [1, 2, 3, 4, 5, 6]
const TUE_SAT = [2, 3, 4, 5, 6]

const DOCTORS_DATA = [
  {
    name: 'Dr. Sarah Mitchell',
    specialty: 'Cardiology',
    serviceSlug: 'cardiology',
    photoUrl: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=400&q=80',
    yearsOfExperience: 14,
    rating: 4.9,
    reviewsCount: 312,
    bio: 'Board-certified cardiologist with over 14 years of experience in interventional cardiology and heart failure management.',
    education: 'MD, Johns Hopkins University School of Medicine',
    languages: ['English', 'Spanish'],
    scheduleDays: MON_FRI,
    scheduleSlots: STANDARD_SLOTS
  },
  {
    name: "Dr. James O'Connor",
    specialty: 'Orthopedic Surgery',
    serviceSlug: 'orthopedics',
    photoUrl: 'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=400&q=80',
    yearsOfExperience: 18,
    rating: 4.8,
    reviewsCount: 276,
    bio: 'Specialist in joint replacement surgery and sports medicine with an international training background.',
    education: 'MD, Harvard Medical School',
    languages: ['English'],
    scheduleDays: TUE_SAT,
    scheduleSlots: STANDARD_SLOTS
  },
  {
    name: 'Dr. Priya Nair',
    specialty: 'Neurology',
    serviceSlug: 'neurology',
    photoUrl: 'https://images.unsplash.com/photo-1594824476967-48c8b964273f?w=400&q=80',
    yearsOfExperience: 11,
    rating: 4.9,
    reviewsCount: 198,
    bio: 'Expert in stroke prevention, epilepsy management, and neurological rehabilitation with a patient-centered approach.',
    education: 'MD, Stanford University School of Medicine',
    languages: ['English', 'Hindi', 'Malayalam'],
    scheduleDays: MON_FRI,
    scheduleSlots: MORNING_SLOTS
  },
  {
    name: 'Dr. Marcus Webb',
    specialty: 'Pediatrics',
    serviceSlug: 'pediatrics',
    photoUrl: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=400&q=80',
    yearsOfExperience: 9,
    rating: 4.7,
    reviewsCount: 421,
    bio: 'Compassionate pediatrician dedicated to child health from newborns through adolescents, with a warm bedside manner.',
    education: 'MD, University of Pennsylvania',
    languages: ['English', 'French'],
    scheduleDays: MON_SAT,
    scheduleSlots: STANDARD_SLOTS
  },
  {
    name: 'Dr. Amelia Torres',
    specialty: 'Dermatology',
    serviceSlug: 'dermatology',
    photoUrl: 'https://images.unsplash.com/photo-1651008376811-b90baee60c1f?w=400&q=80',
    yearsOfExperience: 7,
    rating: 4.8,
    reviewsCount: 189,
    bio: 'Cosmetic and medical dermatologist specializing in skin cancer screening, acne treatment, and advanced laser therapies.',
    education: 'MD, Yale School of Medicine',
    languages: ['English', 'Spanish', 'Portuguese'],
    scheduleDays: [2, 4, 6], // Tue, Thu, Sat
    scheduleSlots: AFTERNOON_SLOTS
  },
  {
    name: 'Dr. David Kim',
    specialty: 'Gastroenterology',
    serviceSlug: 'gastroenterology',
    photoUrl: 'https://images.unsplash.com/photo-1582750433449-648ed127bb54?w=400&q=80',
    yearsOfExperience: 12,
    rating: 4.7,
    reviewsCount: 154,
    bio: 'Expert in digestive disorders, colonoscopy, and management of inflammatory bowel disease.',
    education: 'MD, Columbia University College of Physicians and Surgeons',
    languages: ['English', 'Korean'],
    scheduleDays: [1, 3, 5], // Mon, Wed, Fri
    scheduleSlots: STANDARD_SLOTS
  },
  {
    name: 'Dr. Rachel Hughes',
    specialty: 'Oncology',
    serviceSlug: 'oncology',
    photoUrl: 'https://images.unsplash.com/photo-1527613426441-4da17471b66d?w=400&q=80',
    yearsOfExperience: 16,
    rating: 4.9,
    reviewsCount: 203,
    bio: 'Dedicated oncologist focused on breast cancer, immunotherapy, and precision medicine approaches to cancer care.',
    education: 'MD, Mayo Clinic School of Medicine',
    languages: ['English'],
    scheduleDays: TUE_SAT,
    scheduleSlots: MORNING_SLOTS
  },
  {
    name: 'Dr. Leon Rosario',
    specialty: 'Pulmonology',
    serviceSlug: 'pulmonology',
    photoUrl: 'https://images.unsplash.com/photo-1607990281513-2c110a25bd8c?w=400&q=80',
    yearsOfExperience: 10,
    rating: 4.6,
    reviewsCount: 132,
    bio: 'Pulmonologist experienced in managing asthma, COPD, sleep apnea, and complex respiratory conditions.',
    education: 'MD, University of Michigan Medical School',
    languages: ['English', 'Spanish'],
    scheduleDays: MON_FRI,
    scheduleSlots: AFTERNOON_SLOTS
  }
]

const CONDITIONS_DATA = [
  { name: 'Heart Disease',         serviceSlug: 'cardiology' },
  { name: 'Hypertension',          serviceSlug: 'cardiology' },
  { name: 'Arrhythmia',            serviceSlug: 'cardiology' },
  { name: 'Chest Pain',            serviceSlug: 'cardiology' },
  { name: 'Knee Pain',             serviceSlug: 'orthopedics' },
  { name: 'Back Pain',             serviceSlug: 'orthopedics' },
  { name: 'Fracture',              serviceSlug: 'orthopedics' },
  { name: 'Sports Injury',         serviceSlug: 'orthopedics' },
  { name: 'Joint Replacement',     serviceSlug: 'orthopedics' },
  { name: 'Migraine',              serviceSlug: 'neurology' },
  { name: 'Epilepsy',              serviceSlug: 'neurology' },
  { name: 'Stroke',                serviceSlug: 'neurology' },
  { name: "Parkinson's Disease",   serviceSlug: 'neurology' },
  { name: 'Multiple Sclerosis',    serviceSlug: 'neurology' },
  { name: 'Childhood Fever',       serviceSlug: 'pediatrics' },
  { name: 'Child Growth Issues',   serviceSlug: 'pediatrics' },
  { name: 'Vaccinations',          serviceSlug: 'pediatrics' },
  { name: 'Asthma (Child)',        serviceSlug: 'pediatrics' },
  { name: 'Acne',                  serviceSlug: 'dermatology' },
  { name: 'Eczema',                serviceSlug: 'dermatology' },
  { name: 'Psoriasis',             serviceSlug: 'dermatology' },
  { name: 'Skin Allergy',          serviceSlug: 'dermatology' },
  { name: 'Skin Cancer Screening', serviceSlug: 'dermatology' },
  { name: 'Acid Reflux (GERD)',    serviceSlug: 'gastroenterology' },
  { name: 'Irritable Bowel',       serviceSlug: 'gastroenterology' },
  { name: 'Liver Disease',         serviceSlug: 'gastroenterology' },
  { name: 'Colonoscopy',           serviceSlug: 'gastroenterology' },
  { name: 'Breast Cancer',         serviceSlug: 'oncology' },
  { name: 'Lung Cancer',           serviceSlug: 'oncology' },
  { name: 'Chemotherapy',          serviceSlug: 'oncology' },
  { name: 'Asthma',                serviceSlug: 'pulmonology' },
  { name: 'COPD',                  serviceSlug: 'pulmonology' },
  { name: 'Sleep Apnea',           serviceSlug: 'pulmonology' },
  { name: 'Respiratory Infection', serviceSlug: 'pulmonology' },
]

const TESTIMONIALS_DATA = [
  {
    patientName: 'Robert Fernandez',
    city: 'MedCity, HC',
    quote: 'After years of struggling with my heart condition at other hospitals, Dr. Mitchell at NovaCare gave me clarity, a proper treatment plan, and genuine care. I feel like a new person.',
    avatarUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&q=80',
    rating: 5
  },
  {
    patientName: 'Melissa Grant',
    city: 'Lakewood, HC',
    quote: "From the moment I walked in, the staff made me feel at ease. Dr. Webb was incredible with my daughter — patient, kind, and extremely knowledgeable. We won't go anywhere else.",
    avatarUrl: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&q=80',
    rating: 5
  },
  {
    patientName: 'Daniel Park',
    city: 'Westbrook, HC',
    quote: 'The online booking system is seamless, and the appointment reminders were a nice touch. Dr. Torres resolved my skin condition in two visits — I only wish I\'d come sooner.',
    avatarUrl: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&q=80',
    rating: 5
  },
  {
    patientName: 'Anita Sharma',
    city: 'Riverside, HC',
    quote: "NovaCare's neurology team is exceptional. Dr. Nair listened carefully, ran the right tests, and had a comprehensive care plan ready within a week. The facility is also spotlessly clean.",
    avatarUrl: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=100&q=80',
    rating: 5
  }
]

const SITE_CONFIG_DATA = {
  key: 'contact',
  value: {
    name: 'NovaCare Medical Center',
    tagline: 'Your Health, Our Priority',
    address: '1234 Wellness Boulevard, MedCity, HC 56789',
    phone: '+1 (555) 234-5678',
    emergencyPhone: '+1 (555) 911-0000',
    email: 'hello@novacare.health',
    website: 'https://novacare.health',
    hours: {
      weekdays: '8:00 AM – 8:00 PM',
      saturday: '9:00 AM – 5:00 PM',
      sunday: 'Emergency Only'
    },
    social: {
      facebook: 'https://facebook.com/novacarehealth',
      twitter: 'https://twitter.com/novacarehealth',
      instagram: 'https://instagram.com/novacarehealth',
      linkedin: 'https://linkedin.com/company/novacarehealth'
    },
    stats: {
      specialists: 50,
      patientsServed: 20000,
      yearsOfExcellence: 25,
      icuBeds: 120
    }
  }
}

// ── Seed Execution ─────────────────────────────────────────────────

async function seed () {
  console.log('\n🌱  NovaCare Seed Script Starting...\n')

  try {
    await sequelize.authenticate()
    console.log('✅  Database connected (Neon PostgreSQL)\n')

    // ── Truncate in reverse dependency order ──────────────────────
    console.log('🗑️   Clearing existing data...')
    await sequelize.query('TRUNCATE TABLE site_configs, testimonials, appointments, conditions, doctor_schedules, doctors, services RESTART IDENTITY CASCADE')
    console.log('     Done.\n')

    // ── 1. Services ───────────────────────────────────────────────
    console.log('📁  Seeding services...')
    for (const s of SERVICES) {
      await sequelize.query(
        `INSERT INTO services (name, slug, icon_name, description, created_at, updated_at)
         VALUES (:name, :slug, :iconName, :description, NOW(), NOW())`,
        {
          replacements: { name: s.name, slug: s.slug, iconName: s.iconName, description: s.description },
          type: Sequelize.QueryTypes.INSERT
        }
      )
    }
    const [serviceResults] = await sequelize.query('SELECT id, slug FROM services')
    const serviceMap = {} // slug → id
    serviceResults.forEach(row => { serviceMap[row.slug] = row.id })
    console.log(`     ✅  ${serviceResults.length} services inserted.\n`)

    // ── 2. Doctors ────────────────────────────────────────────────
    console.log('👨‍⚕️   Seeding doctors...')
    for (const doc of DOCTORS_DATA) {
      const serviceId = serviceMap[doc.serviceSlug]
      const [inserted] = await sequelize.query(
        `INSERT INTO doctors
          (name, specialty, service_id, photo_url, years_of_experience, rating, reviews_count, bio, education, languages, is_active, created_at, updated_at)
         VALUES
          (:name, :specialty, :serviceId, :photoUrl, :yearsOfExperience, :rating, :reviewsCount, :bio, :education, ARRAY[:languages]::varchar[], true, NOW(), NOW())
         RETURNING id`,
        {
          replacements: {
            name: doc.name,
            specialty: doc.specialty,
            serviceId,
            photoUrl: doc.photoUrl,
            yearsOfExperience: doc.yearsOfExperience,
            rating: doc.rating,
            reviewsCount: doc.reviewsCount,
            bio: doc.bio,
            education: doc.education,
            languages: doc.languages
          },
          type: Sequelize.QueryTypes.INSERT
        }
      )
      const doctorId = inserted[0].id

      // Insert schedule rows for each working day
      for (const day of doc.scheduleDays) {
        // Build the ARRAY literal manually — Sequelize doesn't interpolate arrays in ARRAY[]
        const slotsLiteral = doc.scheduleSlots.map(s => `'${s}'`).join(',')
        await sequelize.query(
          `INSERT INTO doctor_schedules (doctor_id, day_of_week, slots, created_at, updated_at)
           VALUES (${doctorId}, ${day}, ARRAY[${slotsLiteral}]::varchar[], NOW(), NOW())`
        )
      }
      console.log(`     ✅  ${doc.name} (id: ${doctorId}) — ${doc.scheduleDays.length} schedule days`)
    }

    // ── 3. Conditions ─────────────────────────────────────────────
    console.log('\n🏥  Seeding conditions...')
    for (const c of CONDITIONS_DATA) {
      const svcId = serviceMap[c.serviceSlug] || null
      await sequelize.query(
        `INSERT INTO conditions (name, service_id, created_at, updated_at)
         VALUES (:name, :serviceId, NOW(), NOW())`,
        { replacements: { name: c.name, serviceId: svcId }, type: Sequelize.QueryTypes.INSERT }
      )
    }
    console.log(`     ✅  ${CONDITIONS_DATA.length} conditions inserted.\n`)

    // ── 4. Testimonials ───────────────────────────────────────────
    console.log('💬  Seeding testimonials...')
    for (const t of TESTIMONIALS_DATA) {
      await sequelize.query(
        `INSERT INTO testimonials (patient_name, city, quote, avatar_url, rating, created_at, updated_at)
         VALUES (:patientName, :city, :quote, :avatarUrl, :rating, NOW(), NOW())`,
        {
          replacements: { patientName: t.patientName, city: t.city, quote: t.quote, avatarUrl: t.avatarUrl, rating: t.rating },
          type: Sequelize.QueryTypes.INSERT
        }
      )
    }
    console.log(`     ✅  ${TESTIMONIALS_DATA.length} testimonials inserted.\n`)

    // ── 5. Site Config ────────────────────────────────────────────
    console.log('⚙️   Seeding site config...')
    await sequelize.query(
      `INSERT INTO site_configs (key, value, created_at, updated_at)
       VALUES (:key, :value::jsonb, NOW(), NOW())`,
      {
        replacements: { key: SITE_CONFIG_DATA.key, value: JSON.stringify(SITE_CONFIG_DATA.value) },
        type: Sequelize.QueryTypes.INSERT
      }
    )
    console.log('     ✅  Site config inserted.\n')

    console.log('🎉  Seed complete! NovaCare database is ready.\n')
  } catch (error) {
    console.error('\n❌  Seed failed:', error.message)
    console.error(error)
    process.exit(1)
  } finally {
    await sequelize.close()
  }
}

seed()
