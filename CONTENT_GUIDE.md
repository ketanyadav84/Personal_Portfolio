# Easy Content Management & Editing Guide
### Personal Portfolio & Executive Profile Web Application

All content across your portfolio is now organized into **dedicated, standalone JSON content files** in the `/src/content/` folder. You can easily edit names, job titles, summaries, dates, bullet points, skills, education, and articles **without touching any code or TypeScript files**.

---

## 📁 Content Directory Map (`/src/content/`)

| File Path | Description & What It Controls |
| :--- | :--- |
| **`/src/content/profile.json`** | Your name, headline title, contact information (email, phone, LinkedIn), executive bio summary, key metrics, languages, and personal details. |
| **`/src/content/careerJourney.json`** | The "Career Milestones & Journey" / "Professional Journey Overview" section on the About page: section title, subtitle, button text, and card summaries/badges. |
| **`/src/content/experiences.json`** | In-depth professional experience timeline (Tiger Analytics, AB-InBev, PepsiCo, Nielsen IQ, TCS, etc.), role titles, dates, locations, bullet points, skill badges, and impact metrics. |
| **`/src/content/capabilities.json`** | Core capability pillars (Revenue Growth Management, Pricing Elasticities, PPA, Scenario Simulators, Program Delivery, Commercial Planning). |
| **`/src/content/education.json`** | Academic degrees and executive qualifications (ISB AMPBA, CFA, Master of Financial Analysis, Bachelor's degree). |
| **`/src/content/portfolio.json`** | Featured case studies, business impact summaries, key metrics, and categorization tags. |
| **`/src/content/blogs.json`** | Complete thought-leadership articles, markdown content, formulas, tags, and reading times. |
| **`/src/content/aiProjects.json`** | The AI Hobby page: one entry per project, each shown as its own tab. |

---

## 1. Updating Your Profile & Bio (`/src/content/profile.json`)

Open `/src/content/profile.json` to change personal information or the executive summary:

```json
{
  "name": "Ketan Yadav",
  "title": "RGM | Commercial Analytics & Program Delivery Lead",
  "email": "ketanyadav@gmail.com",
  "phone": "+91-9924470299",
  "linkedIn": "https://www.linkedin.com/in/ketanyadav84/",
  "summary": "Your executive bio and summary paragraph goes here...",
  "metrics": [
    { "label": "Years Experience", "value": "10+" },
    { "label": "Profit Impact", "value": "$12M" },
    { "label": "Client NPS Score", "value": "90+" },
    { "label": "Productivity Gain", "value": "26%" }
  ]
}
```

---

## 2. Updating Experiences & Work History (`/src/content/experiences.json`)

Each job is an object inside the array. You can:
- **Add a new bullet point**: Add a new string to the `"keyHighlights"` array.
- **Add a skill badge**: Add a string to the `"skills"` array.
- **Update dates or role titles**: Change `"role"`, `"period"`, or `"summary"`.

### Example Entry:
```json
{
  "id": "tiger-analytics",
  "company": "Tiger Analytics",
  "role": "Program Lead",
  "period": "Sep’24 - Present",
  "location": "Bengaluru, India",
  "summary": "Leading analytics programs focused on personalized promotions...",
  "keyHighlights": [
    "Lead analytics programs focused on personalized promotions and commercial decision support...",
    "Own delivery planning, analytical quality, and stakeholder communication...",
    "Guide cross-functional teams (Data Science, Engineering, App Dev)..."
  ],
  "skills": [
    "Program Delivery",
    "Manage Cross Functional Team",
    "Personalized Promotions",
    "Analytics Governance",
    "Commercial Decision Support"
  ],
  "impactMetric": "Multi-Discipline Analytics Deployment"
}
```

---

## 3. Updating Capabilities (`/src/content/capabilities.json`)

To add or modify functional pillars and sub-skills:
```json
{
  "id": "pricing-elasticity",
  "title": "Pricing Strategy & Elasticities",
  "description": "Own-price and cross-price elasticity modeling, competitive benchmarking...",
  "iconName": "Calculator",
  "skills": [
    "Price Elasticity Matrix",
    "Competitive Strategy",
    "Sourcing Matrices",
    "Price Elasticity Modeling"
  ]
}
```

---

## 4. Updating Education & Certifications (`/src/content/education.json`)

```json
{
  "id": "isb",
  "degree": "Advanced Management Program in Business Analytics (AMPBA)",
  "institution": "Indian School of Business (ISB) - Hyderabad",
  "year": "May 2024",
  "details": "Specialized executive program in business analytics, machine learning, and commercial decision science."
}
```

---

## 5. Adding or Editing Blog Articles (`/src/content/blogs.json`)

Each article supports standard **Markdown formatting** (headings `#`, bold `**text**`, bullet points `-`, tables, and code blocks).

```json
{
  "id": "post-1",
  "slug": "mastering-price-pack-architecture-fmcg",
  "title": "Article Title Here",
  "summary": "Short 1-2 sentence description shown on the blog cards.",
  "category": "RGM & Pricing",
  "tags": ["Price Pack Architecture", "FMCG"],
  "date": "July 18, 2026",
  "readTime": "6 min read",
  "featured": true,
  "content": "# Full Article Title\n\nArticle body in markdown goes here..."
}
```

**SEO notes for articles**
- The `slug` becomes the article's web address: `https://www.ketan-yadav.com/blog/<slug>`. Use lowercase words and hyphens only, and **don't change a slug after publishing** (it breaks links and resets Google ranking).
- The `summary` is used as the Google search snippet and the LinkedIn preview text. Keep it under ~155 characters.
- The `date` must stay in the `Month DD, YYYY` format (it feeds the published date Google sees).
- New articles are automatically added to `sitemap.xml` and pre-rendered on the next deploy. Page titles and descriptions for the main tabs live in `src/seo.ts`.

---

## 6. Adding an AI Hobby Project (`/src/content/aiProjects.json`)

Add an entry to the array and a new tab appears on the AI Hobby page, with its own web address (`/ai-hobby/<slug>`):

```json
{
  "slug": "my-new-app",
  "tabLabel": "My New App",
  "title": "My New App",
  "summary": "One or two sentences on what the app does. Also used as the Google search snippet.",
  "highlights": ["What a visitor can do with it"],
  "builtWith": ["Gradio", "Hugging Face Spaces"],
  "appUrl": "https://owner-space-name.hf.space/"
}
```

- `appUrl` is the direct app address ending in `.hf.space`, not the `huggingface.co/spaces/...` page.
- `highlights` can be an empty list `[]`.
- `"notice": "..."` is optional. It shows a highlighted usage notice above the app, for example "For educational, non-commercial use only."
- Don't change a `slug` after publishing, because it breaks shared links.

---

## 💡 Quick Tips for JSON Editing
1. **Quotes**: Always wrap keys and text values in double quotes (`"key": "value"`).
2. **Commas**: Ensure commas separate items in arrays `["a", "b", "c"]` and object properties, but do not leave a trailing comma after the last item.
3. **Instant Live Preview**: Whenever you save any JSON file in `/src/content/`, the app automatically reloads and renders the new content instantly.

## Downloadable PDFs (resume and RGM profile deck)

- The resume and the RGM profile deck are static files in `public/`:
  - `public/ketan-yadav-resume.pdf` (Download Resume buttons in header, hero, mobile menu, footer)
  - `public/ketan-yadav-rgm-profile.pdf` (View RGM Profile button on Home, link on Contact)
- To update either one, export the new version to PDF and replace the file with the same name. No code changes needed.
- The paths are set in `src/content/profile.json` (`resumePdf`, `profileDeckPdf`).
- Clicking these buttons opens an on-site viewer (`src/components/DocViewer.tsx`) that shows page images from `public/docs/resume/` and `public/docs/rgm-profile/` (`page-1.webp`, `page-2.webp`, ...). The file downloads only when the visitor clicks the floating **Download PDF** button.
- When you replace a PDF, also regenerate its page images (one WebP per page, about 1600px wide) and update the page count in `DocViewer.tsx` if it changed.
- The About page photo is `public/ketan-yadav-headshot.jpg` (plus a `.webp` copy with the same name), set by `photo` in `src/content/profile.json`. The "What I bring" points under it (from slide 2 of the RGM Profile deck) are `whatIBring` in that file.
