# Building Your Own Services

The old services have been removed. Here's how to build your own:

## What Changed

✅ **Removed:**
- `services/dataService.ts` - Old API service
- `services/geminiService.ts` - Old AI service

✅ **Created Templates:**
- `services/apiService.ts` - Template for your API calls
- `services/aiService.ts` - Template for AI integration
- `services/authService.ts` - Ready-to-use auth helpers

✅ **Updated App:**
- All service calls replaced with local state management
- Added `// TODO:` comments where you need to add your services
- App now works with mock data (MOCK_USERS, MOCK_SESSIONS)

## How to Add Your Services

### 1. API Service

Edit `services/apiService.ts`:

```typescript
async getUsers(): Promise<User[]> {
  const response = await fetch(`${API_BASE_URL}/users`);
  return await response.json();
}
```

Then in `App.tsx`, replace:
```typescript
// TODO: Replace with your own service call
const loadedUsers = [...MOCK_USERS];
```

With:
```typescript
const loadedUsers = await apiService.getUsers();
```

### 2. AI Service

Edit `services/aiService.ts`:

```typescript
import { GoogleGenAI } from "@google/genai";

async chat(message: string): Promise<string> {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: message,
  });
  return response.text;
}
```

Then in `components/AICoachChat.tsx`, replace the TODO with:
```typescript
import { aiService } from '../services/aiService';
// ...
const responseText = await aiService.chat(userMsg.text);
```

### 3. Authentication

Already implemented! Use `authService` from `services/authService.ts`:

```typescript
import { authService } from './services/authService';

// Save login
authService.saveSession(user.id);

// Check if logged in
if (authService.isAuthenticated()) {
  const userId = authService.getCurrentUserId();
}

// Logout
authService.clearSession();
```

## Current State

The app works with **mock data** from `constants.ts`:
- ✅ Login/Register works
- ✅ All dashboards work
- ✅ Data persists in memory (lost on refresh)
- ⚠️ AI chat shows placeholder message
- ⚠️ Direct messaging is empty (no backend)

## Next Steps

1. **Build Backend API** (optional)
   - Create REST API endpoints
   - Update `apiService.ts` with real calls

2. **Add AI Integration** (optional)
   - Get API key (Gemini, OpenAI, etc.)
   - Implement `aiService.ts`

3. **Add Database** (optional)
   - Replace mock data with real persistence
   - Connect to your database

## Finding TODO Comments

Search for `// TODO:` in your code to find all places where you need to add your services:

```bash
# In VS Code, press Ctrl+Shift+F and search for: // TODO:
```

You'll find TODOs in:
- `App.tsx` - All data operations
- `components/AICoachChat.tsx` - AI chat
- `pages/ChatPage.tsx` - Direct messaging

## Tips

- Start with one service at a time
- Test with mock data first
- Use browser console (F12) to debug
- Check Network tab for API calls

---

The app is ready for you to add your own backend! 🚀
