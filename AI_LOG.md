@'
# AI Usage Log — Local Health Post Directory (SDG 3)

## 1. AI Tool Used
* **Google Gemini:** Used for help with organizing my project files, fixing JavaScript and GitHub Pages issues, and writing clean Markdown templates.

## 2. How I Used AI & What I Changed

### Setting Up the Data (`data.json` & `script.js`)
* **What I Asked:** How to organize 15 health post records in JSON and display them on the webpage using JavaScript `fetch()`.
* **How I Used It:** Used the suggested JSON format and `loadHealthPosts()` function structure as a starting point.
* **What I Changed:** Collected and typed in all 15 real health post details across Budhanilkantha, Tokha, Gokarneshwor, and Baluwatar, added the Nepali monthly vaccine dates, connected my `images/` folder, and added an error message in case the file fails to load.

### Search, Filters, Summary Bar & Form Validation
* **What I Asked:** How to filter cards by search text and category, calculate averages in the summary bar, save bookmarks in `localStorage`, and check form inputs before submitting.
* **How I Used It:** Followed the `.filter()`, `.reduce()`, and `localStorage` examples to build the interactive controls.
* **What I Changed:** Updated the summary bar to count childbirth on-call health posts and average hours, added my three health post categories to the filter menu, and wrote custom error messages for empty or short form inputs.

### Staff Duty Table & Map Links
* **What I Asked:** How to display a searchable staff duty table and add Google Maps links for each health post.
* **How I Used It:** Used the table row template and link format suggested by AI.
* **What I Changed:** Added the actual staff roles (ANM Midwife, Health Assistant, Medical Officer), shift times, on-duty/on-call badges, and phone numbers for Chapali Bhadrakali, Budhanilkantha, and Khadka Bhadrakali Health Posts.

### Documentation & Field Logs (`README.md`, `sources.md`, `data-collection/`)
* **What I Asked:** How to structure my `README.md`, `sources.md`, and the markdown files inside `data-collection/`.
* **How I Used It:** Used the clean headings and bullet layout templates.
* **What I Changed:** Filled in all my own survey questions, field visit logs, sources, and final project details.

## Where the AI Was Wrong or Unhelpful & How I Found Out
* **Broken Double `https://` Link & PowerShell Error:** AI wrote a broken fallback map link with `"https://"` twice (`"https://" + "https://google.com"`) in `script.js`, and also gave a Git command using `&&` that caused a red error in Windows PowerShell. I found out while testing my code and terminal, so I fixed the map link to use a single valid Google Maps URL and changed `&&` to `;` in PowerShell.
* **Generic Health Post Info:** AI first suggested generic clinic details that did not match real government health posts in Kathmandu Valley. After checking real local health posts, I replaced them with actual Sun–Fri OPD hours (10 AM – 4 PM), monthly Nepali vaccine dates, and childbirth-only on-call ANM rules.

## Feature I Wrote / Rewrote Myself
* **Live Staff Duty Table (`staffDutyData` & `renderStaffLog()`):** I created the `staffDutyData` list and interactive staff duty table myself, including real staff roles (ANM Midwife, Health Assistant, Medical Officer), shift times, status badges, search/status filters, and direct `tel:` call buttons.


## 3. My Final Check
I reviewed, edited, and tested all the code and markdown files myself in VS Code and Chrome DevTools. All 15 health post records, staff duty times, and field research notes were gathered and verified by me for this assignment.

