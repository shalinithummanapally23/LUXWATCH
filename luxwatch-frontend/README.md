# LUXWATCH — Haute Horlogerie Frontend (React + JavaScript + HTML + CSS)

A luxury horology marketplace frontend built with **HTML5**, **CSS3** (Custom Properties, Glassmorphism, Dual Themes), **React 19**, **JavaScript (JSX)**, and **Vite**, integrated with the `luxwatch-backend` Spring Boot API.

## Features

- **Dual Luxury Theme System**:
  - **For Him · Dark Gold** (`dark-luxury-theme`): Obsidian surfaces with metallic 24K gold accents.
  - **For Her · Rose Elegance** (`rose-elegance-theme`): Alabaster & rose-gold atelier palette.
- **Complete Page Suite**:
  - `/` — Interactive Split-Screen Entrance with live animated mechanical watch dials (`WatchEmblem`)
  - `/home` — Editorial Hero, Brand Marquee, Curated Categories, Featured Timepieces & Maison Pillars
  - `/men`, `/women`, `/catalog` — Multi-filter Watch Vault (search, brand, category, gender, movement, price range, sorting)
  - `/product/:id` — High-craft Product Detail Page with specification grid, quantity stepper, Wishlist, & Collector Reviews
  - `/cart` — Shopping Bag, privilege promo code (`LUXE20`), Address Book, Order Placement & Luxury Payment Gateway (`UPI`, `CARD`, `NET_BANKING`, `CASH_ON_DELIVERY`)
  - `/orders` — Order timeline tracker & settlement controls
  - `/profile` — Profile editor, portrait upload, password management, saved addresses & Wishlist
  - `/auth` — Role-tabbed Authentication Portal (`CUSTOMER`, `VENDOR`, `ADMIN`)
  - `/vendor` — Vendor Studio (Watch CRUD, stock & activation toggles, and Business KYC Application)
  - `/admin` — Executive Admin Command Center (Vendor/KYC approvals, Orders status, Payments & Refunds, Customers, Brands & Categories, Reviews moderation)
- **Smart Hybrid API Layer**: Connects directly to Spring Boot (`/api/*` proxied to `http://localhost:9999`), with seamless interactive preview fallback if the backend server is offline.

## Run Locally

```bash
npm install
npm run dev
```

Frontend serves on `http://localhost:4200` (matching backend CORS configuration in `SecurityConfig.java`) and proxies `/api` and `/uploads` to `http://localhost:9999`.
