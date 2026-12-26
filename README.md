# BriefReady · Team Neutron

CodeWarriors India 2026, Round 3

[Round 3 walkthrough and changes](./ROUND3.md) · [Round 2 report (historical)](./BriefReady.pdf)

## Run locally

Open index.html in a current browser. No build, keys, package installation or account required. For clipboard support, serve this directory on localhost with `python3 -m http.server 3000` and open http://localhost:3000. If clipboard permissions are unavailable the app offers manual copying.

## Reproduce the main flow

1. Choose Try an example and Website redesign, or paste a short English or Roman-script Hinglish request. Remove private details.
2. Select Review request. Expect two checklist items for the example. The client supplies the photos. Modern and ASAP need clarification.
3. Click an underlined finding or a quoted phrase to highlight it in the source. Use the pencil to edit the text or move a finding between categories. Changes to a finding leave tasks and questions independent, so check those separately.
4. Add or remove a question. Check a deliverable. Copy brief includes the original message and checklist. Copy reply includes all open questions in one editable message. New brief clears the working state.
5. Choose Save to store a named copy on this browser. Open or delete it via History. Export downloads a text file or opens the system print dialog for PDF saving.

6. Open Changes and select Client update for a follow-up, compare the two versions, and approve or reject. Changes → Versions lets you restore an earlier brief.
7. Use Answer in Questions to preview a reply and Apply to resolve it. Switch between Friendly, Professional and Firm. You can edit a draft, copy it or open it in WhatsApp for review.
8. Save again after changes. The latest 15 snapshots of a saved brief can be restored from Versions. History belongs to this browser profile on this site.

## Implementation

Netlify serves the HTML, CSS and JavaScript. React handles TechText and the SpotlightCard buttons. engine.js is a deterministic rule engine for English and common Hinglish phrasing. It validates the message, uses case-insensitive patterns for dates, constraints, website features, ownership and ambiguous language, and inspects nearby wording for negation or uncertainty. Original offsets and exact quotes support highlighting. Missing decisions have no invented quote. A set of tags and keyed question templates produces a checklist and follow-up. brief.js builds bilingual findings, the timeline, scope warnings, tasks and answer updates. workflow.js renders the review controls, answers, versions and reply composer. offline.js caches only the app shell after a successful online load on HTTPS or localhost. app.js handles DOM updates, accessible native dialogs, clipboard and reset. Quoted and edited user text is inserted as plain text. icons.js contains only bundled Lucide SVGs.

## Workspace panels

The message editor has a cobalt header and the project brief uses teal. The clipboard illustration in panels.css responds to a mouse or trackpad while the brief is empty. Reviewing a request replaces the illustration with editable findings. The scene stays still for reduced motion and touch users. No image download or 3D library is required.

## Header and example cards

BriefReady types in on page load. Hover to lift a solid blue letter, drag it vertically or tap for a short bounce. Text is rendered directly by the browser, with room for the last letter at every size. SpotlightCard follows the pointer on each of the four example buttons and supports keyboard focus. Reduced motion keeps the regular wordmark and removes the animated glow transitions. All code and fonts load locally.

The compiled effects.js and effects.css are included. To change the effects, edit the JSX or CSS in effects/, run `npm ci` and `npm run build` inside that folder, then refresh the app. The rest of the app can also run without these effects.

## Language choice

English is the default. The header switch selects Hinglish (Hindi in Roman script with familiar English terms) and remembers that preference in this browser when local storage is available. Both modes recognize common mixed requests. Select a language before choosing an example, or switch during a review to change generated labels, questions and tasks. Switching languages updates the selected built-in example until it is edited or saved. Pasted requests, edits and checked items stay intact.

For example, try “Teen page ki website jaldi chahiye. Photos main de dunga. Blog nahi chahiye.” Expect a site on the checklist, a timing question, client-supplied photos and a blog exclusion. The local rules cover common spellings. They do not provide unrestricted translation or full Devanagari support.

## Tests

Run `node --test test.cjs round3.test.cjs` on Node 20 or later. No third-party test dependencies. Includes the original example, exact Unicode offsets, negation, contradictory scope, deferred work, prices, dates, empty input and unknown requests. The tests cover selected examples and do not measure accuracy on unseen real-world briefs.

## Privacy and limits

Requests stay in browser memory by default. Save stores the request and brief in localStorage until you delete them from History or clear the site data. Anyone using that browser profile can read saved items. The app does not send replies automatically. Selecting a WhatsApp link passes its preview text to WhatsApp in a URL, which may be saved in browser history. Review it for private information before sharing. Hosting serves static assets. Your browser and operating system may keep clipboard contents. Limit of 4,000 UTF-16 units. This is a rule-based draft for short English or Hinglish website requests. Unusual wording, multiple clauses, dates and domain-specific work may be missed or misclassified. Review the original before quoting or sharing. An unrecognized message may need manual additions. No automatic approval or pricing.

## Changes and roadmap

Round 1 proposed a React interface, FastAPI service, spaCy Matcher and SQLite templates. We kept React for selected interface elements and moved matching and templates into browser JavaScript. This keeps client text on the device and removes server setup. Unfamiliar phrasing can still be missed, and changing the rules requires a new release. We also added optional Hinglish, local history and print-to-PDF support earlier than planned.

## Three Round 3 demo flows
1. Review scope changes before accepting them. Compare the original request with a client follow-up side by side. If “three pages” becomes “five pages”, approval updates both the brief and checklist. Keep both quotes and a history of reviewer edits so undo restores both to three pages.
2. Catch deadline conflicts. Group dates by milestone and recognise equivalent formats. Show both quotes for competing launch dates and let the freelancer pick one or ask the client. Flag a review on 18 January if launch is on 15 January. Moving launch to 20 January clears the warning.
3. Turn client answers into brief updates. Merge duplicate questions and prioritise scope and deadlines in English or Hinglish. With eight open questions, include all eight in the same draft. Preview and confirm a client’s ₹45,000 answer to fill the budget field and remove that question from future drafts.

## Credits

Team Neutron supplied the Round 1 plan, sample request and proposal artwork. The plan disclosed ChatGPT assistance for research, writing, visual design and example images. OpenAI Codex assisted with Round 2 and Round 3 implementation, rule design, test creation, verification, documentation and deployment. No external model processes client messages. Inter by Rasmus Andersson and collaborators (Inter-LICENSE.txt) and Lucide icons (Lucide-LICENSE.txt) are bundled locally. React and React DOM are bundled under the MIT license (React-LICENSE.txt). TechText and SpotlightCard are from React Bits by David Haz (ReactBits-LICENSE.md). SpotlightCard uses a native button in this app. Other project material belongs to its respective owners.

## WhatsApp screenshots

On HTTPS or localhost, choose WhatsApp screenshot in the request box, paste an image with Ctrl+V, or drop one into the editor. Crop to the client's messages. Use one clear PNG, JPEG or WebP under 12 MB and 26 megapixels. Check names, negations, currency, figures and dates, and delete your own messages in the editable preview. The reader cannot identify speakers reliably. It supports English and Roman-script Hinglish. Choose Create brief, or Add to request to append to an existing draft. Edits still require Update brief and the usual change review.

The optional reader loads about 8 MB of static files on demand. Use an internet connection on first use. The Tesseract OCR model and WebAssembly run in a temporary local worker, and only the reviewed text enters the rule engine. No image is sent or placed in History. The core text workflow also runs without OCR. See ocr/NOTICE.txt and ocr/LICENSE.txt for model and runtime credits.
