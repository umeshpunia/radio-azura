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

## Phase 7 — Live Experience & Security Hardening 🔴 HIGH PRIORITY

### 7.1 Web DJ (Browser Broadcasting)

- [ ] WebRTC/WebAudio capture from browser microphone
- [ ] Real-time encoding to Icecast source (Opus/MP3)
- [ ] DJ dashboard with levels meter, mute, disconnect
- [ ] No extra software required for DJs

### 7.2 Two-Factor Authentication

- [ ] TOTP 2FA setup (Google Authenticator, Authy)
- [ ] QR code generation during setup
- [ ] Recovery codes
- [ ] Enforce 2FA for Super Admin accounts

### 7.3 DJ Scheduling

- [ ] Assign time slots to specific streamer/DJ accounts
- [ ] Visual calendar for DJ schedule
- [ ] Auto-enable/disable DJ source based on schedule
- [ ] Conflict detection with other DJs

### 7.4 Live Recording

- [ ] Auto-record live DJ broadcasts to file
- [ ] Configurable recording format (MP3, FLAC, OGG)
- [ ] Storage management for recordings
- [ ] Download/stream past recordings from dashboard

---

## Phase 8 — Modern Streaming & Podcast Platform 🟡 MEDIUM PRIORITY

### 8.1 HLS Streaming (Adaptive Bitrate)

- [ ] HTTP Live Streaming output alongside Icecast
- [ ] M3U8 playlist generation
- [ ] Multiple quality tiers (128k, 256k, 320k)
- [ ] Compatible with mobile players and CDNs

### 8.2 Podcast Hosting

- [ ] Podcast model with episodes, seasons, cover art
- [ ] Audio file upload for episodes
- [ ] Auto-generate RSS feed (iTunes/Spotify compatible)
- [ ] Public podcast page with episode player
- [ ] Episode scheduling (publish at future date)

### 8.3 SFTP Access

- [ ] Built-in SFTP server for bulk media upload
- [ ] Per-station SFTP credentials
- [ ] Auto-process uploaded files (metadata extraction)
- [ ] Upload progress tracking in dashboard

### 8.4 Real-Time Now Playing (WebSocket)

- [ ] Centrifugo or Laravel Reverb integration
- [ ] WebSocket push for Now Playing updates
- [ ] Eliminate polling from public player
- [ ] Real-time listener count updates

---

## Phase 9 — Internationalization & Branding 🟡 MEDIUM PRIORITY

### 9.1 Multi-Language (i18n)

- [ ] Laravel localization setup
- [ ] React i18n integration (react-i18next)
- [ ] Extract all UI strings to translation files
- [ ] Language selector in settings
- [ ] RTL support for Arabic/Hebrew

### 9.2 Custom Branding

- [ ] Admin UI for custom CSS injection (global + per station)
- [ ] Custom JavaScript injection
- [ ] Logo and favicon upload
- [ ] Theme color picker
- [ ] White-label mode (remove Radio Azura branding)

### 9.3 Enhanced Reporting

- [ ] Per-song listener impact graph (delta tracking)
- [ ] SoundExchange-compliant CSV export
- [ ] Webhook preset templates (Slack, Discord, TuneIn, Twitter)
- [ ] S3 storage location management UI
- [ ] Remote relay management page

---

## Phase 10 — Pro Audio & Advanced Features 🟠 LOWER PRIORITY

### 10.1 Stereo Tool Integration

- [ ] Upload Stereo Tool binary via admin panel
- [ ] Upload .sts processing profiles per station
- [ ] Apply audio processing in Liquidsoap pipeline
- [ ] Profile switching without restart

### 10.2 Shoutcast DNAS Support

- [ ] Shoutcast config generator (alternative to Icecast)
- [ ] Process manager for Shoutcast
- [ ] Station-level toggle: Icecast vs Shoutcast
- [ ] Shoutcast v2 DNAS binary installer

### 10.3 GeoIP Analytics

- [ ] MaxMind GeoIP database integration
- [ ] Listener geographic distribution maps
- [ ] Country/city breakdown charts
- [ ] Top regions report

### 10.4 Station Management Extras

- [ ] Station cloning (duplicate settings to new station)
- [ ] Custom metadata fields on media tracks
- [ ] Advanced playlist types (once per X songs/minutes/hour)
- [ ] Playlist import/export (M3U, PLS)

### 10.5 Monetization & Extensions

- [ ] Ad insertion (pre-roll, mid-roll scheduling)
- [ ] Plugin / extension architecture
- [ ] Embeddable player widget builder
- [ ] Public API rate limiting dashboard

---

## Summary

| Phase        | Description                          | Status         |
| ------------ | ------------------------------------ | -------------- |
| **Phase 1**  | Foundation, Auth, Roles & Queues     | ✅ Complete    |
| **Phase 2**  | Stations, Media & Storage            | ✅ Complete    |
| **Phase 3**  | Playlists, Scheduling & Auto-DJ      | ✅ Complete    |
| **Phase 4**  | Streaming, Live & Orchestration      | ✅ Complete    |
| **Phase 5**  | Analytics, Public Pages & API        | ✅ Complete    |
| **Phase 6**  | HA, Deployment, Security & Advanced  | ✅ Complete    |
| **Phase 7**  | Live Experience & Security Hardening | 🔴 Not Started |
| **Phase 8**  | Modern Streaming & Podcast Platform  | 🟡 Not Started |
| **Phase 9**  | Internationalization & Branding      | 🟡 Not Started |
| **Phase 10** | Pro Audio & Advanced Features        | 🟠 Not Started |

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
