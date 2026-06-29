# Diablo Build Helper

A phone-first Diablo IV skill builder/recommender. Pick a class, select up to six skills, choose a build intent, and the app recommends uniques plus build focuses, strengths, and weaknesses.

## Postgres Data Model

The app now has an explicit Postgres database layer. Runtime data is loaded through `GET /api/data` from normalized tables in [db/schema.sql](db/schema.sql):

- `classes`, `skill_groups`, `skills`, `skill_tags`
- `unique_items`, `unique_item_tags`, `unique_item_supported_skills`, `unique_item_affixes`
- `intents`, `intent_tags`
- `tags`, `data_sources`

The current seed pipeline imports the curated dataset from [src/data.ts](src/data.ts) into Postgres with [scripts/setup-db.ts](scripts/setup-db.ts). That keeps the app usable while making wrong item entries directly auditable in SQL.

## Data Status

- Newest announced item/balance direction uses Blizzard's Diablo IV `3.1.0 Build #72578` patch notes, listed for June 30, 2026.
- Class skill maps are curated seed data and are marked in-app as legacy/community where they are not sourced from the newest patch notes.
- The recommender is tag-based. It is not a damage simulator yet.

## Commands

```powershell
npm install

# Requires Docker Desktop or another local Postgres instance.
docker compose up -d postgres
npm run db:setup

# Starts API on 8787 and Vite on 5173.
npm run dev

npm run build
```

Default database URL:

```text
postgres://diablo:diablo@127.0.0.1:5432/diablo_build_helper
```

Override with `DATABASE_URL` if using an existing Postgres server.
