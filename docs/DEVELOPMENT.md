# Development Guide - Zenith Coaching Platform

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ installed
- npm or yarn package manager
- Google Gemini API Key (optional, for AI features)

### Installation Steps

1. **Install Dependencies**
   ```powershell
   npm install
   ```

2. **Configure Environment Variables**
   - Copy `.env.example` to `.env`
   - Add your Google Gemini API key:
   ```env
   GEMINI_API_KEY=your_actual_api_key_here
   ```
   - Get your API key from: https://makersuite.google.com/app/apikey

3. **Start Development Server**
   ```powershell
   npm run dev
   ```
   The app will run at `http://localhost:3000`

## 🏗️ Project Structure

```
PtYaninda/
├── components/         # React UI Components
│   ├── AICoachChat.tsx        # AI-powered chat interface
│   ├── Layout.tsx             # Main layout wrapper
│   ├── ReviewSection.tsx      # User reviews
│   └── ServicePackageList.tsx # Service packages display
├── pages/              # Main Route Views
│   ├── AdminDashboard.tsx     # Admin panel
│   ├── ChatPage.tsx           # Messaging interface
│   ├── CoachDashboard.tsx     # Expert/Coach dashboard
│   ├── MemberDashboard.tsx    # Client dashboard
│   └── ProfileSettings.tsx    # User profile settings
├── services/           # API & Business Logic
│   ├── dataService.ts         # Backend communication
│   └── geminiService.ts       # AI integration
├── App.tsx             # Main application entry
├── constants.ts        # Mock data for demo mode
├── types.ts            # TypeScript interfaces
└── .env                # Environment variables (not in git)
```

## 🔧 Development Mode

### Running Without Backend (Demo Mode)
The app automatically falls back to mock data if the backend is not available:
- All data is stored in `constants.ts`
- Changes are temporary (lost on refresh)
- Perfect for frontend development

### Running With Backend
To enable full persistence:
1. Start the backend on `http://localhost:5000`
2. Follow instructions in README.md for backend setup
3. The app will automatically connect

## 🎨 Available Scripts

```powershell
# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

## 🧪 Testing Features

### Demo Accounts
Use "Demo Modu" on login page to try different roles:
- **Admin**: Full platform management
- **Expert**: Coach/trainer features
- **Client**: Member booking and sessions

### AI Features
The AI coach requires a valid Gemini API key:
1. Set `GEMINI_API_KEY` in `.env`
2. Navigate to any dashboard
3. Use the AI chat feature

## 📝 Making Changes

### Adding New Components
1. Create `.tsx` file in `components/` or `pages/`
2. Import in `App.tsx`
3. Add to routing logic if needed

### Modifying User Types
Edit `types.ts` to add new fields:
```typescript
export interface User {
  // Add your new fields here
  customField?: string;
}
```

### Adding Mock Data
Edit `constants.ts` to add demo users/sessions:
```typescript
export const MOCK_USERS: User[] = [
  // Add new mock users
];
```

## 🔐 Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `GEMINI_API_KEY` | Google Gemini API key for AI features | Optional |

## 🐛 Troubleshooting

### Port Already in Use
If port 3000 is busy, edit `vite.config.ts`:
```typescript
server: {
  port: 3001, // Change to any available port
}
```

### AI Features Not Working
1. Check `.env` file exists and has valid API key
2. Restart dev server after changing `.env`
3. Check browser console for errors

### Backend Connection Failed
Normal behavior - app will use demo mode automatically.
See console for connection status.

## 🎯 Next Steps

- [ ] Set up your Gemini API key
- [ ] Run the development server
- [ ] Try demo mode with different roles
- [ ] Customize the UI to your needs
- [ ] Build your features!

---

Happy coding! 🚀
