# cs-simplify.js (Cert Studio simplify, 15 Dec 2026)

Held copy only. Not live. Needs a gate and the owner's named yes before it goes anywhere.

A layer script that changes only where things sit. The certificate, the stamps and the saved data stay exactly as they are.

1. **Less at the top.** Hides the open-jobs tab row, the "You can check" line, the why-not notes and the "Switch to info@" line, so the anchor plan starts near the top. They are hidden, not removed: the code that builds them still runs.
2. **Thin left column (68px, black)** on the Z Fold open and on desktop (600px wide and up). Small blue icons: Plan, Cert, Drafts, Site, Aerial, Stamps. Each one opens its part in place:
   - Plan, Cert and Drafts press the page's own tabs (Plan also fits the whole plan to the screen).
   - Site and Aerial open the existing Site / Aerial fields in a panel beside the column, with a Done button to go back.
   - Stamps shows the full stamp panel and edit tools next to the plan.
   Under the icons are the four anchor stamps (Rope, Fall, Divert, Tagged). Every tap target is at least 44px. On the folded phone the column stays hidden and the page works as before.
3. **The page never scrolls** at 412x915, 904x1180 or 1280x800. At desktop sizes the plan is sized so all of it is on screen.
4. **Drag a stamp onto the plan.** Drag any of the four stamps in the thin column, or any stamp in the stamp panel, straight onto the plan, with a finger or a mouse (pointer events). The drop picks that stamp and presses the plan at the drop point with the page's own stamp code, so a dropped stamp is exactly the same as a tapped one. Tap a stamp, then tap the plan, still works. A vertical swipe on the column still scrolls it.

Rules kept: no Delete, Clear, bin or cross control is added; no protected file is touched; the roof-drafts layer (cs-roofdraft.js) is not loaded or changed.

How to build a test copy: insert the file as `<script id="csSimplifyLayer">...</script>` just before `</body>` of the gated Cert Studio copy, after its other layers.
