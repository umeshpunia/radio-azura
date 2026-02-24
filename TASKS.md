# Radio Azura — Feature Tracker

## ✅ Completed Features

### Phase 1 — Foundation, Auth, Roles & Queues

- [x] Laravel 12 + Inertia.js + React SPA architecture
- [x] Fortify authentication (login, register, password reset)
- [x] Role-based access with Spatie (Super Admin, Admin, DJ)
- [x] Database queue + scheduler
- [x] Email system (SMTP via Hostinger)
- [x] Session management (database-backed)

### Phase 2 — Stations, Media & Storage

- [x] Station CRUD with timezone support
- [x] Media upload with FFprobe metadata extraction
- [x] ID3 tag writing (title, artist, album, genre)
- [x] Waveform generation
- [x] Mount point management (auto-assign on station create)
- [x] Storage quota enforcement per admin
- [x] Premium UI with GlassCard components and animations

### Phase 3 — Playlists, Scheduling & Auto-DJ

- [x] Playlist CRUD (standard, sequential, shuffle, weighted)
- [x] Playlist scheduling (date/time ranges, recurring)
- [x] Schedule conflict detection
- [x] Liquidsoap config generation and process management
- [x] Auto-DJ with smart track selection (PlaylistTypeService)
- [x] Rules engine — 6 rules (artist separation, track rotation, genre balancing, time restrictions, explicit content filter, jingle spacing)
- [x] Crossfade, EBU R128 normalization, silence detection
- [x] Source switching and failover (fallback source + zombie cleanup)

### Phase 4 — Streaming, Live & Orchestration

- [x] Icecast config generation and process management
- [x] Station orchestrator (start/stop/restart/reload)
- [x] Live DJ broadcast management
- [x] DJ account CRUD
- [x] Multi-output transcoding pipeline
- [x] CDN edge node integration
- [x] Stream health checks with auto-restart

### Phase 5 — Analytics, Public Pages & API

- [x] Listener tracking (sessions, heartbeat, geo data)
- [x] Analytics dashboard with charts
- [x] Song history and play tracking
- [x] Compliance/royalty export reports
- [x] Public station page and embeddable player
- [x] Now Playing API
- [x] Listener song requests (public API + admin management)
- [x] Webhooks with signing secrets (HMAC-SHA256)
- [x] Song history pruning command
- [x] REST API v1 with API key authentication
- [x] Station Programs (scheduled shows)

### Phase 6 — HA, Deployment, Security & Advanced

- [x] Scheduler (health checks every minute, daily cleanup/backup)
- [x] Supervisor health command
- [x] Structured logging (streaming, security, audit channels)
- [x] Log viewer UI for Super Admins
- [x] Automated cleanup (temp files, orphaned media, analytics compaction)
- [x] Backup & restore (DB dump + configs + optional media)
- [x] Docker deployment (Dockerfile + docker-compose + Nginx + Supervisor)
- [x] First-run setup wizard (dependency validation + admin creation)
- [x] Security headers middleware (CSP, HSTS, X-Frame-Options)
- [x] Stream key rotation scheduler
- [x] Configuration versioning (station config snapshots with rollback)
- [x] API key management (create/revoke/delete by Super Admin)

---

## ⚠️ Needs Enhancement

- [ ] **Song impact reports** — Per-song listener delta tracking (currently basic analytics only)
- [ ] **SoundExchange reporting** — Verify CSV matches official SoundExchange spec
- [ ] **Custom branding** — CSS/JS injection per station (no UI yet)
- [ ] **S3 storage management** — Storage location selector in settings (AWS keys in .env but no UI)
- [ ] **Remote relay management UI** — RelayService exists but no frontend page
- [ ] **Webhook presets** — Built-in templates for Slack, Discord, TuneIn (currently generic only)
- [ ] **Advanced playlist types** — "Once per X songs/minutes/hour" interval scheduling

---

## ❌ Missing Features (vs AzuraCast)

### 🔴 High Priority

- [ ] **Web DJ** — Browser-based broadcasting via WebRTC/WebAudio (no extra software needed)
- [ ] **Two-Factor Auth (2FA)** — TOTP authentication for admin accounts
- [ ] **DJ scheduling** — Assign live DJ time slots to specific streamers

### 🟡 Medium Priority

- [ ] **HLS streaming** — HTTP Live Streaming (M3U8 adaptive bitrate) alongside Icecast
- [ ] **Podcast hosting** — Episode upload, RSS feed generation, public podcast pages
- [ ] **SFTP access** — Built-in SFTP server for bulk media upload
- [ ] **Real-time Now Playing** — WebSocket push via Centrifugo (eliminate polling)
- [ ] **Multi-language (i18n)** — Internationalization support (40+ languages in AzuraCast)
- [ ] **Live recording** — Auto-record live DJ broadcasts to files
- [ ] **Custom branding UI** — Admin interface for CSS/JS injection per station

### 🟠 Lower Priority

- [ ] **Stereo Tool integration** — Upload binary + .sts config for pro audio processing
- [ ] **Shoutcast DNAS support** — Alternative streaming frontend to Icecast
- [ ] **GeoIP analytics** — Listener geographic distribution maps
- [ ] **Station cloning** — Duplicate station settings to create a new one
- [ ] **Custom media fields** — User-defined metadata fields on tracks
- [ ] **Ad insertion** — Pre-roll / mid-roll ad scheduling
- [ ] **Plugin / extension architecture** — Modular plugin system
- [ ] **White-label theming** — Complete visual customization per tenant

---

## Artisan Commands Reference

| Command                   | Description                                         |
| ------------------------- | --------------------------------------------------- |
| `radio:setup`             | First-run setup wizard                              |
| `radio:supervisor-health` | Check and auto-heal all active stations             |
| `radio:cleanup`           | Clean temp files, orphaned media, compact analytics |
| `radio:backup`            | Create timestamped backup ZIP                       |
| `radio:restore {file}`    | Restore from backup                                 |
| `radio:rotate-keys`       | Rotate stream source passwords                      |
| `radio:prune-history`     | Prune old song history records                      |
