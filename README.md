# Weblix Platform

Weblix is a multi-tenant website management platform I'm building to simplify creating and maintaining websites for local businesses. It brings business information, website content, and website previews into one application.

Today, you can manage businesses, edit structured website content, privately preview a roofing website from saved data, configure publishing, and review and confirm CSV imports. AI copy generation is not implemented.

Built with **Next.js, React, TypeScript, and Supabase/PostgreSQL**.

**How it's built:** AI agents turn an approved goal into an issue with acceptance criteria, build it in a pull request with tests and screenshots, and review the final revision. I set the outcome, check the evidence, and decide what merges.

**[Live site](https://weblix-platform.vercel.app)** · **Example:** [issue #43](https://github.com/kaylahellbusch/weblix-platform/issues/43) → [PR #51 with tests and before/after screenshots](https://github.com/kaylahellbusch/weblix-platform/pull/51) → [review of its final revision](https://github.com/kaylahellbusch/weblix-platform/pull/51#issuecomment-6813852535)

[Features](#key-features) · [Architecture](#architecture) · [Engineering decisions](#engineering-decisions) · [AI workflow](#ai-assisted-development-workflow) · [Run locally](#local-development)

![A published example site for a fictional roofing business, with a chosen brand color](docs/images/published-site.png)

Synthetic data from a local run.

## Key features

- **Business management:** create, view, edit, and delete business records, with contact and location details.
- **Publishing settings:** the business edit page saves a unique subdomain and a Published switch, off by default. The public-site route serves published businesses when `ROOT_DOMAIN` and the public website migration are configured.
- **Website content editing:** save a headline, introduction, ordered services, service areas, and a brand color. Validation keeps failed edits in the form so you can correct them.
- **[Read-only website preview](https://github.com/kaylahellbusch/weblix-platform/pull/69):** open **Preview website** from business details to see saved facts and content in the Granite roofing design. Empty sections are omitted, and the private preview's demo contact form sends nothing. Published sites have a visitor contact form and an owner-only Messages inbox.
- **CSV review and import:** inspect valid rows, errors, and duplicates before confirming. The import saves valid unique rows together, with a way to retry if the response is lost.
- **Account separation:** each signed-in account manages its own businesses and content, with access checks in both the app and database. Public sites use a separate cookie-free anonymous client that calls a narrow security definer function.
- **Authentication:** existing accounts can sign in, reset a password, and update it after a valid recovery link. A signup page exists but is off in the app unless `SIGNUP_ENABLED` is exactly `"true"`; disable signups in Supabase Auth too. With Supabase's default email templates, open a reset link in the browser that requested it.

### Authenticated business workflow

Sign in at `/login`, add an example business from `/admin`, and continue directly to its **Content** page to write and save its copy. The content editor's **Preview** link shows saved content only; **Preview website** on business details opens the same private preview. Reload to see the saved content. On the **Add business** page, the **Import from CSV** tab lets you inspect a file before importing anything.

For a concrete example, upload a file with one valid row, a copy of that row, and a row with an invalid email. Review shows **1 valid, 1 duplicate, and 1 invalid**. Cancel saves nothing; confirming saves one business. The [full walkthrough](docs/development.md#authenticated-business-workflow) includes the file and expected results.

### Demo and preview

Explore the account-free [demo](https://weblix-platform.vercel.app/demo): fictional businesses, read-only content examples, and CSV validation in browser memory. Reload restores the current page’s initial state; Reset demo returns to the business grid and clears the CSV review. Nothing is imported or saved. The demo excludes the signed-in preview and publishing controls.

[Local setup](#local-development) creates test accounts; an existing installation requires an account in its Supabase project. The content editor saves copy; **Preview website** on business details renders it privately for the owner. A published business can be served at its subdomain once [public hosting is configured](#public-business-sites).

## Architecture

Weblix runs as **one Next.js App Router application**. Server-rendered pages load data; interactive forms call server actions to check access and validate input. Repository functions for signed-in workflows handle database access through the signed-in user's session. PostgreSQL row-level security (RLS) checks which records that user can read or change. Public sites use a cookie-free anonymous Supabase client that calls the `read_public_website` security definer function, rather than using a visitor's signed-in session.

| Component | Responsibility |
| --- | --- |
| Next.js 16, React 19, strict TypeScript | Routes, forms, server actions, and application logic in [`apps/web`](apps/web) |
| Tailwind CSS v4 | Application styling |
| Zod | Validates business details and website content; CSV rows reuse business validation |
| Supabase Auth + PostgreSQL | Sign-in, saved data, ownership rules, and import transactions |
| Vitest + Testing Library | Application and component tests; separate SQL and Python suites check database behavior |

The interface, business logic, and database access stay separate within one app. That keeps the current workflows in one deployable unit without a separate API service or worker to maintain. Background generation jobs aren't implemented.

The [migrations](supabase/migrations) define four tables: `businesses` holds business facts and ownership, `website_content` holds an optional content document per business, `business_import_receipts` records import requests and counts for retries, and `contact_messages` stores visitor messages for owners. Deleting a business removes its content and messages; import receipts remain so earlier requests can still be recognized.

## Public business sites

Set the server-only `ROOT_DOMAIN` to your root domain (for example, `useweblix.com`) and configure wildcard DNS in your hosting provider. Without `ROOT_DOMAIN`, normal app routing is used. The apex, `www`, and `*.vercel.app` serve the normal app. Locally set `ROOT_DOMAIN=localhost` and visit `<subdomain>.localhost:3000`. Only published businesses appear, using the same Granite rendering as the owner preview without its preview bar or demo form. Visitor messages are stored in the owner's Messages inbox; no email or text notification is sent. Public reads and submissions use cookie-free anonymous clients and narrow security-definer database functions; pages are rendered on each request so unpublishing takes effect on the next request. Apply the public website and contact messages migrations before enabling the domain.

## Engineering decisions

### Access checks in the app and database

**Problem:** Knowing a business's URL shouldn't let another account read or change it. Hiding a link isn't an access check.

**Solution:** Pages and actions check the signed-in user, business queries include the owner's ID, and PostgreSQL RLS enforces ownership for database requests too. Content permissions follow the parent business, including attempts to move content to another business.

**Tradeoff:** Both paths need testing. App tests alone can't establish that direct database requests are restricted correctly.

**Evidence:** [Business access testing](https://github.com/kaylahellbusch/weblix-platform/issues/9#issuecomment-6241327356) covers browser flows, replayed requests, and two-user database checks. [Content SQL tests](supabase/tests/website_content.test.sql) check cross-account access, reassignment, and deletion behavior.

### Website copy saved as one document

**Problem:** A content edit can change several sections and their order. Saving those pieces separately would leave room for a partly saved page.

**Solution:** Save the content as one JSON document in a single database operation, separate from business facts. Zod checks field names, lengths, and list sizes; database constraints also reject malformed documents. A [mapping function](apps/web/lib/website-content/preview.ts) prepares the data for the server-rendered preview without inventing missing business claims.

**Tradeoff:** The last successful save wins. There is no revision history or merging of concurrent edits. The only design is roofing, and nothing currently stops another industry from being shown in it. Public-site rendering reuses the same preview model when publishing is configured.

**Evidence:** [Content schema](apps/web/lib/website-content/schema.ts), [persistence behavior](docs/website-content/persistence.md), and [implementation and testing in PR #25](https://github.com/kaylahellbusch/weblix-platform/pull/25).

### CSV imports that can be retried safely

**Problem:** An import can finish saving just as the connection drops. A missing response doesn't tell the user whether the businesses were saved, and submitting a new import could create them twice.

**Solution:** A signed review ties the file to the user and a request key. Confirmation checks the file again, then a database function gets the owner from `auth.uid()` and saves the batch and its receipt in one transaction. Requests with the same user and key run one at a time; retrying returns the original count. Changing the data while reusing that key is rejected.

**Tradeoff:** Receipts must be kept, and the signing secret must stay stable. Retry the same import from the retained page if its result is unknown. A new review creates a new request; duplicate checks only compare rows within the file, not existing businesses.

**Evidence:** [Transaction and receipt migration](supabase/migrations/20261020120000_atomic_business_import.sql), [implementation PR #35](https://github.com/kaylahellbusch/weblix-platform/pull/35), and [separate testing in PR #39](https://github.com/kaylahellbusch/weblix-platform/pull/39), including simultaneous requests, rollback, a lost response after saving, and account/token tampering checks.

## AI-assisted development workflow

I set the product direction, approve scope, and establish engineering standards. I review what to accept and merge, while deployment follows defined authorization rules. Agents help inspect the code, prepare GitHub issues, implement changes, and collect test results.

**Development orchestration:** Weblix uses public repository instructions alongside a separate private planning and coordination workspace. The private workspace keeps broader project context and supports planning, task preparation, and status reporting. This repository contains the application code, implementation instructions, issues, PRs, and testing evidence, so the delivered work and engineering decisions can be evaluated here.

The [project instructions](.github/copilot-instructions.md) set architecture and quality standards. The [planning guide](docs/planner.md) covers preparing issues with acceptance criteria, checking dependencies and ownership, and starting implementation when requested. The [delivery workflow](AGENTS.md) calls for isolated worktrees, relevant checks, and draft PRs. Code changes require running-app verification and Copilot review of the current revision; documentation-only changes have lighter checks. Valid findings are fixed and reviewed again, with a limit on review rounds. Blocked verification or unresolved findings keep the PR in draft.

When Copilot couldn't complete a review on [PR #51](https://github.com/kaylahellbusch/weblix-platform/pull/51), I made an exception to that rule: I accepted an independent agent review of the final revision, plus a live keyboard check, before merging.

Separate reviews of whether a feature meets its intended outcome also draw on private coordination and task-specific instructions. The CSV import is a public example: [issue #23](https://github.com/kaylahellbusch/weblix-platform/issues/23) defined the task, [PR #35](https://github.com/kaylahellbusch/weblix-platform/pull/35) implemented it, and [Copilot reviewed the final revision](https://github.com/kaylahellbusch/weblix-platform/pull/35#pullrequestreview-5590799993). A separate pass [tested the full workflow locally in PR #39](https://github.com/kaylahellbusch/weblix-platform/pull/39). Copilot found no defects and still recommended human review of the security-sensitive code.

Planning and coordination sit outside the application runtime. These instructions guide the work; they aren't an automatically enforced GitHub gate or proof that every past change followed today's process. CI automates the checks described below. Review comments and passing checks help me decide what to accept, but they don't replace trying the feature.

## Testing and security

- **Automatic in [CI](.github/workflows/ci.yml):** lint, TypeScript checks, Vitest/Testing Library tests, and a production build on pull requests and pushes to `main`.
- **Run separately:** [local database checks and pgTAP suites](docs/local-database-tests.md) for validation and access rules, plus [HTTP import tests](scripts/tests/test_business_import.py) for transactions, simultaneous requests, and retries. These don't run in application CI.
- **Run manually:** Playwright specs in [`apps/web/e2e`](apps/web/e2e) for browser workflows and visual evidence. They don't run in CI.
- **Configuration:** signed-in workflows use the signed-in user's session. Public sites read through a cookie-free anonymous client with the same Supabase publishable key. CSV confirmation needs a stable server-only signing secret. Uploads stay in memory, limited to 1 MiB and 500 nonblank data rows. Keep secrets and customer data out of Git and test reports.

These checks cover specific behavior. A hosted installation still needs its migrations, settings, and signed-in workflows checked; passing tests or a successful deployment doesn't establish production readiness. See the [hosted setup and permission checks](docs/hosted-setup.md).

## Current status

- **Implemented:** existing-account sign-in/out, password reset and update; business management with [search and business view options](https://github.com/kaylahellbusch/weblix-platform/pull/46); saved website copy and an owner-only Granite roofing preview; publishing settings and a public-site route; CSV review, confirmation, and same-request retries; [account-free demo](https://github.com/kaylahellbusch/weblix-platform/issues/44); a [public homepage](https://github.com/kaylahellbusch/weblix-platform/pull/51) deployed to production when CI passes on `main`; local database tools and application CI.
- **Hosted status:** business subdomains are built but not enabled on the hosted site yet. Hosted signup/reset email delivery is unverified.
- **Not implemented:** AI copy generation and custom domains.

## Local development

Requires Git, **Node.js 22**, npm, **Python 3.9+**, running Docker, and the Supabase CLI (verified with **2.31.8**).

```bash
git clone https://github.com/kaylahellbusch/weblix-platform.git
cd weblix-platform
python3 scripts/local-db.py start
cd apps/web
npm ci
openssl rand -hex 32
```

Add the generated value as server-only `CSV_REVIEW_SECRET` in `apps/web/.env.local`, then run `npm run dev`. Open [localhost:3000/login](http://localhost:3000/login) and sign in with the test-account values in that file.

See the [development guide](docs/development.md) for account details, environment-file precautions, database management, and troubleshooting.

## Additional documentation

- [Local setup, application checks, and walkthrough](docs/development.md)
- [Database upgrades, resets, SQL tests, and troubleshooting](docs/local-database-tests.md)
- [Hosted migrations, environment settings, and two-user permission checks](docs/hosted-setup.md)
- [Vercel PR preview setup and use](docs/pr-previews.md) — previews require a ready-for-review PR targeting `main`.
- [CSV format](docs/csv/business-format.md) and [confirmation/retry instructions](docs/csv/confirmation.md)
- [Content model](apps/web/lib/website-content/README.md) and [editing/persistence behavior](docs/website-content/persistence.md)
