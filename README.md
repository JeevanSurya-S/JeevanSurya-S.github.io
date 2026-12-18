# Jeevan Surya — Final Deployment-Ready GitHub Pages Portfolio

Dark-enterprise portfolio for **Jeevan Surya** (*Senior Associate – Journal Administration*, STM Publishing Operations), live URL: **`https://jeevansurya-s.github.io/`**.

Includes the placed resume PDF (`assets/docs/Jeevan_Surya_Resume.pdf`), verified Google Search Console meta tag, full SEO/AEO/GEO structured data (`@graph`), `sitemap.xml`, `robots.txt`, `llms.txt`, and `llms-full.txt`.

## Folder Structure

```text
├── .nojekyll                     # GitHub Pages serves static files directly
├── index.html                    # Main portfolio with full SEO/AEO/GEO, JSON-LD @graph & FAQ
├── 404.html                      # Brand-matched dark 404 page
├── robots.txt                    # Search + AI crawler directives
├── sitemap.xml                   # Clean XML sitemap for Google Search Console
├── llms.txt                      # Concise AI/LLM discovery summary (llmstxt.org)
├── llms-full.txt                 # Complete factual dossier for AI retrieval & citation
├── site.webmanifest              # Dark-theme mobile manifest
├── humans.txt                    # Attribution & site metadata
├── README.md                     # Deployment & Google Search Console guide
└── assets/
    ├── css/
    │   └── style.css             # Responsive dark-enterprise styles, rectangular mobile menu, subtle italic contact values & flowing animations
    ├── js/
    │   └── main.js               # Enhanced shiny particles, drawer auto-close on scroll & resilient reveals
    └── docs/
        └── Jeevan_Surya_Resume.pdf  # Final attached resume PDF (wired to all Resume links)
```

## Important: Keep Your Existing Root Images

Do **NOT** delete these two image files if they already exist in your GitHub repository root (referenced in Open Graph / Twitter previews and JSON-LD `Person` schema):
- `jeevan-surya.png`
- `jeevan-surya-linkedin-thumbnail-hd.png`

## Google Search Console (Pre-Configured)

Your verification meta tag is already baked into `index.html`:

```html
<meta name="google-site-verification" content="sR3gOQSC3pnezs7-Avdg9xdSRqfrzDc4e3kahzLZ2Oc" />
```

## Deploy to GitHub Pages

1. Unzip this package locally.
2. Upload/replace all files in `https://github.com/JeevanSurya-S/JeevanSurya-S.github.io` (**keep** `jeevan-surya.png` and `jeevan-surya-linkedin-thumbnail-hd.png` if present) and commit to `main`.
3. Wait 1–2 minutes for GitHub Pages to publish, then in [Google Search Console](https://search.google.com/search-console):
   - Click **Verify** on `https://jeevansurya-s.github.io/`
   - Submit `sitemap.xml` under **Sitemaps**
   - Run **URL Inspection → Request Indexing** on `https://jeevansurya-s.github.io/`
