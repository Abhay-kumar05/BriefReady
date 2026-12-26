# BriefReady · Team Neutron · Round 3

## Reproduce the three improvements

1. Choose Website redesign and review the request. Open Changes → Client update, enter “Make it five pages.” and compare the two messages. Reject leaves the current brief intact. Approve changes updates the page count and task. Open Changes → Versions and undo the change to return to three pages. The source keeps the original wording of approved messages.
2. Review “Review 18 Jan. Launch 15 Jan.” The timeline flags a review after launch. Select 20 Jan for launch to clear it. Try “Launch Jan 15 or 20 Jan.” to select a date or ask the client. “Launch Jan 15. Launch 15 Jan.” represents one date, with both quotes retained.
3. Review “Build a three-page website with an online store, checkout, contact form, login and bookings.” In Questions, review all open questions in one draft. Copy reply and Share on WhatsApp both use the full editable message. Preview ₹45,000 under the budget question and apply it. Check Confirmed requirements, then return to Questions. The answered item no longer appears in generated drafts. Use Edit or Undo under Answered to correct it.

## Interface update

The header types BriefReady in 0.85 seconds. It uses solid Inter letters with a blue hover, vertical drag and tap bounce. The separate source notes panel is removed. Changes (Badlav) beside Save provides access to scope comparison and version history. The language control switches untouched examples between the paired English and Hinglish requests, including their evidence. Typing or pasting text disengages automatic example switching.

## English and Hinglish wording

The app keeps the original quote and source position separate from generated labels. It preserves manually written text when switching language. The following pairs show English and Hinglish output.

| Example | English | Hinglish |
| --- | --- | --- |
| I'll supply the photos | Client provides photos | Photos client bhejega |
| ASAP | Deadline is unclear — confirm target date | Exact deadline clear nahi hai |
| classy | Visual style needs references | Design style ke liye reference chahiye |
| 25000 INR or 25k | Stated budget — ₹25,000 | Bataya hua budget — ₹25,000 |
| Unknown page list | Page names & order | Kaunse pages honge |
| Unknown form route | Form recipient email | Form kis email par jayega |
| Combined site and page count | Build 5-page business website | 5-page business website banana |
| razorpay | Integrate Razorpay payments | Razorpay payment integrate karna |
| whatsapp chat | Set up WhatsApp chat button | WhatsApp chat button lagana |
| contact form | Build contact form | Contact form banana |
| content aap likh dena | Write content | Content likhna |

Rules normalize common number words and brand names, group rupees in Indian notation, keep dollar signs and separate supplied material from assigned work. Mobile layout needs explicit evidence. “Photos hum bhej denge” stays with the client. A task to write content belongs to the freelancer.

## Risk and replies

- Clarity is confirmed items divided by confirmed, unclear and missing items combined, rounded to a percentage. Empty input contributes zero. Exclusions are outside this calculation. High severity warnings, date conflicts or a score below 35% put a brief in high risk. Ready to quote requires no unresolved issues, questions or active warnings. This is a review aid, not a price or a probability.
- Warnings cover rushed schedules, deferred or low budgets, unlimited revisions, open scope, exact copies and subjective outcomes. Each has a quote, severity, explanation and suggested boundary. Dismiss or restore a warning. The optional scope notes use active warnings only.
- Friendly starts with thanks and a short recap. Professional uses a structured recap. Firm sets written conditions for scope, dates, revisions and budget. Both languages support editing and resetting the draft. Review the preview before opening WhatsApp. Only the chosen text is passed to WhatsApp and sending stays under your control.

## Changed files relative to Round 2

| File | Change |
| --- | --- |
| index.html | Added the summary and workflow controls, a counted History button, one Edit action, Cancel and the local modules. |
| app.js | Integrated evidence links, edit preview, selected rename input, keyboard actions, storage, answer export, clipboard, print and service worker registration. |
| engine.js | Added ownership and assignment rules, compound site descriptions, service recognition, task metadata and stable question identifiers. |
| brief.js | Added bilingual phrasing, money formatting, date grouping, risk scoring, warnings, answer resolution, undo, change comparison and reconciliation. |
| workflow.js | Added comparison, version restore, timeline choices, warning actions, typed answers, prioritised drafts, safe share links and toast placement. |
| workspace.css | Refined sticky request panel, wordmark, buttons, helper hints, safe spacing, status colours, dialogs, mobile layout and motion. |
| effects/index.jsx | Attach TechText interactions to the lettering already in the header. Retained the React spotlight effect on example cards. |
| effects/TechText.jsx | Use one text layer, preserve the typing effect and constrain motion to prevent overlap. |
| effects.js | Rebuilt the local React effects bundle from source. |
| offline.js | Caches only the same-origin static app files for offline reloads. |
| round3.test.cjs | Adds 12 tests for bilingual outputs, exact evidence, workflow changes, warnings, date logic and quote duplication. |
| browser-check.cjs | Replays the samples and both mixed-language cases in Chromium at desktop and mobile sizes. |
| lint.cjs | Includes the ESLint checks for browser scripts, worker and test files. |
| README.md | Updates run instructions, architecture, sharing privacy and demo flows. |
| ROUND3.md | Documents behaviour, tests and limitations. |

## Run and verify

Open index.html to try the app. For service workers and full clipboard support serve the folder with `python -m http.server 3106` and visit http://127.0.0.1:3106/ or deploy the web files to HTTPS. No package installation is needed to use the app.

- Run `node --test test.cjs round3.test.cjs` with Node 20 or later. All 42 tests passed.
- To rebuild the visual effects, run `npm ci` then `npm run build` inside effects. The compiled files are included.
- Optional developer checks from the project root use `npm install --no-save --package-lock=false eslint@9 globals@17 playwright` and `npx playwright install chromium`. Run `node lint.cjs` and `node browser-check.cjs` with the local server running. CHROMIUM_PATH can select an existing Chromium executable.
- Previous release verified at 1280×800 and 390×844 in Chromium, including all four examples, the two custom Hinglish requests, source links, warning dismissal, language changes, all six tone/language combinations, clipboard, encoded WhatsApp links, edits, saved history, restore and text export. The earlier release covered PDF generation, sticky layout, notifications and offline reload. The latest update was checked with DOM tests for all four examples in both directions, the unified ten-question reply, manually edited text, Changes and undo. No message was sent.

## Limits

- Rules cover short website requests in English and Roman-script Hinglish. Rare spellings, indirect replies, negation and several projects in one message may need corrections. Review generated items against their quotes. Editing one finding by hand leaves independently edited tasks and questions available for separate review.
- Use explicit dates and years for cross-year schedules. Numeric dates are day-first or year-first ISO. Relative phrases such as “ASAP” need human clarification. An exact date cannot be inferred reliably.
- The combined request limit is 4,000 UTF-16 units. Versions retains up to 15 prior states. Save to keep changes after reload. History lives in the current browser profile and site, subject to browser storage limits. It can be lost if site data is cleared. Avoid saving sensitive details on shared devices.
- Offline reload needs an initial successful load and a supported service worker on HTTPS or localhost. WhatsApp needs internet. Long WhatsApp URLs, clipboard access and print layout depend on the browser and device. Mobile checks used a Chromium viewport, not a physical phone.
- BriefReady.pdf records the previous round. The Netlify archive contains the runnable website only. The source archive includes the historical report, tests, templates and React effect sources. Extract either ZIP before use and keep index.html at the top level.

## Client request updates

Edit keeps the input card compact even with a long brief. The request scrolls inside its text area. Use WhatsApp screenshot to extract English or Roman-script Hinglish from a cropped chat on your device. Review the extracted text, dates, amounts and key details before creating a brief. If the editor already has text, the import appends to it. Cancel leaves the request untouched. The screenshot itself stays out of History. See README.md for OCR package credits and limits.
