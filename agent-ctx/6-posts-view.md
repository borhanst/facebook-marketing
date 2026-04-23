# Task 6: AI Post Generator View (PostsView)

## File Created
- `/home/z/my-project/src/components/posts/posts-view.tsx`

## Summary
Created a comprehensive `"use client"` React component `PostsView` for the SocialSell AI Post Generator feature. The component follows the established project patterns (dark theme, emerald/amber accents, framer-motion animations, shadcn/ui components).

## Features Implemented

### 1. Header
- Title "AI Post Generator" with Sparkles icon in amber gradient
- Subtitle description
- "New Post" button with Plus icon (amber-to-orange gradient)

### 2. Create Post Panel (Expandable Card)
- Collapsible card with animated open/close (AnimatePresence)
- **Select Product** dropdown (fetches from `/api/products`)
- **Post Type** Select: Product Showcase, Promotional, Engagement, Announcement, Sale/Discount
- **Tone** Select: Professional, Casual, Enthusiastic, Urgent, Storytelling
- **Target Audience** Input field
- **Key Points** Textarea (optional)
- **Generate Post** button with loading spinner (amber gradient, calls `POST /api/posts` with `generate: true`)
- **Generated post preview** with:
  - ReactMarkdown rendering
  - Copy button (clipboard)
  - "Save Draft" button (calls `POST /api/posts` with `generate: false`)
  - "Publish Now" button (calls `POST /api/posts` with `generate: false`, `status: "published"`)

### 3. Posts Grid (2-column on desktop)
- Post title and product name
- Post content with ReactMarkdown (truncated at 200 chars, expandable)
- Post type badge with colored icons
- Status badge (Draft/Published/Scheduled/Failed) with colored dot indicator
- Tone badge
- Engagement stats (likes, comments, shares)
- Created date
- Action buttons: Copy, Edit, Publish (for drafts)
- Dropdown menu: Copy Content, Edit Post, Publish, Delete

### 4. Stats Row
- Total Posts, Published, Drafts, Total Likes

### 5. Empty State
- Decorative illustration with Sparkles and Zap icons
- Call-to-action "Generate Your First Post" button

### 6. Edit Post Dialog
- Edit title and content of existing posts
- Saves via `PATCH /api/posts?id=xxx`

### 7. Delete Confirmation Dialog
- Confirmation before deletion
- Calls `DELETE /api/posts?id=xxx`

### 8. Skeleton Loaders
- Generate panel skeleton
- Posts grid skeleton (4 cards)

## API Integration
- `GET /api/posts` - Fetch all posts
- `POST /api/posts` - Create/generate post (with `generate: true/false`)
- `PATCH /api/posts?id=xxx` - Update post (title, content, status)
- `DELETE /api/posts?id=xxx` - Delete post
- `GET /api/products` - Fetch products for dropdown

## Design Decisions
- Amber/orange accents for AI features (gradient buttons, badges, icons)
- Emerald accents for success/publish actions
- Status indicator stripes on post cards (green for published, amber for scheduled, red for failed)
- Consistent with existing views' animation patterns (containerVariants, itemVariants, cardHover)
- Custom scrollbar styling via `custom-scrollbar` class
- Prose styling for ReactMarkdown content rendering

## Lint Status
- ✅ No errors, clean lint pass
