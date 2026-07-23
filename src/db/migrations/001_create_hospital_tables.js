'use strict'

/**
 * Migration: 001 — Create NovaCare Hospital Tables
 * Creates: services, doctors, doctor_schedules, conditions,
 *          appointments, testimonials, site_configs
 */
export async function up (queryInterface, Sequelize) {
  const transaction = await queryInterface.sequelize.transaction()

  try {
    // ── 1. services ─────────────────────────────────────────────
    await queryInterface.createTable('services', {
      id: {
        type: Sequelize.BIGINT,
        autoIncrement: true,
        primaryKey: true,
        allowNull: false
      },
      name: { type: Sequelize.STRING(100), allowNull: false },
      slug: { type: Sequelize.STRING(100), allowNull: false, unique: true },
      icon_name: { type: Sequelize.STRING(50), allowNull: true },
      description: { type: Sequelize.TEXT, allowNull: true },
      image_url: { type: Sequelize.STRING(500), allowNull: true },
      created_at: { type: Sequelize.DATE, allowNull: false },
      updated_at: { type: Sequelize.DATE, allowNull: false }
    }, { transaction })

    // ── 2. doctors ───────────────────────────────────────────────
    await queryInterface.createTable('doctors', {
      id: {
        type: Sequelize.BIGINT,
        autoIncrement: true,
        primaryKey: true,
        allowNull: false
      },
      name: { type: Sequelize.STRING(150), allowNull: false },
      specialty: { type: Sequelize.STRING(100), allowNull: false },
      service_id: {
        type: Sequelize.BIGINT,
        allowNull: true,
        references: { model: 'services', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL'
      },
      photo_url: { type: Sequelize.STRING(500), allowNull: true },
      years_of_experience: { type: Sequelize.INTEGER, allowNull: false, defaultValue: 0 },
      rating: { type: Sequelize.FLOAT, allowNull: false, defaultValue: 4.5 },
      reviews_count: { type: Sequelize.INTEGER, allowNull: false, defaultValue: 0 },
      bio: { type: Sequelize.TEXT, allowNull: true },
      education: { type: Sequelize.STRING(300), allowNull: true },
      languages: { type: Sequelize.ARRAY(Sequelize.STRING), allowNull: false, defaultValue: ['English'] },
      is_active: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: true },
      created_at: { type: Sequelize.DATE, allowNull: false },
      updated_at: { type: Sequelize.DATE, allowNull: false }
    }, { transaction })

    // ── 3. doctor_schedules ──────────────────────────────────────
    await queryInterface.createTable('doctor_schedules', {
      id: {
        type: Sequelize.BIGINT,
        autoIncrement: true,
        primaryKey: true,
        allowNull: false
      },
      doctor_id: {
        type: Sequelize.BIGINT,
        allowNull: false,
        references: { model: 'doctors', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE'
      },
      day_of_week: { type: Sequelize.INTEGER, allowNull: false, comment: '0=Sun 1=Mon ... 6=Sat' },
      slots: { type: Sequelize.ARRAY(Sequelize.STRING), allowNull: false, defaultValue: [] },
      created_at: { type: Sequelize.DATE, allowNull: false },
      updated_at: { type: Sequelize.DATE, allowNull: false }
    }, { transaction })

    // ── 4. conditions ────────────────────────────────────────────
    await queryInterface.createTable('conditions', {
      id: {
        type: Sequelize.BIGINT,
        autoIncrement: true,
        primaryKey: true,
        allowNull: false
      },
      name: { type: Sequelize.STRING(150), allowNull: false },
      service_id: {
        type: Sequelize.BIGINT,
        allowNull: true,
        references: { model: 'services', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL'
      },
      created_at: { type: Sequelize.DATE, allowNull: false },
      updated_at: { type: Sequelize.DATE, allowNull: false }
    }, { transaction })

    // ── 5. appointments ──────────────────────────────────────────
    await queryInterface.createTable('appointments', {
      id: {
        type: Sequelize.BIGINT,
        autoIncrement: true,
        primaryKey: true,
        allowNull: false
      },
      booking_id: { type: Sequelize.STRING(30), allowNull: false, unique: true },
      patient_name: { type: Sequelize.STRING(200), allowNull: false },
      phone: { type: Sequelize.STRING(30), allowNull: false },
      email: { type: Sequelize.STRING(255), allowNull: false },
      dob: { type: Sequelize.DATEONLY, allowNull: true },
      reason: { type: Sequelize.TEXT, allowNull: true },
      doctor_id: {
        type: Sequelize.BIGINT,
        allowNull: false,
        references: { model: 'doctors', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT'
      },
      appointment_date: { type: Sequelize.DATEONLY, allowNull: false },
      appointment_time: { type: Sequelize.STRING(15), allowNull: false },
      status: {
        type: Sequelize.ENUM('confirmed', 'cancelled', 'completed'),
        allowNull: false,
        defaultValue: 'confirmed'
      },
      created_at: { type: Sequelize.DATE, allowNull: false },
      updated_at: { type: Sequelize.DATE, allowNull: false }
    }, { transaction })

    // Unique index to prevent double-booking
    await queryInterface.addIndex('appointments', ['doctor_id', 'appointment_date', 'appointment_time'], {
      name: 'appointments_doctor_date_time_unique',
      unique: true,
      transaction
    })

    // ── 6. testimonials ──────────────────────────────────────────
    await queryInterface.createTable('testimonials', {
      id: {
        type: Sequelize.BIGINT,
        autoIncrement: true,
        primaryKey: true,
        allowNull: false
      },
      patient_name: { type: Sequelize.STRING(150), allowNull: false },
      city: { type: Sequelize.STRING(100), allowNull: true },
      quote: { type: Sequelize.TEXT, allowNull: false },
      avatar_url: { type: Sequelize.STRING(500), allowNull: true },
      rating: { type: Sequelize.INTEGER, allowNull: false, defaultValue: 5 },
      created_at: { type: Sequelize.DATE, allowNull: false },
      updated_at: { type: Sequelize.DATE, allowNull: false }
    }, { transaction })

    // ── 7. site_configs ──────────────────────────────────────────
    await queryInterface.createTable('site_configs', {
      id: {
        type: Sequelize.BIGINT,
        autoIncrement: true,
        primaryKey: true,
        allowNull: false
      },
      key: { type: Sequelize.STRING(100), allowNull: false, unique: true },
      value: { type: Sequelize.JSONB, allowNull: false },
      created_at: { type: Sequelize.DATE, allowNull: false },
      updated_at: { type: Sequelize.DATE, allowNull: false }
    }, { transaction })

    await transaction.commit()
  } catch (error) {
    await transaction.rollback()
    throw error
  }
}

export async function down (queryInterface) {
  const transaction = await queryInterface.sequelize.transaction()
  try {
    await queryInterface.dropTable('site_configs', { transaction })
    await queryInterface.dropTable('testimonials', { transaction })
    await queryInterface.dropTable('appointments', { transaction })
    await queryInterface.dropTable('conditions', { transaction })
    await queryInterface.dropTable('doctor_schedules', { transaction })
    await queryInterface.dropTable('doctors', { transaction })
    await queryInterface.dropTable('services', { transaction })
    await transaction.commit()
  } catch (error) {
    await transaction.rollback()
    throw error
  }
}
