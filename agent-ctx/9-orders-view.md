# Task 9: Orders Management View

## Work Record

**Component**: `/home/z/my-project/src/components/orders/orders-view.tsx`

### Summary
Created a comprehensive Orders management view component for the SocialSell Facebook automation system. The component follows the established project patterns (emerald accents, dark theme, framer-motion animations, shadcn/ui, sonner toasts).

### Features Implemented

1. **Header** — Title "Orders" with count badge and "New Order" button
2. **Stats Row** — 4 stat cards: Pending, Processing, Shipped, Delivered (computed from orders data)
3. **Filter Bar** — Search input (name/phone/ID), status filter (All + 6 statuses), payment status filter (All + 4 statuses)
4. **New Order Dialog** — Full form with:
   - Customer Name/Phone/Address (required)
   - Product selector (fetched from `/api/products`)
   - Quantity, Unit Price (auto-filled from product), auto-calculated Total
   - Note, Payment Method (bKash/Nagad/COD/Bank Transfer), Payment Note
5. **Orders Table** — Columns: Order ID (truncated), Customer (name+phone), Product, Qty×Price=Total, Status badge, Payment badge, Date, Actions dropdown
6. **Order Detail Dialog** — Full order details with customer info, order info, notes, dates
7. **Create Courier Dialog** — Steadfast integration form with pre-filled delivery address/COD amount, plus area/city/weight fields
8. **Confirm Payment Dialog** — Amount and payment method selection
9. **Update Status Dialog** — Clickable status options with current indicator
10. **Delete Confirmation Dialog** — With confirmation prompt
11. **Empty State** — When no orders exist
12. **No Results State** — When filters return no results
13. **Skeleton Loaders** — Stats row, filter bar, and table skeletons during loading

### API Integration
- `GET /api/orders` — Fetch all orders
- `POST /api/orders` — Create new order
- `PATCH /api/orders?id=xxx` — Update status, confirm payment, create courier
- `DELETE /api/orders?id=xxx` — Delete order
- `GET /api/products` — Fetch products for dropdown

### Technical Details
- Uses: Dialog, Table, Card, Badge, Button, Input, Textarea, Select, Skeleton, Separator, DropdownMenu, Label from shadcn/ui
- Uses: motion/AnimatePresence from framer-motion
- Uses: toast from sonner
- Uses: 20+ Lucide icons
- All 6 order statuses color-coded: pending(amber), confirmed(sky), processing(violet), shipped(blue), delivered(emerald), cancelled(rose)
- All 4 payment statuses color-coded: pending(amber), paid(emerald), confirmed(emerald), partial(orange)
- BDT currency symbol (৳) used by default
- Responsive design with mobile-first approach
- ESLint passes cleanly
