# ATC NOTAM — Global Aeronautical NOTAM PWA

Installable bilingual Progressive Web App for global aeronautical NOTAM briefing.

## PWA files
The root contains the deployable PWA entry point and runtime modules. GitHub Actions publishes the app to GitHub Pages on every push to `main`.

## Enable GitHub Pages
In repository **Settings → Pages**, select **GitHub Actions** as the deployment source. The workflow at `.github/workflows/pages.yml` builds and publishes the PWA.

## Features
- English / Persian interface with RTL support
- Airport, FIR, country and route briefing views
- Original NOTAM text with structured interpretation, validity and category filters
- Favorites, map and offline application shell
- Custom ATC NOTAM airplane / runway / warning icon

## Live NOTAM provider setup
The PWA requires the Supabase schema and Edge Functions from the source project. Deploy the functions and configure provider credentials as Supabase Edge Function secrets. Never place upstream provider tokens, client secrets or Supabase service-role keys in browser code or this public repository.

The browser may contain only the Supabase project URL and public anon key. Live data availability depends on valid provider credentials, authorization and provider coverage. Without a configured provider, the app must not present demo records as live operational NOTAMs.

## Local development
Serve the repository root over HTTP(S). Service workers and ES modules do not work reliably from a `file://` URL.
