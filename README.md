# RecipeVerse AI

<div align="center">

**A smart, full-stack recipe discovery and cooking companion for Indian and global cuisines.**

Find recipes from your fridge, plan meals, build shopping lists, cook step-by-step, and chat with an AI culinary assistant.

[Features](#-features) • [Tech Stack](#-tech-stack) • [Quick Start](#-quick-start) • [Configuration](#-configuration) • [API](#-api-overview) • [Project Structure](#-project-structure)

<img src="client/public/images/hero-feast.jpg" alt="RecipeVerse AI preview" width="900">

</div>

## Why RecipeVerse AI?

RecipeVerse AI turns everyday ingredients and dietary preferences into practical meal ideas. The app combines searchable recipe data, smart ingredient matching, personal cookbook tools, interactive cooking guidance, and optional Groq-powered AI responses.

## ✨ Features

### Recipe Discovery
- Advanced search with cuisine, diet, meal type, cooking time, difficulty, spice, calories, protein, budget, and rating filters
- Curated home feed: trending recipes, quick meals, Indian specials, chef picks, and recently added dishes
- Recipe detail pages with ingredients, nutrition, substitutions, reviews, ratings, and related recipes
- Random recipe suggestion with optional diet, mood, and time preferences

### Smart Fridge Finder
- Add or remove pantry ingredients with live suggestions
- Match recipes by ingredient coverage
- Switch between **Only My Ingredients** and **Include Missing Items**
- Send missing ingredients directly to the personal shopping list

### Personal Cookbook
- Save favorite recipes
- Create and manage custom collections
- Track recently viewed recipes and cooking history
- Plan Breakfast, Lunch, and Dinner across a weekly meal plan

### AI Culinary Assistant
- Context-aware chat for substitutions, portion scaling, budgets, diets, and cooking techniques
- Recipe-aware answers while viewing a dish
- Groq LLM integration with an automatic local RecipeVerse fallback
- Conversation history and reset support

### Cooking Experience
- Interactive step-by-step cooking mode
- Recipe video clips and tutorial-style previews
- Shopping list with quantities, categories, and purchased status
- JWT authentication, password reset flow, and user dietary preferences

## 🧰 Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18, TypeScript, Vite, React Router, TanStack Query |
| Styling | Tailwind CSS 4, Framer Motion |
| Icons & UI | Lucide React |
| Backend | Node.js, Express 4 |
| Database | MongoDB, Mongoose |
| Authentication | JWT, bcryptjs |
| AI | Groq SDK with local fallback engine |
| Validation & Security | Zod, Helmet, CORS, express-rate-limit |
| Local Database | MongoDB Memory Server |

## 🚀 Quick Start

### Prerequisites

- Node.js **18 or later**
- npm
- MongoDB or MongoDB Atlas **optional** — the server automatically uses an embedded database for local development

### 1. Clone the repository

```bash
git clone <your-repository-url>
cd recipe
```

### 2. Install dependencies

```bash
npm ci
npm --prefix client ci
npm --prefix server ci
```

### 3. Configure the server

```bash
copy server\.env.example server\.env
```

The default setup works without an external database or Groq API key. The server will:

- Start MongoDB in memory when `MONGO_URI` is empty or unavailable
- Seed categories, ingredients, recipes, and demo data automatically
- Use the built-in culinary engine when Groq is not configured

### 4. Start development servers

```bash
npm run dev
```

This starts:

- Frontend: http://localhost:5173
- Backend: http://localhost:5000
- Health check: http://localhost:5000/api/health

## 🔐 Demo Account

The seed process creates a ready-to-use account:

```text
Email: chef@recipeverse.ai
Password: Demo@1234
```

The demo account includes favorites, recipe collections, meal plans, cooking history, and shopping items.

## ⚙️ Configuration

Create `server/.env` from the example file:

```env
PORT=5000
NODE_ENV=development
CLIENT_URL=http://localhost:5173

# Leave empty to use MongoDB Memory Server
MONGO_URI=

JWT_SECRET=replace_with_a_long_random_secret
JWT_EXPIRES_IN=7d

# Optional Groq AI configuration
AI_PROVIDER=groq
GROQ_API_KEY=
GROQ_MODEL=llama-3.3-70b-versatile

# Reserved for future provider configuration
OPENAI_API_KEY=
OPENAI_MODEL=gpt-4o-mini
```

For a frontend build against a separate API host:

```env
VITE_API_URL=https://api.example.com/api
```

When `VITE_API_URL` is unset, Vite proxies `/api` to `http://localhost:5000/api`.

## 📜 Available Scripts

Run these from the project root:

| Command | Description |
|---|---|
| `npm run dev` | Run frontend and backend together |
| `npm run dev:client` | Start only the Vite frontend |
| `npm run dev:server` | Start only the Express backend |
| `npm run build` | Create a production frontend build |
| `npm run seed` | Run the server seed script |

## 🌐 API Overview

Base URL: `http://localhost:5000/api`

| Method | Endpoint | Purpose |
|---|---|---|
| `GET` | `/health` | API status and AI configuration |
| `POST` | `/auth/register` | Create an account |
| `POST` | `/auth/login` | Login and receive a JWT |
| `GET` | `/auth/me` | Get the authenticated user |
| `GET` | `/recipes/home` | Get curated homepage feeds |
| `GET` | `/recipes` | Search and filter recipes |
| `GET` | `/recipes/:slug` | Get recipe details |
| `POST` | `/recipes/match-ingredients` | Match recipes against pantry ingredients |
| `GET` | `/recipes/surprise` | Suggest a random recipe |
| `GET` | `/cookbook/dashboard` | Get favorites, collections, history, and meal plan |
| `POST` | `/cookbook/favorites/:recipeId` | Add or remove a favorite |
| `POST` | `/cookbook/collections` | Create a recipe collection |
| `GET` | `/shopping-list` | Get the authenticated user's shopping list |
| `GET` | `/reviews/:recipeId` | Get reviews for a recipe |
| `POST` | `/reviews/:recipeId` | Create or update a review |
| `POST` | `/ai-chef/chat` | Chat with the AI culinary assistant |
| `GET` | `/ai-chef/conversations/:sessionId` | Load conversation history |

Protected cookbook, shopping-list, and review mutation endpoints require:

```http
Authorization: Bearer <jwt-token>
```

## 🗂 Project Structure

```text
recipe/
├── client/
│   ├── public/
│   │   ├── images/
│   │   └── videos/
│   └── src/
│       ├── components/
│       ├── context/
│       ├── lib/
│       ├── pages/
│       └── types/
├── server/
│   └── src/
│       ├── config/
│       ├── controllers/
│       ├── middleware/
│       ├── models/
│       ├── routes/
│       └── seed/
├── package.json
└── README.md
```

## 🏗 Production Build

Build the React client:

```bash
npm run build
```

The production assets are generated in `client/dist`.

For production:

- Set `MONGO_URI` to a persistent MongoDB instance
- Replace `JWT_SECRET` with a strong random value
- Set `CLIENT_URL` to your deployed frontend origin
- Set `GROQ_API_KEY` for live AI responses
- Use HTTPS and appropriate secrets management
- Configure the frontend with `VITE_API_URL` if frontend and backend use different origins

## 🩺 Troubleshooting

### Backend will not start

- Confirm Node.js is installed: `node --version`
- If `MONGO_URI` is invalid, the server will attempt to fall back to embedded MongoDB
- Check that port `5000` is not already in use

### Frontend cannot reach the API

- Confirm the backend is running at `http://localhost:5000`
- Confirm port `5173` is available
- Check `CLIENT_URL` and `VITE_API_URL` values

### AI replies use the local engine

- The Groq fallback is working as designed when `GROQ_API_KEY` is absent or Groq requests fail
- Set a valid key and restart the server to enable Groq responses

## 🤝 Contributing

1. Create a feature branch
2. Keep changes focused and consistent with existing patterns
3. Run `npm run build` before submitting
4. Open a pull request with a clear summary and screenshots for UI changes

## Author

Built with React, Node.js, MongoDB, and a love for great food.
