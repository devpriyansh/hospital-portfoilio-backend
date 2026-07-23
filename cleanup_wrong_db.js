/**
 * CLEANUP SCRIPT — Drop all NovaCare hospital tables from the WRONG database.
 * Run this against the Kid's Website Neon DB to undo accidental table creation.
 *
 * Usage: node cleanup_wrong_db.js
 */

import dotenv from 'dotenv'
import { Sequelize } from 'sequelize'

// Hardcode the WRONG database credentials to ensure we only clean that DB
const sequelize = new Sequelize(
  'neondb',
  'neondb_owner',
  'npg_blI6eNcCJGp5',
  {
    host: 'ep-odd-silence-at5ywepn-pooler.c-9.us-east-1.aws.neon.tech',
    port: 5432,
    dialect: 'postgres',
    dialectOptions: {
      ssl: { require: true, rejectUnauthorized: false }
    },
    logging: false
  }
)

const DROP_SQL = `
DROP TABLE IF EXISTS site_configs CASCADE;
DROP TABLE IF EXISTS testimonials CASCADE;
DROP TABLE IF EXISTS appointments CASCADE;
DROP TABLE IF EXISTS conditions CASCADE;
DROP TABLE IF EXISTS doctor_schedules CASCADE;
DROP TABLE IF EXISTS doctors CASCADE;
DROP TABLE IF EXISTS services CASCADE;

-- Also drop the appointment status ENUM type if it was created
DROP TYPE IF EXISTS "enum_appointments_status" CASCADE;
`

async function cleanup () {
  console.log('\n🧹  Cleaning up hospital tables from the WRONG database...')
  console.log('    Host: ep-odd-silence-at5ywepn-pooler.c-9.us-east-1.aws.neon.tech')
  console.log('    DB:   neondb\n')

  try {
    await sequelize.authenticate()
    console.log('✅  Connected.\n')

    await sequelize.query(DROP_SQL)
    console.log('✅  All hospital tables dropped from the Kid\'s Website DB.\n')
    console.log('    Tables removed:')
    console.log('      - site_configs')
    console.log('      - testimonials')
    console.log('      - appointments')
    console.log('      - conditions')
    console.log('      - doctor_schedules')
    console.log('      - doctors')
    console.log('      - services\n')
    console.log('    The Kid\'s Website tables (users, children, quizzes, etc.) are UNTOUCHED.\n')
    console.log('🎉  Cleanup complete! Now update .env with the hospital-portfolio DB credentials\n')
    console.log('    and run: node create_tables.js && node seed.js\n')
  } catch (error) {
    console.error('❌  Cleanup failed:', error.message)
    process.exit(1)
  } finally {
    await sequelize.close()
  }
}

cleanup()
