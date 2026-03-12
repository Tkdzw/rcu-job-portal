# RCU Job Portal

A production-ready job portal system built with Next.js 14, TypeScript, MySQL, and Prisma. Connects talented professionals with leading organisations across Zimbabwe and beyond.

![RCU Job Portal](public/preview.png)

---

## 🚀 Features

### For Job Seekers
- ✅ Register & login securely (JWT-based auth)
- ✅ Browse & search job listings with filters
- ✅ Apply for jobs with cover letters
- ✅ Upload resume/CV (PDF, DOC, DOCX)
- ✅ Track application status in real-time
- ✅ Personal dashboard with application history

### For HR / Administrators
- ✅ Post & manage job listings
- ✅ Set application deadlines with countdown
- ✅ Review all applications per job
- ✅ Update application status (6 stages)
- ✅ Add internal review notes per candidate
- ✅ Download applicant CVs
- ✅ Admin dashboard with analytics

### Platform
- ✅ Role-based access control (USER / HR / ADMIN)
- ✅ Secure password hashing (bcrypt)
- ✅ Rate limiting on auth endpoints
- ✅ Server-side rendering (SSR) with Next.js App Router
- ✅ TanStack Query for client-side data fetching
- ✅ Paginated job listings & applications
- ✅ Docker + Docker Compose setup
- ✅ GitHub Actions CI/CD pipeline

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 14 (App Router) |
| Language | TypeScript |
| Database | MySQL 8.0 |
| ORM | Prisma |
| Auth | JWT (jose) + HTTP-only cookies |
| Styling | TailwindCSS |
| State | TanStack Query |
| Validation | Zod |
| Password | bcryptjs |
| Container | Docker + Docker Compose |
| CI/CD | GitHub Actions |

---

## 📁 Project Structure

```
rcu-job-portal/
├── app/
│   ├── api/
│   │   ├── auth/
│   │   │   ├── login/        # POST /api/auth/login
│   │   │   ├── logout/       # POST /api/auth/logout
│   │   │   ├── me/           # GET  /api/auth/me
│   │   │   └── register/     # POST /api/auth/register
│   │   ├── applications/
│   │   │   ├── [id]/         # GET/PATCH /api/applications/:id
│   │   │   └── route.ts      # GET/POST  /api/applications
│   │   ├── jobs/
│   │   │   ├── [id]/         # GET/PATCH/DELETE /api/jobs/:id
│   │   │   └── route.ts      # GET/POST  /api/jobs
│   │   └── users/
│   │       ├── profile/      # PATCH /api/users/profile
│   │       └── upload/       # POST  /api/users/upload
│   ├── admin/                # HR/Admin pages
│   │   ├── page.tsx          # /admin - Dashboard
│   │   ├── jobs/
│   │   │   ├── page.tsx      # /admin/jobs
│   │   │   ├── create/       # /admin/jobs/create
│   │   │   └── [id]/         # /admin/jobs/:id
│   │   └── applications/
│   │       ├── page.tsx      # /admin/applications
│   │       └── [id]/         # /admin/applications/:id
│   ├── dashboard/            # User dashboard pages
│   │   ├── page.tsx          # /dashboard
│   │   ├── applications/     # /dashboard/applications
│   │   └── profile/          # /dashboard/profile
│   ├── jobs/                 # Public job pages
│   │   ├── page.tsx          # /jobs
│   │   └── [id]/             # /jobs/:id
│   ├── login/                # /login
│   ├── register/             # /register
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx              # / (homepage)
├── components/
│   ├── jobs/
│   │   ├── ApplyButton.tsx
│   │   └── JobsClient.tsx
│   └── layout/
│       └── Navbar.tsx
├── lib/
│   ├── auth.ts               # JWT utilities
│   ├── prisma.ts             # Prisma client
│   ├── utils.ts              # Shared utilities
│   └── validations.ts        # Zod schemas
├── prisma/
│   ├── schema.prisma          # Database schema
│   └── seed.ts               # Database seeder
├── types/
│   └── index.ts              # TypeScript types
├── .github/
│   └── workflows/
│       └── ci.yml            # GitHub Actions CI/CD
├── docker/
│   └── mysql-init.sql
├── docker-compose.yml
├── Dockerfile
├── middleware.ts             # Auth middleware
├── .env.example
└── README.md
```

---

## 🗄️ Database Schema

```prisma
User          (id, name, email, password, role, phone, resumeUrl)
Job           (id, title, description, requirements, location, salaryRange, deadline, status)
Application   (id, userId, jobId, coverLetter, resumeUrl, status)
Review        (id, applicationId, hrId, notes)
```

**Application Status Flow:**
```
SUBMITTED → UNDER_REVIEW → SHORTLISTED → INTERVIEW → ACCEPTED
                                                    ↘ REJECTED
```

---

## ⚡ Quick Start

### Prerequisites
- Node.js 18+
- MySQL 8.0 (or use Docker)
- npm

### 1. Clone & Install

```bash
git clone https://github.com/your-org/rcu-job-portal.git
cd rcu-job-portal
npm install
```

### 2. Environment Setup

```bash
cp .env.example .env
```

Edit `.env`:
```env
DATABASE_URL="mysql://user:password@localhost:3306/rcu_job_portal"
JWT_SECRET="your-super-secret-jwt-key"
NEXT_PUBLIC_APP_URL="http://localhost:3000"
```

### 3. Database Setup

```bash
# Push schema to database
npm run db:push

# Generate Prisma client
npm run db:generate

# Seed with demo data
npm run db:seed
```

### 4. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

---

## 🐳 Docker Setup

### Run with Docker Compose (Recommended)

```bash
# Copy and configure environment
cp .env.example .env

# Start all services (app + MySQL)
docker-compose up -d

# Run database migrations
docker-compose exec app npx prisma db push

# Seed database (optional)
docker-compose exec app npm run db:seed

# View logs
docker-compose logs -f app
```

**Services:**
- App: http://localhost:3000
- MySQL: localhost:3306

### Stop Services

```bash
docker-compose down           # Stop containers
docker-compose down -v        # Stop + remove volumes
```

---

## 🔐 Demo Accounts

After seeding the database:

| Role | Email | Password |
|------|-------|----------|
| Job Seeker | user@demo.com | Demo@123 |
| HR Manager | hr@demo.com | Demo@123 |
| Admin | admin@demo.com | Demo@123 |

---

## 🔌 API Reference

### Authentication
```
POST /api/auth/register   - Create new account
POST /api/auth/login      - Login
POST /api/auth/logout     - Logout
GET  /api/auth/me         - Get current user
```

### Jobs
```
GET    /api/jobs           - List jobs (with filters, pagination)
POST   /api/jobs           - Create job [HR/ADMIN]
GET    /api/jobs/:id       - Get job details
PATCH  /api/jobs/:id       - Update job [HR/ADMIN]
DELETE /api/jobs/:id       - Delete job [ADMIN]
```

**Query params for GET /api/jobs:**
- `search` - Full-text search
- `location` - Filter by location
- `status` - OPEN | CLOSED | ALL
- `sortBy` - postedDate | deadline | title
- `page`, `limit` - Pagination

### Applications
```
GET   /api/applications        - List applications (filtered by role)
POST  /api/applications        - Submit application [USER]
GET   /api/applications/:id    - Get application detail
PATCH /api/applications/:id    - Update status or add note [HR/ADMIN]
```

### Users
```
PATCH /api/users/profile   - Update profile
POST  /api/users/upload    - Upload resume/CV
```

---

## 🚀 Deployment

### Server Requirements
- VPS with Docker + Docker Compose installed
- Domain name with SSL (Let's Encrypt recommended)
- Port 3000 (or behind Nginx reverse proxy)

### Production Deployment

1. **Set up GitHub Secrets:**
   - `SSH_HOST` - Server IP/hostname
   - `SSH_USER` - SSH username
   - `SSH_PRIVATE_KEY` - SSH private key
   - `PRODUCTION_URL` - Your domain

2. **On your server:**
```bash
mkdir -p /opt/rcu-job-portal
cd /opt/rcu-job-portal

# Create production .env
cat > .env << EOF
DATABASE_URL=mysql://rcu_user:STRONG_PASSWORD@mysql:3306/rcu_job_portal
JWT_SECRET=CHANGE_THIS_TO_RANDOM_64_CHAR_STRING
MYSQL_ROOT_PASSWORD=STRONG_ROOT_PASSWORD
MYSQL_PASSWORD=STRONG_PASSWORD
NEXT_PUBLIC_APP_URL=https://yourdomain.com
APP_URL=https://yourdomain.com
EOF

# Copy docker-compose.yml to server
# Then start:
docker-compose up -d
docker-compose exec app npx prisma migrate deploy
```

3. **Push to `main` branch** — GitHub Actions will:
   - Run type checks and linting
   - Build Next.js
   - Build and push Docker image to GHCR
   - SSH into server and deploy

### Nginx Reverse Proxy (Recommended)

```nginx
server {
    listen 80;
    server_name yourdomain.com;
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name yourdomain.com;

    ssl_certificate /etc/letsencrypt/live/yourdomain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/yourdomain.com/privkey.pem;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    }

    # Static file caching
    location /_next/static {
        proxy_pass http://localhost:3000;
        add_header Cache-Control "public, max-age=31536000, immutable";
    }
}
```

---

## 🔒 Security

- Passwords hashed with **bcrypt** (12 rounds)
- Auth via **HTTP-only, secure cookies** (no XSS exposure)
- **JWT** signed with HS256
- **Role-based middleware** on all protected routes
- **Zod validation** on all API inputs
- **Rate limiting** on auth endpoints (IP-based)
- **CSRF** protection via SameSite cookie policy
- File upload validation (type + size checks)
- SQL injection prevention via Prisma ORM (parameterised queries)

---

## 📊 Performance

- **SSR** for job listings and detail pages
- **React Query** caching for client data
- **Database indexing** on email, role, status, deadline
- **Pagination** on all list endpoints
- **Docker layer caching** in CI/CD
- Next.js **image optimisation**

---

## 🧪 Testing

```bash
npm test          # Run all tests
npm run test:watch # Watch mode
```

---

## 📜 Scripts

| Script | Description |
|--------|-------------|
| `npm run dev` | Development server |
| `npm run build` | Production build |
| `npm run start` | Production server |
| `npm run lint` | Run ESLint |
| `npm run type-check` | TypeScript check |
| `npm run db:push` | Push schema to DB |
| `npm run db:migrate` | Run migrations |
| `npm run db:seed` | Seed demo data |
| `npm run db:studio` | Open Prisma Studio |

---

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

## 📄 License

MIT © RCU Job Portal
