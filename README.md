# AutoSupport - Project Structure

## 📁 Folder Structure

```
ResolveIQ/
├── app/                          # Next.js App Router
│   ├── layout.tsx               # Root layout with Sidebar
│   ├── page.tsx                 # Dashboard page
│   ├── globals.css              # Global styles with Cyberpunk theme
│   ├── tickets/
│   │   └── page.tsx            # Tickets list page
│   ├── analytics/
│   │   └── page.tsx            # Analytics page
│   └── settings/
│       └── page.tsx            # Settings page
│
├── components/                   # Reusable UI components
│   ├── sidebar.tsx              # Persistent navigation sidebar
│   └── ui/                      # Shadcn UI components
│       ├── button.tsx
│       ├── card.tsx
│       └── badge.tsx
│
├── lib/                         # Utility functions and clients
│   ├── prisma.ts               # Prisma client singleton
│   ├── supabase.ts             # Supabase client
│   └── utils.ts                # Utility functions (cn)
│
├── services/                    # Business logic layer
│   ├── decision-engine.ts      # AI-powered ticket routing
│   ├── ai-service.ts           # OpenAI integration
│   └── ticket-service.ts       # Ticket CRUD operations
│
├── prisma/
│   └── schema.prisma           # Database schema
│
├── package.json                # Dependencies
├── tsconfig.json               # TypeScript config
├── tailwind.config.ts          # Tailwind CSS config
├── next.config.ts              # Next.js config
├── components.json             # Shadcn UI config
├── .env.example                # Environment variables template
└── .gitignore                  # Git ignore rules
```

## 🎯 Key Features Implemented

### 1. **Decision Engine** (`services/decision-engine.ts`)
- `evaluateTicket()` function with comprehensive logic
- Sentiment analysis placeholder
- Complexity detection
- Knowledge base matching (RAG-ready)
- Confidence scoring algorithm
- Action routing: AUTO_REPLY | HUMAN_HANDOFF | ESCALATE

### 2. **AI Service** (`services/ai-service.ts`)
- OpenAI integration
- Response generation
- Sentiment analysis
- Embedding creation for RAG
- Cosine similarity calculation

### 3. **Ticket Service** (`services/ticket-service.ts`)
- Complete CRUD operations
- Status management
- Assignment logic
- Message handling
- Statistics aggregation

### 4. **UI Components**
- **Sidebar**: Persistent navigation with active state
- **Dashboard**: Metrics cards with AI performance
- **Tickets**: List view with AI metadata
- **Dark Mode**: Cyberpunk/SaaS aesthetic by default

## 🎨 Design System

- **Colors**: Purple primary (#A855F7), Cyan accent (#00FFFF)
- **Theme**: Dark mode with glow effects
- **Icons**: Lucide React
- **Fonts**: Inter (Google Fonts)
- **Components**: Shadcn UI with custom styling
