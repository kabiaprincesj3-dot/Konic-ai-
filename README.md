# KONIC AI - Deployment Guide

This application is built with a React frontend (Vite) and an Express backend. To host it live outside of AI Studio, follow these steps:

## Fastest Way: AI Studio Share
1. Click the **Share** button in the top right corner of the AI Studio interface.
2. This will provide you with a permanent public URL where anyone can use your app.
3. This is the recommended way to have a live URL immediately without technical setup.

## External Hosting (Render, Heroku, Railway)
Since this app has a backend, it requires a Node.js hosting platform (GitHub Pages or Netlify's basic tier will NOT work for the AI features).

### 1. Export to GitHub
- Use the **Export to GitHub** option in the AI Studio settings menu.

### 2. Set Up Environment Variables
On your hosting platform (e.g., Render.com), add these environment variables:
- `GEMINI_API_KEY`: Your Google Gemini API Key from [AI Studio](https://aistudio.google.com/app/apikey).
- `NODE_ENV`: Set to `production`.

### 3. Build & Start Commands
- **Build Command**: `npm install && npm run build`
- **Start Command**: `npm start` (This runs `node server.ts`)

## Local Development
1. Clone the repository.
2. Run `npm install`.
3. Create a `.env` file with your `GEMINI_API_KEY`.
4. Run `npm run dev`.

---
*Developed by Ibrahim Issa Kabia • KONIC AI TECH LTD*
