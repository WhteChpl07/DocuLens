# DocuLens — Autonomous Document Intelligence & Relational Knowledge Graph

A completely standalone, zero-dependency document intelligence and entity network analysis application designed to run **100% locally** in your web browser.

### Institutional Privacy & Architecture Guarantees
- **No External APIs**: Does not call OpenAI, Google, Anthropic, or any third-party cloud endpoint.
- **No Database**: Runs strictly in-memory in the browser session.
- **No Login / Authentication**: Immediate, open access with zero registration.
- **No Telemetry or Data Collection**: Your files never leave your machine.
- **Zero Emojis & Standardized Design**: Clean, authoritative institutional design system modeled after Wikipedia, the National Archives, and federal design standards (USWDS).
- **Dual Display Modes**: High-contrast, accessible Light Mode (default) and Dark Mode.

---

## Analytical Feature Suite

1. **Executive Briefing, Summary Depth & Linguistic Telemetry**:
   - Algorithmic extraction of decisive propositions using TF-IDF salience, positional weighting, and discourse marker boosts with adjustable **Summary Depth** (`3`, `5`, `8`, or `10` findings).
   - **Linguistic & Section Density Dashboard**: Computes Flesch-Kincaid Grade Level, Flesch Reading Ease, lexical diversity, quantitative counts, and a 5-quintile section evidence density chart.
   - Clickable `[Locate]` source verification jumps and one-click **Copy Briefing**.

2. **Chronological Milestones**:
   - Detects and normalizes Gregorian calendar dates, historical spans, and ancient BCE notations with clickable `[Locate]` jumps into the source stream.

3. **Key Figures & Entities (NER) with Alias Merging**:
   - Identifies persons, public officials, authors, directors, and actors across institutional domains.
   - Supports interactive **Entity Alias Merging** (e.g., unifying shortened names) and **False-Positive Exclusion** directly in the UI.

4. **Thematic Disciplines & Contextual Linkages**:
   - Maps conceptual clusters to established historical precedents, academic theories, and international policy frameworks.

5. **Relational Knowledge Tree & Lineage Architecture (Family-Tree Layout)**:
   - **Structured Genealogical Hierarchy**: Organizes document entities beneath the source root into 4 collapsible category columns with vertical leaf cards and orthogonal connectors.
   - **Interactive Filtering, Search & Annotations**: Focus on searched nodes, filter by minimum citation threshold, collapse/expand category branches, and attach researcher notes to any card.
   - **Entity Path-Tracer (Multi-Hop BFS)**: Uncovers the shortest narrative bridge between any two entities with step-by-step citations.
   - **PNG & SVG Tree Export**: Download the full visible knowledge tree as high-resolution PNG or scalable SVG vector graphics.

6. **Multi-Document Corpus Comparison**:
   - Compares any two documents in the local session corpus (uploaded files or preloaded dossiers) for vocabulary similarity, shared/unique entities, shared dates, and quantitative claims.

7. **Privacy & PII Audit / Local Redactor**:
   - Locally scans documents for emails, phone numbers, SSNs, IPv4 addresses, card/account numbers, and custom confidential terms, generating a downloadable redacted `.txt` copy.

8. **Multi-Format Local Ingestion & Targeted Query Engine**:
   - Supports **PDF, DOCX, TXT, MD, CSV, and HTML** parsing 100% locally in-browser (zero server upload).
   - Rule-based Targeted Query parser with `<mark>` evidence highlighting and `[Locate]` source jumps.

9. **Searchable Source Text Archive**:
   - Live in-archive search with `Prev` / `Next` cycling, match counter, page boundary markers, and direct citation jump highlighting.

10. **Comprehensive Export Capabilities**:
    - Instant export to **Markdown (`.md`)**, **JSON (`.json`)**, **CSV (`.csv`)**, **BibTeX (`.bib`)**, and **Print-to-PDF** (`@media print` dossier layout).

---

## How to Run

### Option 1: Standalone Single-File App ([DocuLens_App.html](file:///Users/creedanracsek/Library/Mobile%20Documents/com~apple~CloudDocs/Google%20Antigravity%20Agent%20Projects/Lab5/DocuLens_App.html))
- **`DocuLens_App.html`** is an **all-in-one single file** containing the entire application (HTML, CSS, NLP engine, Knowledge Graph physics simulation, sample data, and PDF decoders) in a single portable file.
- Double-click to open in Safari, Chrome, Edge, or Firefox on Mac, Windows, or Linux.

### Option 2: Native macOS App ([DocuLens.app](file:///Users/creedanracsek/Library/Mobile%20Documents/com~apple~CloudDocs/Google%20Antigravity%20Agent%20Projects/Lab5/DocuLens.app))
- Double-click **`DocuLens.app`** in macOS Finder to launch the application directly.
- Or open via Terminal:
  ```bash
  open DocuLens_App.html
  ```

---

## File Manifest
- [`DocuLens_App.html`](file:///Users/creedanracsek/Library/Mobile%20Documents/com~apple~CloudDocs/Google%20Antigravity%20Agent%20Projects/Lab5/DocuLens_App.html): Standalone all-in-one application.
- [`DocuLens_App.zip`](file:///Users/creedanracsek/Library/Mobile%20Documents/com~apple~CloudDocs/Google%20Antigravity%20Agent%20Projects/Lab5/DocuLens_App.zip): Complete distributable archive (~1.6 MB).
- [`DocuLens.app`](file:///Users/creedanracsek/Library/Mobile%20Documents/com~apple~CloudDocs/Google%20Antigravity%20Agent%20Projects/Lab5/DocuLens.app): Native macOS application bundle.
- [`index.html`](file:///Users/creedanracsek/Library/Mobile%20Documents/com~apple~CloudDocs/Google%20Antigravity%20Agent%20Projects/Lab5/index.html): Modular web entry point.
- [`css/styles.css`](file:///Users/creedanracsek/Library/Mobile%20Documents/com~apple~CloudDocs/Google%20Antigravity%20Agent%20Projects/Lab5/css/styles.css): Institutional design system stylesheet.
- [`js/graph.js`](file:///Users/creedanracsek/Library/Mobile%20Documents/com~apple~CloudDocs/Google%20Antigravity%20Agent%20Projects/Lab5/js/graph.js): Hierarchical family-tree knowledge engine and BFS path-tracer.
- [`js/nlp.js`](file:///Users/creedanracsek/Library/Mobile%20Documents/com~apple~CloudDocs/Google%20Antigravity%20Agent%20Projects/Lab5/js/nlp.js): Client-side NLP algorithms.
- [`js/app.js`](file:///Users/creedanracsek/Library/Mobile%20Documents/com~apple~CloudDocs/Google%20Antigravity%20Agent%20Projects/Lab5/js/app.js): Application controller and DOM coordinator.
