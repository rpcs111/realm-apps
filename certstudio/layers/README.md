# Cert Studio layers

Small scripts that sit on top of the Cert Studio page as their own `<script>` blocks, so the protected app files are never edited.

## cs-roofdraft.js (roof drafts, 12 Dec 2026)

Held copy only. Not live. Needs a gate and the owner's named yes before it goes anywhere.

What it does:

1. **Drafts in one simple step.** The Drafts tab gets one big Save button with a plain saved line, a "you can check this" line, and a why-not line when there is no site address yet. Every draft row opens with a single tap and says it opens on the anchor plan.
2. **Opening a draft lands straight on the Anchor plan.** From the Drafts tab, the Start list ("Open draft") or Amend ("Open an incomplete cert" then "Open"): any open sheet closes, the Anchor plan tab is shown, the whole plan is fitted to the screen (Fit view), the page is scrolled to the top, and a short note says which site opened. The note never takes taps, so the plan and Amend stay usable underneath it.

Start list and Amend opens now use the same loader as the Drafts tab (one tap, no Amend sheet hop), so the address, plan and certificate swap together. They open the exact Drive file the row names (by its Drive id, the same file the app always opened), never a guess by address, so "10 Smith St" and "10 Smith St, Rear Block" stay separate and the Drive copy is used just as before.

3. **Fit view one tap away.** A "⤢ Fit" button sits in the top bar next to Start / list on the Anchor plan tab, so it is on screen at every size. It only resets the view (zoom and scroll); it never moves the aerial.
4. **Short screens.** When the screen is 480px tall or less, the Drafts help line is hidden and the Save block sits just under the list, so the first draft row is on screen without scrolling.

Rules kept: no Delete, Clear, bin or cross control is added; the saved draft format is unchanged; no protected file is touched; every new control is at least 44px.

How to build a test copy: insert the file as `<script id="csRoofDraftLayer">...</script>` just before `</body>` of the gated Cert Studio copy, after its other layers.

5. **Save tells the truth.** "Save this draft now" only prints "Saved on this device at …" (and the "You can check this" line) after it reads the job back from the device and sees that its last-edited time moved on and that it is now the top row. If nothing was changed since the draft opened it says "Why not: nothing changed since this draft opened, so nothing new was saved." If the device refused the write it says so plainly and saves nothing claimed. Start list and Amend opens now hold the app's own "loading a saved job" flag until the Drive copy has landed (the same flag a Drafts row tap uses), so edits made after opening a draft are kept and the job moves to the top.

6. **Any real change counts.** Whether the job changed is decided by comparing a copy of the whole job (site, plan, stamps, rotation, aerial, certificate fields, work order) taken when the draft finished opening with the job as it is now, leaving out times that move by themselves. So a change made with a button (such as 90° rotate) or with Speak counts, and Fit view or switching tabs does not. The copy is taken again right after a successful Save, so a repeat Save with no further change gets the plain "nothing changed" line. When the device's storage itself refuses the write, the line says "Why not: could not save on this device — storage refused the write. Nothing was saved."

7. **A change made straight after opening counts.** The second copy of the job, taken 0.9 seconds after the draft lands, is skipped as soon as anything happens in the app (a click, tap, key press, typed change or Speak), whether it came from a person or from a script. Only the layer's own clicks (Fit view, switching to the plan tab, closing sheets) are left out. So a 90° rotate or a Speak change made within that first second is no longer taken into the copy and wrongly called "nothing changed".
