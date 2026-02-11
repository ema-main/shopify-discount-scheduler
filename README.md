# Shopify Discount Scheduler

Schedule discounts in advance with automatic activation and deactivation. Perfect for flash sales, holiday promotions, and time-limited offers.

## Features

- **Schedule Discounts** — Set start/end datetime for any discount code
- **Calendar View** — See all scheduled discounts on a visual calendar
- **Auto Enable/Disable** — Background job automatically activates/deactivates discounts
- **Discount Templates** — Save common discount configurations for quick reuse

## Tech Stack

- **Framework:** Remix (Shopify app framework)
- **UI:** Shopify Polaris components
- **Database:** SQLite with WAL mode (better-sqlite3)
- **API:** Shopify Admin GraphQL API
- **Language:** TypeScript

## Getting Started

### Prerequisites

- Node.js 18+
- A Shopify Partner account
- A development store

### Installation

```bash
# Clone and install
cd shopify-discount-scheduler
npm install

# Copy environment variables
cp .env.example .env
# Edit .env with your Shopify credentials

# Start development server
npm run dev
```

### Development

The app runs at `http://localhost:3000` by default.

**Pages:**
- `/discounts` — Main discount management page
- `/templates` — Manage discount templates
- `/api/scheduler` — API endpoint to trigger/view scheduler

### Running the Scheduler

The scheduler can be triggered in several ways:

1. **Manual API call:**
   ```bash
   curl -X POST http://localhost:3000/api/scheduler
   ```

2. **Standalone process:**
   ```bash
   npm run scheduler
   ```

3. **Cron job (production):**
   ```bash
   # Run every minute
   * * * * * curl -X POST https://your-app.com/api/scheduler
   ```

## Project Structure

```
├── app/
│   ├── components/      # React components
│   │   ├── CalendarView.tsx
│   │   ├── DiscountForm.tsx
│   │   ├── DiscountList.tsx
│   │   └── TemplateForm.tsx
│   ├── db/
│   │   └── schema.ts    # SQLite schema & connection
│   ├── jobs/
│   │   └── scheduler.ts # Background job logic
│   ├── lib/
│   │   ├── discounts.server.ts  # Database operations
│   │   └── shopify.server.ts    # Shopify API integration
│   ├── routes/
│   │   ├── _index.tsx
│   │   ├── api.scheduler.tsx
│   │   ├── discounts.tsx
│   │   └── templates.tsx
│   ├── types/
│   │   └── discount.ts  # TypeScript types
│   └── root.tsx
├── data/                # SQLite database (gitignored)
├── package.json
├── tsconfig.json
└── vite.config.ts
```

## Database Schema

### scheduled_discounts
| Column | Type | Description |
|--------|------|-------------|
| id | INTEGER | Primary key |
| shop | TEXT | Shopify shop domain |
| discount_id | TEXT | Shopify discount ID (after creation) |
| title | TEXT | Discount name |
| code | TEXT | Discount code |
| discount_type | TEXT | percentage, fixed_amount, free_shipping |
| discount_value | REAL | Discount amount |
| start_time | TEXT | ISO timestamp |
| end_time | TEXT | ISO timestamp |
| status | TEXT | scheduled, active, completed, cancelled |

### discount_templates
| Column | Type | Description |
|--------|------|-------------|
| id | INTEGER | Primary key |
| shop | TEXT | Shopify shop domain |
| name | TEXT | Template name |
| discount_type | TEXT | percentage, fixed_amount, free_shipping |
| discount_value | REAL | Default discount amount |

### job_logs
| Column | Type | Description |
|--------|------|-------------|
| id | INTEGER | Primary key |
| scheduled_discount_id | INTEGER | Foreign key |
| action | TEXT | activate, deactivate |
| status | TEXT | success, error |
| message | TEXT | Log message |
| executed_at | TEXT | ISO timestamp |

## Production Deployment

For production use with Shopify:

1. Register your app in Shopify Partners Dashboard
2. Configure OAuth scopes: `read_discounts`, `write_discounts`
3. Deploy to a hosting provider (Vercel, Fly.io, etc.)
4. Set up cron job for scheduler (every minute recommended)
5. Configure webhook for real-time updates (optional)

## License

MIT
