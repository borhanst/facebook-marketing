# Task 7: Marketing Plan Generator View

## Status: Completed

## File Created
- `/home/z/my-project/src/components/marketing/marketing-view.tsx`

## Summary
Created the `MarketingView` component — a comprehensive, dark-themed marketing plan generator view for the SocialSell Facebook automation system. The component follows the established project patterns (framer-motion animations, shadcn/ui components, emerald/amber accent colors, toast notifications).

## Features Implemented

### 1. Header Section
- Title "Marketing Plans" with Target icon in a gradient emerald container
- "Create Plan" button with Plus icon, emerald-to-teal gradient styling

### 2. Summary Stats Bar
- Three stat cards showing counts for Active, Completed, and Archived plans
- Each with its own color-coded icon and background

### 3. Create Plan Dialog
- **Plan Title** (Input) - required
- **Objective/Goal** (Textarea) - required, with example placeholder
- **Target Audience** (Input) - required
- **Budget** (Input) - required, with BDT example placeholder
- **Duration** (Select) - 1 Week, 2 Weeks, 1 Month, 3 Months, 6 Months
- **Generate Marketing Plan** button with AI loading state (Loader2 spinner)
- Form validation: all fields required before enabling generate button
- Calls `POST /api/marketing` with `generate: true`

### 4. Plans Grid
- Responsive 1/2/3 column grid layout
- Each plan card shows:
  - Plan title (line-clamped)
  - Status badge (Active/Completed/Archived) with color-coded dot indicator
  - Target audience, Budget, Duration metadata with Lucide icons
  - Objective preview (line-clamped)
  - Created date
  - Status indicator stripe at top of card
  - **Preview** button (Eye icon) → opens detail dialog
  - **Archive** button (Archive icon) → PATCH `/api/marketing?id=xxx`
  - **Delete** button (Trash2 icon) → opens delete confirmation

### 5. Plan Detail Dialog
- Full-width dialog showing complete marketing plan
- Metadata bar with audience, budget, duration, date
- Objective callout box with emerald styling
- Full plan content rendered via ReactMarkdown with prose styling
- Scrollable content area

### 6. Delete Confirmation Dialog
- AlertDialog with destructive styling
- Cancel/Confirm buttons with loading state

### 7. Empty State
- Decorative Target icon with floating accent elements
- Descriptive text and CTA button

### 8. Loading State
- Skeleton loaders for header and 6-card grid

## API Integration
- `GET /api/marketing` — Fetch all plans
- `POST /api/marketing` — Generate plan (`{ generate: true, title, objective, targetAudience, budget, duration }`)
- `PATCH /api/marketing?id=xxx` — Archive/restore plan
- `DELETE /api/marketing?id=xxx` — Delete plan

## Technical Details
- `"use client"` directive
- TypeScript with strict typing
- framer-motion for stagger animations, AnimatePresence for grid items
- ReactMarkdown for rendering AI-generated markdown content
- shadcn/ui: Dialog, Card, Badge, Button, Input, Textarea, Select, Skeleton, Separator, Label, AlertDialog
- Lucide icons: Target, Sparkles, Eye, Archive, Trash2, Calendar, Users, Banknote, Plus, FileSearch, Loader2, AlertCircle
- sonner toast for success/error notifications
- Responsive design with Tailwind breakpoints (sm, md, xl)
- Dark theme with emerald/amber accents matching project design system
- ESLint passes cleanly with zero errors
