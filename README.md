# Rayeva AI Systems Assignment Plan

[📺 Watch Project Demo on Loom](https://www.loom.com/share/59fe1a9a553945a889bc9cc1c6c08e5a)

## Tech Stack

- **Backend:** Node.js with TypeScript and Express
- **Database:** SQLite via Prisma - chosen for easy setup and portability for the assignment.
- **AI Provider:** Google Gemini API (using `gemini-2.5-flash` for structured JSON outputs).
- **Validation:** Zod Schema Validation

## Getting Started

### Prerequisites

- Node.js (v18+)
- NPM
- Gemini API Key (stored in `.env`)

### Installation

```bash
npm install
npx prisma generate
npx prisma db push
```

### Running the Project

- **Development Mode:**
  ```bash
  npm run dev
  ```
- **Production Build (Build & Start):**
  ```bash
  npm run build # transpile typeScript
  npm run start # run from dist folder
  ```
- **Database Management:**
  ```bash
  npx prisma studio # open the prisma db ui
  ```

## Implemented Modules

1.  **Module 1: AI Auto-Category & Tag Generator**
    - **Input:** Product name, description, and a predefined list of primary categories.
    - **AI Task:** Assign primary category, suggest sub-category, generate 5-10 SEO tags, suggest sustainability filters.
    - **Output:** Structured JSON.
    - **Storage:** Save the generated metadata to the database linked to the product.

2.  **Module 2: AI B2B Proposal Generator**
    - **Input:** Client needs, budget constraints.
    - **AI Task:** Suggest sustainable product mix, allocate budget, estimate cost breakdown, and write impact positioning summary.
    - **Output:** Structured JSON.
    - **Storage:** Save to `Proposal` table in the database.
3.  **Module 3: AI Impact Reporting Generator**
    - **Input:** Past order data (total amount, items).
    - **AI Task:** Logically estimate plastic saved, carbon avoided, summarize local sourcing, and write an impact statement.
    - **Output:** Structured JSON.
    - **Storage:** Save to `ImpactReport` linked directly to an `Order`.

## Technical Requirements Addressed

- **Structured JSON outputs:** Enforced via Gemini's JSON mode and Zod validation.
- **Prompt + response logging:** Middleware/service to log all AI interactions to the database.
- **Environment-based API key management:** Using `.env` files.
- **Clear separation of AI and business logic:** AI services will handle prompt construction and API calls; business logic services will handle data preparation, validation, and database operations.
- **Error handling and validation:** Global error handler in Express, Zod for schema validation.

## Step-by-Step Implementation Plan

### Phase 1: Project Setup

1.  Initialize Node.js project with TypeScript.
2.  Install dependencies (Express, Prisma, Google Gen AI SDK, Zod, dotenv).
3.  Set up Prisma schema (Products, Categories, Orders, Conversations, AILogs).
4.  Create basic Express server structure (routes, controllers, services).

### Phase 2: Core AI & Logging Infrastructure

1.  Create an AI Service wrapper to handle Gemini API calls.
2.  Implement prompt and response logging mechanism (saving to `AILog` table).
3.  Set up Zod schemas for expected AI outputs.

### Phase 3: Module 1 Implementation (Auto-Category)

1.  Create `POST /api/products/categorize` endpoint.
2.  Design the prompt for auto-categorization.
3.  Implement business logic to validate against predefined categories.
4.  Save the result to the database.

### Phase 4: Module 4 Implementation (WhatsApp Bot)

1.  Create `POST /api/webhook/whatsapp` endpoint (simulated webhook).
2.  Design the prompt for the support bot, providing it with tools/context to fetch order status.
3.  Implement business logic to fetch order data from the database if the AI identifies an order query.
4.  Implement escalation logic based on AI intent classification.
5.  Log the conversation.

### Phase 5: Documentation & Architecture Outlines

1.  Include setup instructions.
2.  Document API endpoints and expected request/response formats.

### Phase 6: Module 2 Implementation (B2B Proposal)

1.  Create `POST /api/proposals/generate` endpoint.
2.  Design system prompt for proposing sustainable product mixes within budget.
3.  Save the generated Proposal to the database.

### Phase 7: Module 3 Implementation (Impact Reporting)

1.  Create `POST /api/impact-reports/generate` endpoint.
2.  Retrieve order details to calculate accurate logic-based environmental metrics.
3.  Design system prompt for impact assessment.
4.  Save the generated ImpactReport to the database linked to the order.

## Architecture Overview

The application follows a modular monolith architecture built with **Node.js, Express, and TypeScript**.

- **Controllers & Routing:** Located in `src/controllers` and `src/routes`, these modules handle HTTP requests, coordinate business logic, and orchestrate the data flow.
- **AI Service Abstraction (`src/services/ai.service.ts`):** This central service abstracts the communication with the **Google Gemini API** (`gemini-2.5-flash`). It exposes a generic `generateStructuredResponse` function that accepts a Zod schema to enforce and validate the structure of the AI's JSON output. Every interaction via this service is automatically recorded in the `AILog` table for audit and debugging purposes.
- **Data Layer:** Uses **Prisma ORM** with **SQLite** for type-safe database access and schema management.
- **Schema Validation:** Uses **Zod** (`src/schemas`) to strictly validate incoming HTTP request payloads, as well as the JSON output generated by the Gemini API, ensuring predictability in the system.

## AI Prompt Design Explanation

The AI prompt engineering strategy focuses on reliability, strict schema adherence, and context grounding:

1. **System vs. User Prompts:**
   Each AI integration clearly separates system instructions from user data.
   - _System Prompt:_ Assigns a specific persona (e.g., "expert AI product categorizer", "AI B2B Sales Consultant"), defines the task rules, and provides the exact expected JSON schema.
   - _User Prompt:_ Embeds the dynamic data for the specific request (e.g., product names, budget limits, order amounts) to be processed.

2. **JSON Mode & Strong Typing:**
   The application leverages Gemini's JSON mode (`responseMimeType: 'application/json'`). Furthermore, the system prompts explicitly dictate the expected JSON structure down to the property types. The resulting JSON string is then rigorously parsed and validated against a Zod schema before being accepted by the application.

3. **Dynamic Constraints and Grounding:**
   - **Strict Boundaries:** In the Auto-Category module, the AI is dynamically constrained by injecting a predefined list of allowed primary categories into the prompt, ensuring it cannot invent invalid categories.
   - **Mathematical Constraints:** In the B2B Proposal module, the prompt explicitly instructs the AI that the allocated budget must not exceed the user's defined budget constraint.
   - **Contextual Estimation:** For the Impact Reporting module, the AI is given order amounts and statuses to calculate logically sound, estimations of sustainability metrics rather than completely hallucinating data.
