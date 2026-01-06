# PtYaninda Coaching Platform 🚀

PtYaninda is a premium coaching management platform designed to connect high-performance coaches (Experts) with dedicated members (Clients). The platform features a sophisticated role-based access control system, a high-end "Glassmorphism" UI, and streamlined session management.

## 🌟 Key Features

### 🔐 Multi-Role Architecture
- **Admin Panel**: Complete control over the ecosystem. Managers can approve/reject expert applications, suspend accounts, manage user data, and monitor platform health via an analytics dashboard.
- **Expert (Coach) Dashboard**: A specialized interface for Personal Trainers, Dietitians, and Psychologists. Experts can manage their schedules, accept/decline session requests, and maintain professional profiles.
- **Member (Client) Dashboard**: A user-centric experience for finding experts, booking sessions, and tracking personal development goals.

### 🎨 Premium UI/UX
- **Aesthetic Design**: A sleek, dark-themed authentication experience using Glassmorphism (backdrop blurs, semi-transparent surfaces).
- **Responsive Layout**: Fully functional across mobile, tablet, and desktop devices.
- **Real-time Feedback**: Interactive sync indicators and animated state transitions.

## 🛠 Technology Stack

### Frontend
- **Framework**: React 19 (ES6+ Modules)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Icons**: Lucide React
- **Charts**: Recharts

### Backend
- **Framework**: ASP.NET Core Web API (.NET 8.0+)
- **Language**: C#
- **Documentation**: Swagger/OpenAPI

## ⚙️ Prerequisites

- **Node.js**: 18.x or higher
- **npm**: 9.x or higher
- **.NET SDK**: 8.0+ (only if running backend)

## 📂 Project Structure

```text
.
├── components/         # React UI Components
├── pages/              # Main Route Views
├── services/           # API Clients & Logic
│   └── dataService.ts  # Handles API communication
├── constants.ts        # Mock data for Demo Mode
├── types.ts            # Shared TypeScript Interfaces
└── App.tsx             # Main Application Entry
```

## 🚀 Quick Start

### Option 1: Demo Mode (No Backend Required)
```bash
cd PtYaninda
npm install
npm run dev
```
Visit `http://localhost:3000` and click **"Demo Modu"** to explore with pre-loaded data.

**Demo Accounts:**
- Admin: `admin@ptyaninda.com`
- Expert: `john@ptyaninda.com` (Personal Trainer)
- Client: `alice@ptyaninda.com`

### Option 2: Full Stack (With Backend)
### Option 2: Full Stack (With Backend)

**1. Start Backend:**
```bash
cd PtYanindaApi
dotnet run --urls="http://localhost:5000"
```

**2. Start Frontend:**
```bash
cd PtYaninda
npm run dev
```

## 📜 Available Scripts

- `npm run dev` - Start development server (Vite)
- `npm run build` - Build for production
- `npm run preview` - Preview production build

## 💾 Data Persistence
- **Connected Mode**: When the backend is running on `http://localhost:5000`, the app automatically connects to it.
- **Demo Mode**: If the backend is offline, the app will log a warning in the console and fall back to `MOCK_USERS` internally, allowing you to click around without crashes.

## 🤖 AI Features

The platform includes an AI-powered coaching assistant using Google Gemini API.

**Setup:**
1. Copy `.env.example` to `.env`
2. Add your Gemini API key: `VITE_GEMINI_API_KEY=your_key_here`
3. Get your free API key at: [https://makersuite.google.com/app/apikey](https://makersuite.google.com/app/apikey)

**Note:** AI features will gracefully disable if no API key is provided.

## 📚 Documentation

Additional documentation is available in the `/docs` folder:
- [Commands Guide](docs/COMMANDS.md) - Common development commands
- [Development Guide](docs/DEVELOPMENT.md) - Detailed setup and architecture
- [Services Guide](docs/SERVICES_GUIDE.md) - API integration details

## 🔒 Security Note
This project demonstrates a modern Client-Server architecture. In a production environment, ensure to:
- Implement proper JWT Authentication in the .NET backend.
- Replace the in-memory lists in C# with a real database (Entity Framework Core with SQL Server/PostgreSQL).
- Secure the API Key handling for AI features.
- Never commit `.env` files with real API keys to version control.

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---
*Created by the PtYaninda Engineering Team.*