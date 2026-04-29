# Company Logo Finder

Company Logo Finder is a React + Vite application for collecting company logos from public logo and company-discovery endpoints, previewing the results, optionally creating a simple transparent-background version, and downloading the assets individually or as a ZIP archive.

## What the app does

The app walks through a three-step workflow:

1. Enter company names manually, paste them in bulk, or upload a `.txt`/`.csv` file.
2. Search public sources for matching company domains and logo assets.
3. Review the results, download logos, generate a simple transparent version, or export everything as a ZIP.

The UI is optimized for quick batch processing of multiple company names in one session.

## Main features

- Bulk input from pasted text, comma-separated values, line-separated values, or uploaded text files
- Deduplication of exact company names during input
- Step-based workflow for input, processing, and results
- Logo lookup using public endpoints such as Brandfetch, Clearbit autocomplete, Google favicons, and `wsrv.nl` for image proxying
- Per-logo download for original assets
- Client-side "remove background" preview using canvas pixel processing
- ZIP export containing all found logo files and any accepted transparent variants
- Responsive card-based results view with progress indicators and status states

## How it works

### 1. Input step

Users add companies in [`src/components/Step1Input.tsx`](/C:/AI%20Tools%20Setup/company-logo-finder/src/components/Step1Input.tsx). The component:

- Accepts text input or file upload
- Splits values by newlines and commas
- Trims entries and drops blanks
- Prevents duplicate company names from being added twice
- Stores each company with a generated ID and an initial `pending` status

### 2. Processing step

Logo discovery happens in [`src/components/Step2Processing.tsx`](/C:/AI%20Tools%20Setup/company-logo-finder/src/components/Step2Processing.tsx). For each company, the app:

- Cleans the search query from the original text
- Calls Brandfetch search to find the best brand match
- Attempts to construct a higher-resolution Brandfetch CDN logo URL
- Verifies whether the image loads
- Falls back to `wsrv.nl` when direct asset loading fails
- Uses Clearbit autocomplete to recover a company domain when needed
- Uses Google favicons as a last fallback when a brand logo is not available
- Marks each company as `found`, `not_found`, or `error`

Important note:
This logic runs entirely in the browser. There is currently no backend API or server-side proxy in use.

### 3. Results step

Results are rendered in [`src/components/Step3Results.tsx`](/C:/AI%20Tools%20Setup/company-logo-finder/src/components/Step3Results.tsx) and [`src/components/LogoCard.tsx`](/C:/AI%20Tools%20Setup/company-logo-finder/src/components/LogoCard.tsx). The user can:

- Review found and missing logos
- Download original logos one by one
- Generate a transparent version of a logo
- Keep that transparent result in app state
- Export all found assets into a ZIP file
- Restart the search flow

The background-removal feature is a lightweight client-side approximation, not a true AI segmentation pipeline. It works best for logos on very light or white backgrounds.

## Tech stack

- React 19
- TypeScript
- Vite
- Tailwind CSS v4
- Motion for UI transitions
- Lucide React for icons
- JSZip + FileSaver for ZIP export

## Project structure

```text
company-logo-finder/
|-- src/
|   |-- components/
|   |   |-- LogoCard.tsx
|   |   |-- Step1Input.tsx
|   |   |-- Step2Processing.tsx
|   |   `-- Step3Results.tsx
|   |-- lib/
|   |   `-- utils.ts
|   |-- App.tsx
|   |-- index.css
|   |-- main.tsx
|   `-- types.ts
|-- .env.example
|-- .gitignore
|-- index.html
|-- metadata.json
|-- package.json
|-- tsconfig.json
`-- vite.config.ts
```

## State model

The central app state is a list of `CompanyResult` objects defined in [`src/types.ts`](/C:/AI%20Tools%20Setup/company-logo-finder/src/types.ts). Each company tracks:

- Original input name
- Resolved display name
- Domain
- Search status
- Original logo URL
- Proxied logo URL
- Optional transparent logo URL
- Display metadata such as timestamp, resolution, size, and source

The app-level step flow is:

- `INPUT`
- `PROCESSING`
- `RESULTS`

## Setup

### Prerequisites

- Node.js 18+ recommended
- npm

### Install

```bash
npm install
```

### Environment variables

The repository includes an example env file:

```env
GEMINI_API_KEY="your_gemini_api_key_here"
```

At the moment, the frontend code does not actively use the Gemini SDK or this key in the current flow. It is present as leftover configuration/documentation, so you can leave it unset unless you plan to add Gemini-powered features.

If you want a local env file, create `.env.local` and add any future variables there. Real env files are ignored by Git via `.gitignore`.

### Run locally

```bash
npm run dev
```

The app starts on:

```text
http://localhost:3000
```

### Build for production

```bash
npm run build
```

### Preview the production build

```bash
npm run preview
```

### Type-check the project

```bash
npm run lint
```

## Usage guide

### Add companies

- Paste company names separated by commas or new lines
- Or upload a `.txt` or `.csv` file
- Click `Add Companies`

### Find logos

- Review the queued company list
- Click `Find Logos`
- Wait while the app checks public logo sources

### Review results

- Found logos appear as cards with metadata
- Missing logos remain in the results grid with retry UI
- Retry currently simulates another attempt rather than running a distinct server-side re-fetch workflow

### Download assets

- Use `Download As-Is` to save the original logo
- Use `Remove Background` to preview a transparent version
- Accept the transparent version and then download it
- Use `Download All (ZIP)` to export all found results at once

## Implementation notes

- The app is currently frontend-only.
- Search results depend on third-party services being reachable and returning usable logo assets.
- CORS, ad blockers, rate limits, and remote asset changes can affect success rate.
- Some metadata shown in the UI, such as timestamps, sizes, and "verified" messaging, is presentation-oriented rather than strictly authoritative.
- The `Organize` and `Report` buttons in the results screen are currently visual placeholders without implemented actions.
- Some installed dependencies in `package.json`, including `@google/genai`, `express`, and `dotenv`, are not part of the current interactive flow.

## Known limitations

- Logo matching uses the first or best available public match, which may not always be the official preferred brand asset
- Background removal is heuristic-based and works best for simple light backgrounds
- No persistence layer is included; refreshing the page resets the session
- No backend secret handling is implemented because the current app flow runs client-side
- ZIP export only includes logos that were successfully found during the current session

## Security notes

- Do not place real secrets in `.env.example`
- Keep real keys in `.env.local` or another ignored env file
- Avoid exposing private API keys directly to browser code
- If future versions use Gemini or another paid API, route those requests through a backend service

## Possible next improvements

- Add a backend proxy for more reliable logo fetching
- Implement real retry logic in the results screen
- Add report generation for found vs. missing brands
- Add grouping and folder organization for ZIP export
- Improve background removal with a dedicated segmentation API or model
- Add persistence with local storage or a backend

## License

No license file is currently included in this repository. Add one if you plan to distribute or open-source the project publicly.
