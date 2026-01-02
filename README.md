# Zenith Coaching Platform 🚀

Zenith is a premium coaching management platform designed to connect high-performance coaches (Experts) with dedicated members (Clients). The platform features a sophisticated role-based access control system, a high-end "Glassmorphism" UI, and streamlined session management.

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

## 🚀 How to Run (Full Stack)

To run the application without errors, you must start the Backend on port 5000 first, then the Frontend.

### 1. Start the Backend (.NET)
The frontend expects the API at `http://localhost:5000`. You must force .NET to use this HTTP port.

1. Create a new .NET Web API project:
   ```bash
   dotnet new webapi -n ZenithApi
   cd ZenithApi
   ```
2. Replace `Program.cs` with the C# code provided in the AI response.
3. **CRITICAL:** Run the app using this specific command:
   ```bash
   dotnet run --urls="http://localhost:5000"
   ```

### 2. Start the Frontend (React)
Open a **new terminal** in the project root:

```bash
# Install dependencies
npm install

# Start the dev server
npm run dev
```

## 💾 Data Persistence
- **Connected Mode**: When the backend is running on `http://localhost:5000`, the app automatically connects to it.
- **Demo Mode**: If the backend is offline, the app will log a warning in the console and fall back to `MOCK_USERS` internally, allowing you to click around without crashes.

## 🔒 Security Note
This project demonstrates a modern Client-Server architecture. In a production environment, ensure to:
- Implement proper JWT Authentication in the .NET backend.
- Replace the in-memory lists in C# with a real database (Entity Framework Core with SQL Server/PostgreSQL).
- Secure the API Key handling for AI features.

---
*Created by the Zenith Engineering Team.*