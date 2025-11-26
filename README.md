# HR Management System

A modern, professional Employee/HR Management System built with React, Vite, Tailwind CSS, Framer Motion, and Supabase.

## Features

- 📊 **Dashboard**: Real-time statistics, charts, and visualizations.
- 👥 **Employee Management**: Full CRUD operations for employee records with search and filtering.
- 🏢 **Department Management**: Organize departments, track budgets, and view utilization.
- 💰 **Payroll Processing**: Automated payroll generation, history tracking, and adjustments.
- 🤖 **AskHR Chatbot**: AI-powered assistant for HR queries (integrated with n8n webhook).
- 🔐 **Authentication & Security**: Secure Login/Signup, Role-Based Access Control (RBAC), and Row Level Security (RLS).
- 🎨 **Modern UI**: Glassmorphism design, dark/light mode support, and smooth Framer Motion animations.
- 📱 **Responsive**: Fully responsive design for desktop and mobile.

## Tech Stack

- **Frontend**: React 18, Vite
- **Styling**: Tailwind CSS, Lucide React (Icons)
- **Animations**: Framer Motion
- **Database & Auth**: Supabase (PostgreSQL, Auth)
- **Charts**: Recharts
- **Routing**: React Router DOM

## Setup Instructions

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Supabase

1. Create a Supabase project at [supabase.com](https://supabase.com).
2. Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```
3. Update `.env` with your Supabase credentials:
   ```
   VITE_SUPABASE_URL=your_supabase_url
   VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
   ```

### 3. Set Up Database & Auth

1. Open your Supabase project dashboard.
2. Go to the **SQL Editor**.
3. Run the `schema.sql` file to create tables, views, and functions.
4. Run the `supabase_auth_setup.sql` file to configure Auth triggers and RLS policies.

### 4. Run Development Server

```bash
npm run dev
```

The application will be available at `http://localhost:5173`.

> **Note**: If Supabase credentials are missing, the app will run in **Demo Mode** using mock data.

## Database Schema

### Tables
- **departments**: Department information (name, location, budget).
- **employees**: Employee records (linked to Auth users via `user_id`).
- **payroll**: Payment history (base salary, bonuses, deductions).

### Views
- **v_employee_details**: Employee data with department information.
- **v_department_stats**: Aggregated department statistics.

### Security
- **RLS Policies**: Ensures users can only access data permitted by their role.
- **Auth Triggers**: Automatically creates employee records upon user signup.

## Project Structure

```
src/
├── components/       # Reusable UI components (Card, Modal, ChatBot, etc.)
├── contexts/         # React Contexts (AuthContext, ThemeContext)
├── lib/              # Utilities (supabase client, animations, mockData)
├── pages/            # Application pages (Dashboard, Login, Payroll, etc.)
├── App.jsx           # Main app component with routing
└── index.css         # Global styles
```

## License

MIT
