# Zenith - Quick Reference Commands

## 🚀 Start Development

```powershell
# Quick start (recommended)
.\start-dev.ps1

# Or manually
npm run dev
```

## 📝 Common Tasks

### Run Development Server
```powershell
npm run dev
# Opens at http://localhost:3000
```

### Build for Production
```powershell
npm run build
```

### Preview Production Build
```powershell
npm run preview
```

### Install New Package
```powershell
npm install package-name
```

## 🔧 Configuration

### Setup Gemini AI
1. Get API key: https://makersuite.google.com/app/apikey
2. Open `.env` file
3. Add: `GEMINI_API_KEY=your_key_here`
4. Restart dev server

### Change Port
Edit `vite.config.ts`:
```typescript
server: {
  port: 3001, // Your preferred port
}
```

## 🎭 Demo Mode

Login with "Demo Modu" to test:
- **Admin**: System management, user approval
- **Expert**: Coach features, session management  
- **Client**: Book sessions, find experts

## 📁 Key Files to Edit

| File | Purpose |
|------|---------|
| `App.tsx` | Main app logic & routing |
| `types.ts` | TypeScript interfaces |
| `constants.ts` | Mock data for demo |
| `components/*` | UI components |
| `pages/*` | Dashboard views |
| `services/dataService.ts` | API communication |
| `services/geminiService.ts` | AI features |

## 🎨 Styling

- Uses Tailwind CSS
- Dark theme by default
- Edit styles directly in component files

## 🐛 Common Issues

### "Cannot find module '@google/genai'"
```powershell
npm install @google/genai
```

### Port already in use
```powershell
# Kill process on port 3000 (Windows)
Get-Process -Id (Get-NetTCPConnection -LocalPort 3000).OwningProcess | Stop-Process
```

### Changes not reflecting
```powershell
# Clear cache and restart
Remove-Item -Recurse -Force node_modules/.vite
npm run dev
```

## 📚 Resources

- [React Docs](https://react.dev)
- [TypeScript Docs](https://www.typescriptlang.org/docs)
- [Tailwind CSS](https://tailwindcss.com/docs)
- [Vite Guide](https://vitejs.dev/guide)
- [Gemini AI](https://ai.google.dev/docs)

## 🔄 Git Workflow (When Ready)

```powershell
# Initialize git (if not done)
git init

# Add remote
git remote add origin your-repo-url

# Commit changes
git add .
git commit -m "Initial commit"

# Push to remote
git push -u origin main
```

## 📞 Need Help?

Check:
1. Browser console (F12)
2. Terminal output
3. [DEVELOPMENT.md](DEVELOPMENT.md) for detailed guide
4. [README.md](README.md) for project overview
