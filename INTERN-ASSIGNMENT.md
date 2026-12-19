# Project 01 — Intern assignment
## Objective
Learn how frontend, backend API, authentication, relational database and cloud deployment work together.

Suggested duration: 4 working days (mentor can adjust).

### Day 1 — Setup & understanding
- Extract source, install dependencies on Windows and run in VS Code.
- Create a new Supabase project and run the provided SQL.
- Create two test users and configure environment variables.
- Draw the browser → Next.js API → Supabase architecture in your own words.

### Day 2 — CRUD & validation
- Add at least five fictional products, edit two and delete one.
- Verify browser reload preserves saved data.
- Inspect GET, POST, PATCH and DELETE requests in DevTools.
- Test blank/invalid inputs, negative stock, duplicate SKU and requests without a token.
- Demonstrate that account B cannot read, update or delete account A's products (including direct API attempts).

### Day 3 — Required coding tasks (not implemented in the starter)
1. Add a category filter that works together with the existing search.
2. Add a sorting control for product name, quantity and price.
3. Add a CSV export of the currently filtered products; exclude secrets and escape CSV cells safely, including spreadsheet formula injection.
4. Add server-side pagination to GET /api/products and adjust the dashboard to show page controls and correct full-inventory summary values.
5. Add at least three new validation or API tests. Explain every change in your own words.

### Day 4 — Git & deployment
- Commit your own improvements to GitHub.
- Run npm test and npm run build.
- Deploy on Vercel, configure both environment variables and test production.
- Submit a short report showing what you learned and problems you solved.

## Deliverables
- GitHub repository link (grant mentor read access if private)
- Live Vercel URL
- Screenshots of dashboard, Supabase table with fictional data, network API status, and successful deployment. Remove credentials and tokens.
- Test results and screenshots proving user isolation
- One-page explanation: architecture, five CRUD/API concepts, RLS, deployment steps, changes, and blockers
- Final project ZIP without node_modules, .next or .env.local

## Evaluation (100 marks)
| Category | Marks |
|---|---:|
| Local setup and environment configuration | 10 |
| Supabase SQL, login and RLS isolation | 20 |
| API and CRUD understanding / testing | 20 |
| Independent coding tasks | 25 |
| Git, deployment and production verification | 15 |
| Documentation and explanation | 10 |

## Mentor review questions
1. Why is the original out/ folder insufficient for a live backend?
2. What is the difference between GET, POST, PATCH and DELETE?
3. How is a user authenticated and how does RLS isolate rows?
4. Why must the service-role key never be sent to the browser?
5. What happens when an environment variable is missing?
6. Can you explain and modify your pagination implementation without copying?
