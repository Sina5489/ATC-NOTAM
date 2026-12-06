# ATC NOTAM — Global Aeronautical NOTAM Information System

ATC NOTAM is an operational aviation briefing Android app and Progressive Web App (PWA) belonging to the **ATC Aviation Weather** product family.

## Features
- **Visual Identity**: Light sky-blue background (`#E9F5FC`), turquoise-green primary identity (`#008374`), compact high-contrast cards, and operational severity color coding.
- **Global & Iran Search**: Search airports by 4-letter ICAO, IATA, name, city, country, or region, plus FIRs (`OIIX`, `OMAE`, `ORBB`, `LTAA`, `EDGG`, etc.).
- **NOTAM Preservation & Interpretation**: Always displays unaltered original ICAO NOTAM messages (LTR-isolated even in Persian RTL mode) alongside structured Q-code / SNOWTAM / ASHTAM operational interpretations.
- **18 NOTAM Categories & Validity Filters**: Simultaneous category filtering + Active / Future / Cancelled / Expired states.
- **Route Briefing**: Organized into Departure, En-route FIRs, Destination, and Alternate with explicit incomplete-coverage warnings.
- **Bilingual EN / FA (RTL)**: Full English (LTR) and Persian (RTL with `Vazirmatn`) support.
- **PWA + Offline Shell**: Installable on Android, iOS, Windows, and Linux with update detection and timestamped offline briefing cache.

## Configuring iBonav Credentials (Supabase Edge Functions)
1. Deploy the PostgreSQL schema in `supabase/schema.sql` to your Supabase project.
2. Obtain authorized credentials from the iBonav Developer Portal (`https://dev.ibonav.aero/pib-api/notam-api`).
3. Set secrets securely on Supabase (never in frontend code):
   ```bash
   supabase secrets set IBONAV_API_BASE_URL="https://..." IBONAV_API_TOKEN="your_token"
   ```
4. Deploy the 6 Edge Functions under `supabase/functions/`:
   ```bash
   supabase functions deploy get-airport-notams
   supabase functions deploy get-fir-notams
   supabase functions deploy get-country-notams
   supabase functions deploy get-route-notams
   supabase functions deploy get-notam-details
   supabase functions deploy get-notam-provider-status
   ```

## Receiving Iran NOTAMs via International AFTN Exchange & Official Iran AIS
Tehran International NOF (`OIIIYNYX`) exchanges **International Series A** NOTAMs for `OIIX` (Tehran FIR) and Iranian international airports (`OIIE`, `OIII`, `OISS`, `OIMM`, `OIKB`, `OIFM`, `OITT`) over AFTN with international aviation banks:
1. **Europe — EUROCONTROL EAD (via Autorouter API)**: Configure `AUTOROUTER_API_TOKEN` in Supabase secrets (or directly in app Settings) to pull live Iran Series A NOTAMs synced from EUROCONTROL EAD.
2. **USA — FAA FNS NOTAM API**: Configure `FAA_CLIENT_ID` and `FAA_CLIENT_SECRET` in Supabase secrets (`external-api.faa.gov/notamapi/v1`) to receive international Series A NOTAMs.
3. **Turkey / Regional — iBonav API**: Configure `IBONAV_API_BASE_URL` and `IBONAV_API_TOKEN`.

> **Note:** Domestic-only Iran NOTAMs (Series B) require a direct connection to official Iran AIS (`ais.airport.ir` / `OIIIYNYX`). When no gateway is configured, the app explicitly displays `"Iran NOTAM source is not currently connected."` without fabricating data.

To connect an authorized Iranian AIS feed directly:
```bash
supabase secrets set IRAN_AIS_API_URL="https://..." IRAN_AIS_API_KEY="your_key"
```

## Deploying PWA to GitHub Pages
1. Copy the contents of `pwa/` to your `gh-pages` branch or `docs/` folder.
2. Enable GitHub Pages in repository settings.
3. Open **Settings** inside the PWA to enter your Supabase Project URL and public Anon Key.
