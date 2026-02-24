<p align="center">
  <img src="https://img.shields.io/badge/Laravel-12-FF2D20?style=for-the-badge&logo=laravel&logoColor=white" alt="Laravel 12">
  <img src="https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black" alt="React 19">
  <img src="https://img.shields.io/badge/Inertia.js-2.0-6C47FF?style=for-the-badge" alt="Inertia.js">
  <img src="https://img.shields.io/badge/PHP-8.4-777BB4?style=for-the-badge&logo=php&logoColor=white" alt="PHP 8.4">
  <img src="https://img.shields.io/badge/TypeScript-5.x-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript">
</p>

# 📻 Radio Azura

A powerful, self-hosted web radio management suite built with **Laravel 12**, **React**, and **Inertia.js**. Manage internet radio stations with Auto-DJ, live broadcasting, listener analytics, and a stunning modern UI — all from a single dashboard.

---

## ✨ Features

### 🎵 Station Management

- Create and manage unlimited radio stations with timezone support
- Mount point auto-assignment and management
- Station config versioning with rollback capability
- Programs/shows scheduling (recurring weekly)

### 🎶 Media & Playlists

- Drag-and-drop media upload with automatic metadata extraction (FFprobe)
- ID3 tag editing (title, artist, album, genre)
- Waveform visualization
- Smart playlists with sequential, shuffle, and weighted playback
- Scheduled playlists with conflict detection

### 🤖 Auto-DJ (Liquidsoap)

- Fully automated DJ with intelligent track selection
- **6-rule engine**: artist separation, track rotation, genre balancing, time-of-day restrictions, explicit content filtering, jingle spacing
- Crossfade with configurable duration
- EBU R128 volume normalization
- Silence detection and dead-air prevention
- Source switching with automatic failover

### 🎙️ Live Broadcasting

- DJ accounts with individual credentials
- Live source priority switching
- Automatic fallback to Auto-DJ on disconnect
- Stream health monitoring with auto-restart

### 📊 Analytics & Reporting

- Real-time listener count tracking
- Session-based listener analytics
- Song history with play tracking
- Compliance/royalty export reports
- Listener heartbeat API

### 🌐 Public Features

- Embeddable web player
- Public station pages
- Now Playing API
- Listener song request system (with rate limiting)

### 🔗 Integrations

- Webhooks with HMAC-SHA256 signing secrets
- Auto-generated signing keys (`whsec_` prefix)
- RESTful API v1 with API key authentication
- CDN edge node distribution

### 🔒 Security

- Role-based access control (Super Admin, Admin, DJ)
- API key management (create, revoke, delete)
- Security headers (CSP, HSTS, X-Frame-Options, Referrer-Policy)
- Automated stream key rotation
- Audit logging

### 🛠️ Operations

- Docker deployment (PHP-FPM + Nginx + MySQL + Redis)
- Automated backups (database + configs + optional media)
- One-command restore from backup
- Automated cleanup (temp files, orphaned media, analytics compaction)
- First-run setup wizard with dependency validation
- Structured logging (streaming, security, audit channels)
- In-dashboard log viewer

---

## 🚀 Quick Start

### Prerequisites

- PHP 8.4+
- Composer
- Node.js 22+
- MySQL 8.0+
- FFmpeg & FFprobe
- Icecast2 (for streaming)
- Liquidsoap (for Auto-DJ)

### Installation

```bash
# Clone the repository
git clone https://github.com/your-org/radio-azura.git
cd radio-azura

# Install dependencies
composer install
npm install

# Configure environment
cp .env.example .env
# Edit .env with your database credentials

# Run the setup wizard
php artisan radio:setup

# Build frontend assets
npm run build

# Start the server
php artisan serve
```

### Docker Deployment

```bash
# Copy Docker environment template
cp .env.docker .env

# Edit .env with your settings, then:
docker compose up -d

# The app will be available at http://localhost
```

---

## 🏗️ Tech Stack

| Layer         | Technology                           |
| ------------- | ------------------------------------ |
| **Backend**   | Laravel 12, PHP 8.4                  |
| **Frontend**  | React 19, TypeScript, Inertia.js 2.0 |
| **Styling**   | Tailwind CSS, Radix UI, Lucide Icons |
| **Database**  | MySQL 8.0                            |
| **Cache**     | Redis (optional, database fallback)  |
| **Streaming** | Icecast2 + Liquidsoap                |
| **Audio**     | FFmpeg, FFprobe                      |
| **Queue**     | Laravel Queue (database driver)      |
| **Auth**      | Laravel Fortify + Spatie Permission  |

---

## 📋 Artisan Commands

```bash
# Setup & Administration
php artisan radio:setup              # First-run setup wizard
php artisan radio:supervisor-health  # Check all station services

# Maintenance
php artisan radio:cleanup            # Clean temp files & orphaned media
php artisan radio:backup             # Create backup (add --include-media for full)
php artisan radio:restore {file}     # Restore from backup ZIP
php artisan radio:prune-history      # Prune old song history (default: 90 days)

# Security
php artisan radio:rotate-keys        # Rotate stream source passwords
```

---

## 🔑 API Authentication

All `/api/v1/*` endpoints require an API key. Super Admins create keys from **Admin → API Keys**.

```bash
# Via header (recommended)
curl -H "X-API-Key: ra_xxxxxxxxxxxx" https://your-domain.com/api/v1/stations

# Via query parameter
curl https://your-domain.com/api/v1/stations?api_key=ra_xxxxxxxxxxxx
```

### Available Endpoints

| Method | Endpoint                            | Description        |
| ------ | ----------------------------------- | ------------------ |
| `GET`  | `/api/v1/stations`                  | List all stations  |
| `GET`  | `/api/v1/stations/{id}`             | Station details    |
| `GET`  | `/api/v1/stations/{id}/now-playing` | Current track info |

---

## 📁 Project Structure

```
radio-azura/
├── app/
│   ├── Console/Commands/     # Artisan commands (setup, backup, cleanup, etc.)
│   ├── Http/
│   │   ├── Controllers/      # Web + API controllers
│   │   └── Middleware/        # Security headers, API key validation
│   ├── Jobs/                  # Queue jobs (health checks, webhooks)
│   ├── Models/                # 22 Eloquent models
│   └── Services/              # 19 services (orchestrator, process managers, etc.)
├── config/                    # App configuration (logging channels, etc.)
├── database/migrations/       # Database schema
├── docker/                    # Nginx, Supervisor, crontab configs
├── resources/js/
│   ├── components/            # Reusable React components
│   ├── layouts/               # App layout with sidebar
│   └── pages/                 # React pages (Station, Admin, etc.)
├── routes/
│   ├── web.php                # Web + API routes
│   └── console.php            # Scheduled tasks
├── Dockerfile                 # Production Docker image
├── docker-compose.yml         # Full stack deployment
└── TASKS.md                   # Feature tracker
```

---

## 📄 License

This project is proprietary software. All rights reserved.

---

## 🤝 Contributing

Contributions are welcome! Please open an issue first to discuss what you'd like to change.

---

<p align="center">
  Built with ❤️ by <strong>Radio Azura Team</strong>
</p>
