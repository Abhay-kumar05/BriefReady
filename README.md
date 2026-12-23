# BriefReady · Team Neutron

CodeWarriors India 2026, Round 2

- Live review https://briefreaddyy.netlify.app/
- Git repository [View Source Code] (https://github.com/Abhay-kumar05/BriefReady.git)
- Project report  [BriefReady (1).pdf](https://github.com/user-attachments/files/36771480/BriefReady.1.pdf)


## Run locally

Open index.html in a current browser. No build, keys, package installation or account required. For clipboard support, serve this directory on localhost with `python3 -m http.server 3000` and open http://localhost:3000. If clipboard permissions are unavailable the app offers manual copying.

## Reproduce the main flow

1. Choose Try an example and Website redesign, or paste a short English or Roman-script Hinglish request. Remove private details.
2. Select Review request. Expect two checklist items for the example. The client supplies the photos. Modern and ASAP need clarification.
3. Click an underlined finding or a quoted phrase to highlight it in the source. Use the pencil to edit the text or move a finding between categories. Changes to a finding leave tasks and questions independent, so check those separately.
4. Add or remove a question. Check a deliverable. Copy brief includes the original message and checklist. Copy questions includes only the numbered follow-up. New brief clears the working state.
5. Choose Save to store a named copy on this browser. Open or delete it via History. Export downloads a text file or opens the system print dialog for PDF saving.

## Implementation

Netlify serves the HTML, CSS and JavaScript. React handles two visual effects. engine.js is a deterministic rule engine for English and common Hinglish phrasing. It validates the message, uses case-insensitive patterns for dates, constraints, website features, ownership and ambiguous language, and inspects nearby wording for negation or uncertainty. Original offsets and exact quotes support highlighting. Missing decisions have no invented quote. A set of tags and keyed question templates produces a checklist and follow-up. app.js handles DOM updates, accessible native dialogs, clipboard and reset. Quoted and edited user text is inserted as plain text. icons.js contains only bundled Lucide SVGs.

## Workspace panels

The message editor has a cobalt header and the project brief uses teal. The clipboard illustration in panels.css responds to a mouse or trackpad while the brief is empty. Reviewing a request replaces the illustration with editable findings. The scene stays still for reduced motion and touch users. No image download or 3D library is required.

## Header and example cards

Move the pointer across the BriefReady wordmark or tap a letter to interact with TechText. SpotlightCard follows the pointer on each of the four example buttons and supports keyboard focus. Reduced motion keeps the regular wordmark and removes the animated glow transitions. All code and fonts load locally.

The compiled effects.js and effects.css are included. To change the effects, edit the JSX or CSS in effects/, run `npm ci` and `npm run build` inside that folder, then refresh the app. The rest of the app can also run without these effects.

## Language choice

English is the default. The header switch selects Hinglish (Hindi in Roman script with familiar English terms) and remembers that preference in this browser when local storage is available. Both modes recognize common mixed requests. Select a language before choosing an example, or switch during a review to change generated labels, questions and tasks. A switch leaves source quotes, user edits and checked items intact.

For example, try “Teen page ki website jaldi chahiye. Photos main de dunga. Blog nahi chahiye.” Expect a site on the checklist, a timing question, client-supplied photos and a blog exclusion. The local rules cover common spellings. They do not provide unrestricted translation or full Devanagari support.

## Tests

Run `node --test test.cjs` on Node 20 or later. No third-party test dependencies. Includes the original example, exact Unicode offsets, negation, contradictory scope, deferred work, prices, dates, empty input and unknown requests. The tests cover selected examples and do not measure accuracy on unseen real-world briefs.

## Privacy and limits

Requests stay in browser memory by default. Save stores the request and brief in localStorage until you delete them from History or clear the site data. Anyone using that browser profile can read saved items. The app does not upload messages, access an inbox or send replies. Hosting serves static assets. Your browser and operating system may keep clipboard contents. Limit of 4,000 UTF-16 units. This is a rule-based draft for short English or Hinglish website requests. Unusual wording, multiple clauses, dates and domain-specific work may be missed or misclassified. Review the original before quoting or sharing. An unrecognized message may need manual additions. No automatic approval or pricing.

## Changes and roadmap

Round 1 proposed a React interface, FastAPI service, spaCy Matcher and SQLite templates. We kept React for selected interface elements and moved matching and templates into browser JavaScript. This keeps client text on the device and removes server setup. Unfamiliar phrasing can still be missed, and changing the rules requires a new release. We also added optional Hinglish, local history and print-to-PDF support earlier than planned.

Round 3 commitments
1. Review scope changes before accepting them. Compare the original request with a client follow-up side by side. If “three pages” becomes “five pages”, approval updates both the brief and checklist. Keep both quotes and a history of reviewer edits so undo restores both to three pages.
2. Catch deadline conflicts. Group dates by milestone and recognise equivalent formats. Show both quotes for competing launch dates and let the freelancer pick one or ask the client. Flag a review on 18 January if launch is on 15 January. Moving launch to 20 January clears the warning.
3. Turn client answers into brief updates. Merge duplicate questions and prioritise scope and deadlines in English or Hinglish. With eight open questions, include five in the first draft and keep three for later. Preview and confirm a client’s ₹45,000 answer to fill the budget field and remove that question from future drafts.

## Credits

Team Neutron supplied the Round 1 plan, sample request and proposal artwork. The plan disclosed ChatGPT assistance for research, writing, visual design and example images. OpenAI Codex assisted with Round 2 implementation, rule design, test creation, verification, documentation and deployment. No external model processes client messages. Inter by Rasmus Andersson and collaborators (Inter-LICENSE.txt) and Lucide icons (Lucide-LICENSE.txt) are bundled locally. React and React DOM are bundled under the MIT license (React-LICENSE.txt). TechText and SpotlightCard are from React Bits by David Haz (ReactBits-LICENSE.md). SpotlightCard uses a native button in this app. Other project material belongs to its respective owners.
