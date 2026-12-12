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
