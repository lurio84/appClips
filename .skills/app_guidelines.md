---
name: AppClips Development Guidelines
description: Core conventions and aesthetics rules for AppClips
---
# AppClips Development Guidelines

## 1. Aesthetics & Design (Premium Feel)
- **Vanilla CSS:** No Tailwind CSS or other utility frameworks.
- **Theme:** Dark mode by default. Deep, rich dark colors (e.g., `#0f172a`, `#1e293b`).
- **Glassmorphism:** Use semi-transparent backgrounds with backdrop filters for cards and headers. (`backdrop-filter: blur(10px)`).
- **Typography:** Modern sans-serif fonts (e.g., Inter, Outfit).
- **Interactions:** Dynamic hover states on video clips (subtle scaling, glow effects, playing mini-previews).

## 2. Architecture & Backend
- **Framework:** Next.js with App Router.
- **DB:** SQLite (using local file).
- **Roles:** Invite-only system. Admin has full rights; Users can only manage their own clips.

## 3. Video Handling
- All user-uploaded clips (especially those from Nvidia Shadowplay) MUST be processed via FFmpeg.
- **Format:** Convert to web-optimized `H.264 MP4`.
- **Thumbnails:** Generate a preview image per video.
