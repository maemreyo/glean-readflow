# Glean - English Learning App

An innovative English learning application that helps learners improve their reading skills through an interactive teleprompter, engaging story feed, and social features.

## Features

### 📖 Teleprompter
- **Adjustable Reading Experience**: Control scroll speed, font size, text color, and background color
- **Real-time Customization**: Fine-tune your reading experience with keyboard shortcuts and UI controls
- **Auto-save**: Your reading sessions are automatically saved to localStorage and optionally backed up to Supabase

### 📱 Story Feed
- **Instagram-style Stories**: View and share reading practice stories from the community
- **24-hour Expiry**: Stories automatically expire after 24 hours for fresh content
- **Interactive**: Like and view stories from other learners

### 🎨 Studio
- **Create Reading Sessions**: Build custom reading sessions with your own content
- **Rich Configuration**: Set title, content, scroll speed, font size, colors, and more
- **Session Management**: Edit, delete, and share your reading sessions

### 👥 Community
- **User Profiles**: Customizable display names, avatars, and bios
- **Social Features**: Follow other learners and track their progress
- **Progress Tracking**: Monitor your reading speed and improvement over time

## Tech Stack

### Frontend
- **Framework**: Next.js 14+ with App Router
- **Language**: TypeScript 5.3+ (strict mode)
- **Styling**: Tailwind CSS 4+ with shadcn/ui components
- **State Management**: Zustand 4.4+ for client state
- **Animations**: Framer Motion 12+ for engaging UI transitions
- **Notifications**: Sonner for toast notifications

### Backend
- **Database**: Supabase (PostgreSQL)
- **Authentication**: Supabase Auth
- **Storage**: Supabase Storage for user assets
- **Real-time**: Supabase Realtime subscriptions

### Development Tools
- **Package Manager**: npm
- **Linting**: ESLint with Next.js config
- **Type Checking**: TypeScript 5.3+

## Project Structure

```
glean-v2/
├── app/                      # Next.js app directory
│   ├── auth/                # Authentication pages
│   ├── stories/             # Story feed page
│   ├── studio/              # Studio page for creating sessions
│   ├── teleprompter/        # Teleprompter page
│   ├── layout.tsx           # Root layout
│   ├── page.tsx             # Home page
│   └── globals.css          # Global styles
├── components/              # React components
│   ├── auth/               # Authentication components
│   ├── home/               # Home page components
│   ├── stories/            # Story-related components
│   ├── teleprompter/       # Teleprompter components
│   └── ui/                 # shadcn/ui components
├── lib/                    # Utility libraries
│   ├── contexts/           # React contexts (Auth)
│   ├── stores/             # Zustand stores
│   └── supabase/           # Supabase client functions
├── supabase/               # Supabase configuration
│   └── migrations/         # Database migrations
└── public/                 # Static assets
```

## Getting Started

### Prerequisites

- Node.js 18+ installed
- npm or yarn package manager
- A Supabase account and project

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd glean-v2
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**

   Create a `.env.local` file in the root directory:
   ```bash
   cp .env.example .env.local
   ```

   Update the file with your Supabase credentials:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=your-supabase-project-url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
   ```

   To get these values:
   - Go to [Supabase Dashboard](https://supabase.com/dashboard)
   - Select your project
   - Navigate to Settings → API
   - Copy your Project URL and anon/public key

4. **Set up the database**

   Run the database migrations:
   ```bash
   # Using the Supabase CLI
   supabase db push

   # Or manually apply migrations from supabase/migrations/
   ```

5. **Run the development server**
   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000) in your browser.

## Development Workflow

### Available Scripts

```bash
# Start development server
npm run dev

# Build for production
npm run build

# Start production server
npm start

# Run linting
npm run lint
```

### Code Style

- **TypeScript**: Strict mode enabled
- **Components**: Functional components with hooks
- **Styling**: Tailwind CSS utility classes
- **File Naming**: kebab-case for files, PascalCase for components

### Component Guidelines

- Use `'use client'` directive for components using hooks or browser APIs
- Export components as named exports for better tree-shaking
- Include JSDoc comments for component documentation
- Use TypeScript interfaces for props

### State Management

- **Client State**: Use Zustand stores for complex client state
- **Server State**: Use Supabase queries directly in components
- **Auth State**: Use the `useAuth()` hook from `AuthContext`

### Testing

Tests are configured with Jest and React Testing Library. Run tests with:
```bash
npm test
```

## Deployment

### Vercel (Recommended)

1. Push your code to a Git repository (GitHub, GitLab, or Bitbucket)
2. Import your project in [Vercel](https://vercel.com/new)
3. Add environment variables:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
4. Deploy!

### Other Platforms

Build the application:
```bash
npm run build
```

Start the production server:
```bash
npm start
```

The application will be available at `http://localhost:3000`.

## Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `NEXT_PUBLIC_SUPABASE_URL` | Your Supabase project URL | Yes |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Your Supabase anonymous key | Yes |

## Database Schema

The application uses the following main tables:

- `profiles` - User profiles with display name, avatar, and bio
- `reading_sessions` - Reading practice sessions with content and settings
- `stories` - User stories shared from reading sessions
- `story_views` - Track story views
- `story_likes` - Track story likes

See [`docs/database-schema.md`](docs/database-schema.md) for complete schema documentation.

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License.

## Support

For issues, questions, or suggestions, please open an issue on GitHub.
