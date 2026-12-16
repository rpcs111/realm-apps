# cs-draftpages.js (Cert Studio draft pages, one-tap Redo, info@ shown - 16 Dec 2026)

Held copy only. Not live. Needs a gate and the owner's named yes before it goes anywhere.

A second layer, loaded after cs-simplify.js. No protected file is touched, the saved draft format is unchanged, and no Delete, Clear, bin or cross control is added (the page list closes with Done).

1. **Move freely between a job's pages.** When the open job has more than one page, a page bar sits just under the plan (or on the bottom edge when the plan fills the screen): previous, "Page 2 of 6 · name", next. Every button is at least 44px. Tap the page name for a list of every page and jump straight to any one. The bar uses the page's own page code (save this page, show the other), so stamps, aerials and names stay with their page. The old small arrows are hidden while the bar shows, so there is one set. The bar steps aside on the certificate and under any open sheet.
2. **Opening a draft lands on the plan.** After Start / list or Amend opens a draft, the "Opened the draft" sheet closes itself, the Anchor plan shows, and a short note (it never takes taps) says how many pages there are. Opening the next draft swaps everything cleanly (one page: no bar).
3. **Redo cert in one tap.** Tapping Redo opens the file picker straight away. Once the old certificate is read, the re-cert starts by itself and lands on the certificate, ready to type. The "Start the re-cert now?" and "Add to the current job?" questions are answered yes, and the "old anchor plan is on the plan as an overlay" pop-up is not shown (matched by their exact wording only; every other question still asks).
4. **No sign-in banner.** The "Switch to info@" / "sign-in for this page isn't set up yet" banner and the why-not lines under Google buttons are hidden. A status note in that banner still shows when there is one.
5. **info@ shown, not a person's name.** The account shows as info@realmpcs.com in the top bar (600px and wider) and on the start and Amend sheets. The "Prepared by" / "Tested by" default "Andrew Barlas" shows and prints as info@realmpcs.com (this changes what prints on the certificate and plan, so it needs the owner's word at the gate).
6. **No helper names on screen.** "Talk to the bots" and "Message for the bots" labels read "Talk" and "Message".

How to build a test copy: insert the file as `<script id="csDraftPagesLayer">...</script>` just before `</body>`, after the cs-simplify layer.

## Update (16 Dec 2026, afternoon)

7. **Prepared by / Tested by unchanged.** The earlier swap of the "Prepared by" / "Tested by" default is reverted: it stays as it was printed before. info@realmpcs.com is only the account shown in the app (top bar and sheets).
8. **No per-field Amend buttons.** The small pencil Amend buttons beside certificate fields are hidden, so each field is edited by tapping it and typing. The toolbar Amend, the side-rail Amend and the header Amend stay.
9. **Redo cert on a job that already has its old report.** When the open job has its plan image, one tap on Redo cert opens that job's own pages: no file picker, no pop-up. Page 1 is the old marked-up anchor plan (the job's plan image; if the old plan came in as an overlay on a blank aerial, it becomes the plan itself). Next goes on to the certificate, where all text and dates can be edited; previous returns to the plan. The dates move on one year from the old report and stay editable. A job with no plan still uses the file picker as before.
10. **No check panel.** The Diary / Gmail / Drive "In alliance" check section in Amend is hidden, so no red "Check failed" cards show.
