# NIS2/KSC dla MŚP - projekt Netlify

Gotowy mikroprojekt webowy: landing page, quiz, FAQ SEO, gated PDF, Netlify Functions, Netlify Blobs i eksport leadów.

## Struktura

```txt
package.json
netlify.toml
.nvmrc
.npmrc
public/
netlify/functions/
scripts/
pdf-source/
```

## Wdrożenie przez GitHub → Netlify

1. Rozpakuj ZIP.
2. Wrzuć zawartość ZIP-a do root repozytorium GitHub. Nie wrzucaj samego ZIP-a.
3. W Netlify połącz site z repozytorium.
4. Ustaw build:

```txt
Build command: npm run build
Publish directory: dist
Base directory: puste
```

5. Dodaj zmienne środowiskowe w Netlify:

```txt
DOWNLOAD_SECRET = długi-losowy-sekret
ADMIN_TOKEN = długi-losowy-token-admina
NODE_VERSION = 20
```

6. Uruchom deploy:

```txt
Deploys → Trigger deploy → Deploy project without cache
```

W logu musi pojawić się:

```txt
BUILD VALIDATION PASSED - nis2-msp-template-v1
```

## Testy po deployu

- `/` - strona główna
- `/diagnostics/` - diagnostyka
- `/.netlify/functions/submit-lead` - powinno zwrócić `Method not allowed. Use POST.`
- `/.netlify/functions/download-pdf` - powinno zwrócić `Download token required. nis2-msp-template-v1`
- `/thank-you/` bez tokenu - powinno wymagać formularza

## Pobranie PDF

PDF nie jest publicznym assetem. Jest osadzony w funkcji `download-pdf.mjs` jako base64 i wydawany dopiero po zapisie leada oraz wygenerowaniu tokenu.

## Eksport leadów

Po ustawieniu `ADMIN_TOKEN`:

```txt
/.netlify/functions/export-leads?token=ADMIN_TOKEN
```

Leady są zapisywane w Netlify Blobs store:

```txt
nis2-leads
```

## Uwaga prawna

Treści mają charakter edukacyjny i nie stanowią porady prawnej, podatkowej, audytowej ani finansowej. Przed publikacją uzupełnij politykę prywatności i dane administratora.
