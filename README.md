# GenIA Demo - AI Assistant Demonstrator

A modern, accessible web application showcasing an AI assistant powered by Google's Gemini Pro API with persistent translation capabilities.

## Features

- 🤖 **AI-Powered Chat**: Integration with Google Gemini Pro for intelligent conversations
- 🌐 **Multi-language Support**: Automatic translation with persistent storage
- ♿ **Accessibility First**: WCAG 2.1 AA compliant with screen reader support
- 📱 **Responsive Design**: Optimized for all device sizes
- 🎨 **Modern UI**: Clean, professional design with smooth animations
- 🔒 **Secure**: API keys handled securely through environment variables
- 💾 **Persistent Translations**: Cached translations stored in Supabase database

## Setup Instructions

### 1. Get Your Gemini API Key

1. Visit [Google AI Studio](https://ai.google.dev/)
2. Sign in with your Google account
3. Click "Get API Key" and create a new API key
4. Copy your API key

### 2. Set Up Supabase (Optional but Recommended)

For persistent translation storage, you'll need a Supabase project:

1. Visit [Supabase](https://supabase.com/) and create a free account
2. Create a new project
3. Go to Settings > API in your Supabase dashboard
4. Copy your Project URL and anon/public API key

### 3. Configure Environment Variables

1. Copy the example environment file:
   ```bash
   cp .env.example .env
   ```

2. Open `.env` and configure your API keys:
   ```
   # Required: Gemini API Key
   VITE_GEMINI_API_KEY=your_actual_gemini_api_key_here
   
   # Optional: Supabase Configuration (for persistent translations)
   VITE_SUPABASE_URL=your_supabase_project_url
   VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
   ```

**Note**: If Supabase credentials are not provided, the application will still work but translations will only be cached in memory during the session.

### 4. Install Dependencies

```bash
npm install
```

### 5. Start Development Server

```bash
npm run dev
```

## Database Schema

The application uses the following Supabase tables for persistent translation storage:

- **user_preferences**: Stores user language preferences
- **chat_messages**: Stores chat history with language information
- **product_translations**: Stores translated product content with caching

## Security Best Practices

This application follows security best practices for API key management:

- ✅ API keys stored in environment variables
- ✅ No hardcoded secrets in source code
- ✅ Client-side API calls with proper error handling
- ✅ Rate limiting awareness and error messages
- ✅ Graceful fallback when database is unavailable

## Accessibility Features

- **Keyboard Navigation**: Full keyboard support for all interactive elements
- **Screen Reader Support**: Proper ARIA labels and semantic HTML
- **High Contrast Mode**: Automatic adaptation for users with visual impairments
- **Reduced Motion**: Respects user's motion preferences
- **Focus Management**: Clear focus indicators and logical tab order
- **Skip Links**: Quick navigation for screen reader users

## Translation Features

- **Automatic Translation**: Content is automatically translated based on user language preference
- **Persistent Storage**: Translations are cached in Supabase for improved performance
- **Fallback Support**: Application works offline with in-memory caching when database is unavailable
- **Multi-language Support**: Supports multiple languages including French, English, German, Italian, Arabic, Greek, and Hindi

## Browser Support

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

## API Usage and Limits

The Gemini Pro API has usage limits. Monitor your usage in the Google AI Studio dashboard to avoid exceeding quotas.

## Troubleshooting

### AI Not Responding
- Check that your API key is correctly set in the `.env` file
- Verify your API key is valid in Google AI Studio
- Check browser console for error messages

### Translation Issues
- Verify Supabase credentials are correct (if using persistent storage)
- Check browser console for connection errors
- Application will fallback to in-memory caching if database is unavailable

### Build Issues
- Ensure all dependencies are installed: `npm install`
- Clear cache: `rm -rf node_modules package-lock.json && npm install`

### Database Connection Issues
- Verify your Supabase project is active and accessible
- Check that your Supabase URL and anon key are correctly configured
- The application will continue to work with in-memory translation caching if Supabase is unavailable

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test accessibility with screen readers
5. Test translation functionality
6. Submit a pull request

## License

This project is for demonstration purposes.