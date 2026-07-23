# NovaCare Medical Center — Backend API

> Production-ready Node.js/Express backend powering the NovaCare hospital website.  
> Stack: **Express 5 · Sequelize · PostgreSQL (Neon)**

---

## Quick Start

### 1. Install dependencies

```bash
cd hospital-portfolio-backend/backend
npm install
```

### 2. Configure environment

```bash
cp .env.example .env
# Edit .env and fill in your Neon DB credentials
```

### 3. Create database tables

```bash
npm run babel-node node_modules/.bin/sequelize-cli db:migrate
```

Or use the `.sequelizerc` migration runner:

```bash
npx sequelize-cli db:migrate
```

### 4. Seed the database

```bash
node seed.js
```

This populates: **9 services, 8 doctors, weekly schedules, 34 conditions, 4 testimonials, 1 site config**.

### 5. Start the server

```bash
# Development (hot-reload)
npm run start:dev

# Production
npm start
```

The API will be available at `http://localhost:3000`.

---

## API Reference

All endpoints return JSON in the format:
- Success: `{ success: true, data: ... }`
- Error: `{ success: false, message: "...", traceId: "..." }`

### Health Check

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/health-check` | DB connectivity status |

### Doctors

| Method | Endpoint | Query Params | Description |
|--------|----------|--------------|-------------|
| GET | `/api/v1/doctors` | `specialty`, `search`, `available` | List active doctors |
| GET | `/api/v1/doctors/:id` | — | Single doctor with schedule |

**Examples:**
```
GET /api/v1/doctors?specialty=Cardiology
GET /api/v1/doctors?search=Mitchell
GET /api/v1/doctors?available=true
GET /api/v1/doctors/1
```

### Services

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/v1/services` | All hospital departments |

### Conditions

| Method | Endpoint | Query Params | Description |
|--------|----------|--------------|-------------|
| GET | `/api/v1/conditions` | `serviceId` | All conditions/diseases |

### Slots

| Method | Endpoint | Query Params | Description |
|--------|----------|--------------|-------------|
| GET | `/api/v1/slots` | `doctorId` *(required)*, `date` *(required, YYYY-MM-DD)* | Available time slots |

**Example:**
```
GET /api/v1/slots?doctorId=1&date=2026-07-23
Response: { success: true, data: ["09:00 AM", "10:00 AM", "11:00 AM"] }
```

### Appointments

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/v1/appointments` | Create appointment *(rate-limited: 5/min/IP)* |
| GET | `/api/v1/appointments/:bookingId` | Fetch appointment details |

**POST body:**
```json
{
  "doctorId": 1,
  "date": "2026-07-23",
  "time": "09:00 AM",
  "patientName": "John Stevenson",
  "phone": "+1 555 000 0000",
  "email": "john@example.com",
  "dob": "1990-05-14",
  "reason": "Chest pain and shortness of breath"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Appointment confirmed successfully.",
  "data": {
    "bookingId": "NCT-2026-4382",
    "status": "confirmed",
    "appointmentDate": "2026-07-23",
    "appointmentTime": "09:00 AM",
    "patientName": "John Stevenson",
    "doctor": { "name": "Dr. Sarah Mitchell", "specialty": "Cardiology" }
  }
}
```

### Testimonials

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/v1/testimonials` | All patient testimonials |

### Site Config

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/v1/config` | Address, phone, hours, social links |

---

## Project Structure

```
backend/
├── index.js                          # Server entry point
├── seed.js                           # Database seeder
├── .env.example                      # Environment template
├── src/
│   ├── configs/
│   │   ├── app.config.js             # Convict configuration
│   │   └── database.config.js        # Sequelize DB config (Neon SSL)
│   ├── db/
│   │   ├── models/
│   │   │   ├── index.js              # Model registry
│   │   │   ├── service.model.js
│   │   │   ├── doctor.model.js
│   │   │   ├── doctorSchedule.model.js
│   │   │   ├── condition.model.js
│   │   │   ├── appointment.model.js
│   │   │   ├── testimonial.model.js
│   │   │   └── siteConfig.model.js
│   │   └── migrations/
│   │       └── 001_create_hospital_tables.js
│   ├── libs/
│   │   ├── logger.js                 # Winston logger wrapper
│   │   └── gracefulShutDown.js
│   ├── rest-resources/
│   │   ├── index.js                  # Express app setup
│   │   ├── controllers/
│   │   │   ├── doctors.controller.js
│   │   │   ├── services.controller.js
│   │   │   ├── conditions.controller.js
│   │   │   ├── slots.controller.js
│   │   │   ├── appointments.controller.js
│   │   │   ├── testimonials.controller.js
│   │   │   └── config.controller.js
│   │   ├── middlewares/
│   │   │   ├── context.middleware.js
│   │   │   ├── errorHandler.middleware.js
│   │   │   └── rateLimiter.middleware.js
│   │   └── routes/
│   │       ├── index.js
│   │       └── api/
│   │           ├── index.js
│   │           └── v1/
│   │               ├── index.js
│   │               ├── doctors.routes.js
│   │               ├── services.routes.js
│   │               ├── conditions.routes.js
│   │               ├── slots.routes.js
│   │               ├── appointments.routes.js
│   │               ├── testimonials.routes.js
│   │               └── config.routes.js
│   ├── services/
│   │   └── hospital/
│   │       ├── getDoctors.service.js
│   │       ├── getDoctorById.service.js
│   │       ├── getAvailableSlots.service.js
│   │       ├── createAppointment.service.js
│   │       └── getAppointmentByBookingId.service.js
│   └── utils/
│       ├── bookingId.utils.js
│       └── sanitize.utils.js
```

---

## Security

- **Helmet** — security HTTP headers
- **CORS** — configured per `CORS_ORIGIN` env var (default: `http://localhost:5173`)
- **Rate limiting** — 5 POST /appointments per minute per IP
- **XSS sanitization** — all user string inputs sanitized via `xss` package
- **Unique DB index** — `(doctor_id, appointment_date, appointment_time)` prevents race-condition double-bookings
- **Input validation** — manual validation with clear error messages on all POST endpoints

---

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `NODE_ENV` | Environment | `development` |
| `PORT` | Server port | `3000` |
| `DB_HOST` | Neon PostgreSQL host | — |
| `DB_PORT` | DB port | `5432` |
| `DB_USERNAME` | DB user | — |
| `DB_PASSWORD` | DB password | — |
| `DB_NAME` | Database name | `neondb` |
| `CORS_ORIGIN` | Allowed frontend origin | `http://localhost:5173` |
| `RATE_LIMIT_WINDOW_MS` | Rate limit window (ms) | `60000` |
| `RATE_LIMIT_MAX` | Max requests per window | `5` |
| `LOG_LEVEL` | Logging level | `debug` |
