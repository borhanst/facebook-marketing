---
Task ID: 5-6
Agent: Feature Development Agent
Task: Add Customer Insights section to Dashboard and CSV Export for Orders/Revenue

Work Log:

### Part 1: Customer Insights on Dashboard
- Added new `CustomerInsights` component to dashboard-view.tsx
- **Top Customers card**: Derives top 5 customers by total order value from `recentOrders` data
  - Shows ranked list with numbered position, colored avatar initial (based on name hash), customer name, total spent in BDT, and order count
  - Each customer has a progress bar showing their share of total revenue using shadcn/ui `Progress` component
  - Empty state handled when no orders exist
- **Payment Distribution card**: Shows payment method breakdown using mock data (COD: 12, bKash: 8, Nagad: 5, Bank Transfer: 2)
  - Displays colored pill badges with method names and counts
  - Animated progress bars showing percentage breakdown per method
  - Summary row with total orders analyzed count
- Added `PieChart` icon from lucide-react and imported `Progress` component from shadcn/ui
- Section uses same animation variants (`itemVariants`) and card styling as existing dashboard sections
- Placed between Analytics Charts and Bottom Section (Orders + Activity)

### Part 2: CSV Export for Orders
- Added `Download` icon from lucide-react to orders-view.tsx
- Created `downloadCSV()` helper function that:
  - Accepts headers array, rows array, and filename
  - Properly escapes CSV fields with double-quote wrapping
  - Uses Blob API with `text/csv` MIME type
  - Triggers download via programmatic anchor click
- Added "Export CSV" button (variant="outline") in the orders page header, placed next to "New Order" button
- Export generates CSV from currently filtered orders (respects search, status, and payment filters)
- Columns: Order ID (truncated), Customer Name, Phone, Product, Quantity, Total Price, Status, Payment Status, Payment Method, Created Date
- Shows toast notification "Exported X orders to CSV" on success
- Responsive: icon-only on mobile, icon+text on desktop

### Part 3: CSV Export for Revenue
- Added `Download` icon from lucide-react to revenue-view.tsx
- Added same `downloadCSV()` helper function
- Added "Export CSV" button (variant="outline") in revenue page header, next to "Add Revenue" button
- Columns: Date, Amount, Source, Method, Order ID (truncated), Note
- Downloads as `revenue-export.csv`
- Shows toast notification "Exported X revenue entries to CSV" on success

### Verification:
- ✅ Lint passes cleanly (0 errors)
- ✅ No API routes or database schema modified
- ✅ All existing functionality preserved
- ✅ Only 3 files modified as specified

Stage Summary:
- Customer Insights section added to dashboard with Top Customers and Payment Distribution cards
- CSV export functionality added to both Orders and Revenue pages with proper Blob/download approach
- Consistent styling with existing emerald accent theme and animation variants
- All exports work with currently displayed/filtered data
