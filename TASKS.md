# Radio Azura — Feature Tracker

---

## Phase 1 — Foundation, Auth, Roles & Queues ✅ COMPLETE

- [x] Laravel 12 + Inertia.js + React SPA architecture
- [x] Fortify authentication (login, register, password reset)
- [x] Role-based access with Spatie (Super Admin, Admin, DJ)
- [x] Database queue + scheduler
- [x] Email system (SMTP via Hostinger)
- [x] Session management (database-backed)

---

## Phase 2 — Stations, Media & Storage ✅ COMPLETE

- [x] Station CRUD with timezone support
- [x] Media upload with FFprobe metadata extraction
- [x] ID3 tag writing (title, artist, album, genre)
- [x] Waveform generation
- [x] Mount point management (auto-assign on station create)
- [x] Storage quota enforcement per admin
- [x] Premium UI with GlassCard components and animations

---

## Phase 3 — Playlists, Scheduling & Auto-DJ ✅ COMPLETE

- [x] Playlist CRUD (standard, sequential, shuffle, weighted)
- [x] Playlist scheduling (date/time ranges, recurring)
- [x] Schedule conflict detection
- [x] Liquidsoap config generation and process management
- [x] Auto-DJ with smart track selection (PlaylistTypeService)
- [x] Rules engine — 6 rules (artist separation, track rotation, genre balancing, time restrictions, explicit content, jingle spacing)
- [x] Crossfade, EBU R128 normalization, silence detection
- [x] Source switching and failover (fallback source + zombie cleanup)

---

## Phase 4 — Streaming, Live & Orchestration ✅ COMPLETE

- [x] Icecast config generation and process management
- [x] Station orchestrator (start/stop/restart/reload)
- [x] Live DJ broadcast management
- [x] DJ account CRUD
- [x] Multi-output transcoding pipeline
- [x] CDN edge node integration
- [x] Stream health checks with auto-restart

---

## Phase 5 — Analytics, Public Pages & API ✅ COMPLETE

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

---

## Phase 6 — HA, Deployment, Security & Advanced ✅ COMPLETE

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

## Phase 7 — Live Experience & Security Hardening ✅ COMPLETE

### 7.1 Web DJ (Browser Broadcasting)

- [x] WebRTC/WebAudio capture from browser microphone
- [x] Real-time encoding to Icecast source (Opus/MP3)
- [x] DJ dashboard with levels meter, mute, disconnect
- [x] No extra software required for DJs

### 7.2 Two-Factor Authentication

- [x] TOTP 2FA setup (Google Authenticator, Authy)
- [x] QR code generation during setup
- [x] Recovery codes
- [x] Enforce 2FA for Super Admin accounts

### 7.3 DJ Scheduling

- [x] Assign time slots to specific streamer/DJ accounts
- [x] Visual calendar for DJ schedule
- [x] Auto-enable/disable DJ source based on schedule
- [x] Conflict detection with other DJs

### 7.4 Live Recording

- [x] Auto-record live DJ broadcasts to file
- [x] Configurable recording format (MP3, FLAC, OGG)
- [x] Storage management for recordings
- [x] Download/stream past recordings from dashboard

---

## Phase 8 — Modern Streaming & Podcast Platform ✅ COMPLETE

### 8.1 HLS Streaming (Adaptive Bitrate)

- [x] HTTP Live Streaming output alongside Icecast
- [x] M3U8 playlist generation
- [x] Multiple quality tiers (128k, 256k, 320k)
- [x] Compatible with mobile players and CDNs

### 8.2 Podcast Hosting

- [x] Podcast model with episodes, seasons, cover art
- [x] Audio file upload for episodes
- [x] Auto-generate RSS feed (iTunes/Spotify compatible)
- [x] Public podcast page with episode player
- [x] Episode scheduling (publish at future date)

### 8.3 Real-Time Now Playing (WebSocket)

- [x] Laravel Reverb broadcast events
- [x] WebSocket push for Now Playing updates
- [x] Eliminate polling from public player
- [x] Real-time listener count updates

---

## Phase 9 — Internationalization & Branding ✅ COMPLETE

### 9.1 Multi-Language (i18n)

- [x] Laravel localization setup
- [x] React i18n integration (react-i18next)
- [x] Extract all UI strings to translation files
- [x] Language selector in settings
- [x] RTL support for Arabic/Hebrew

### 9.2 Custom Branding

- [x] Admin UI for custom CSS injection (global + per station)
- [x] Custom JavaScript injection
- [x] Logo and favicon upload
- [x] Theme color picker
- [x] White-label mode (remove Radio Azura branding)

### 9.3 Enhanced Reporting

- [x] Per-song listener impact graph (delta tracking)
- [x] SoundExchange-compliant CSV export
- [x] Webhook preset templates (Slack, Discord, TuneIn, Twitter)
- [x] S3 storage location management UI
- [x] Remote relay management page

---

## Phase 10 — Pro Audio & Advanced Features ✅ COMPLETE

### 10.1 Stereo Tool Integration

- [x] Upload Stereo Tool binary via admin panel
- [x] Upload .sts processing profiles per station
- [x] Apply audio processing in Liquidsoap pipeline
- [x] Profile switching without restart

### 10.2 Shoutcast DNAS Support

- [x] Shoutcast config generator (alternative to Icecast)
- [x] Process manager for Shoutcast
- [x] Station-level toggle: Icecast vs Shoutcast
- [x] Shoutcast v2 DNAS binary installer

### 10.3 GeoIP Analytics

- [x] MaxMind GeoIP database integration
- [x] Listener geographic distribution maps
- [x] Country/city breakdown charts
- [x] Top regions report

### 10.4 Station Management Extras

- [x] Station cloning (duplicate settings to new station)
- [x] Custom metadata fields on media tracks
- [x] Advanced playlist types (once per X songs/minutes/hour)
- [x] Playlist import/export (M3U, PLS)

### 10.5 Monetization & Extensions

- [x] Ad insertion (pre-roll, mid-roll scheduling)
- [x] Plugin / extension architecture
- [x] Embeddable player widget builder
- [x] Public API rate limiting dashboard

---

## Summary

| Phase        | Description                          | Status      |
| ------------ | ------------------------------------ | ----------- |
| **Phase 1**  | Foundation, Auth, Roles & Queues     | ✅ Complete |
| **Phase 2**  | Stations, Media & Storage            | ✅ Complete |
| **Phase 3**  | Playlists, Scheduling & Auto-DJ      | ✅ Complete |
| **Phase 4**  | Streaming, Live & Orchestration      | ✅ Complete |
| **Phase 5**  | Analytics, Public Pages & API        | ✅ Complete |
| **Phase 6**  | HA, Deployment, Security & Advanced  | ✅ Complete |
| **Phase 7**  | Live Experience & Security Hardening | ✅ Complete |
| **Phase 8**  | Modern Streaming & Podcast Platform  | ✅ Complete |
| **Phase 9**  | Internationalization & Branding      | ✅ Complete |
| **Phase 10** | Pro Audio & Advanced Features        | ✅ Complete |

---

## Artisan Commands

| Command                   | Description                                         |
| ------------------------- | --------------------------------------------------- |
| `radio:setup`             | First-run setup wizard                              |
| `radio:supervisor-health` | Check and auto-heal all active stations             |
| `radio:cleanup`           | Clean temp files, orphaned media, compact analytics |
| `radio:backup`            | Create timestamped backup ZIP                       |
| `radio:restore {file}`    | Restore from backup                                 |
| `radio:rotate-keys`       | Rotate stream source passwords                      |
| `radio:prune-history`     | Prune old song history records                      |
