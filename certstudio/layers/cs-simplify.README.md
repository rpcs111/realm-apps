# cs-simplify.js (Cert Studio simplify, 15 Dec 2026)

Held copy only. Not live. Needs a gate and the owner's named yes before it goes anywhere.

A layer script that changes only where things sit. The certificate, the stamps and the saved data stay exactly as they are.

1. **Less at the top.** Hides the open-jobs tab row, the "You can check" line, the why-not notes and the "Switch to info@" line, so the anchor plan starts near the top. They are hidden, not removed: the code that builds them still runs.
2. **Thin left column, black, at every width.** 68px wide on the open Z Fold and desktop (600px and up), 52px on the folded phone. Small blue icons: Plan, Cert, Drafts, Site, Aerial, Stamps. Each one opens its part in place:
   - Plan, Cert and Drafts press the page's own tabs (Plan also fits the whole plan to the screen).
   - Site and Aerial open the existing Site / Aerial fields in a panel beside the column, with a Done button to go back.
   - Stamps opens the stamp and tool panel. Where the page has its own stamp panel (the gated copy) it sits inline at 600px and up; on the folded phone it is hidden until the Stamps icon is tapped, then opens as a panel with a Done button. Where the page has no stamp panel (the live page) the Stamps icon opens the Stamps part of the left column the same way.
   Under the icons are the four anchor stamps (Rope, Fall, Divert, Tagged). Every tap target is at least 44px.
3. **A short row keeps Move, Undo and Lock always reachable** above the plan (folded phone, and any width where the page has no inline stamp panel). They press the page's own buttons.
4. **The page never scrolls** at 412x915, 904x1180 or 1280x800 (also checked at 344x882 and 673x841). At desktop sizes the plan is sized so all of it is on screen.
5. **Drag a stamp onto the plan.** Drag any of the four stamps in the thin column, or any stamp in a stamp panel, straight onto the plan, with a finger or a mouse (pointer events). The panel steps aside while a stamp is carried and closes after the drop. The drop picks that stamp and presses the plan at the drop point with the page's own stamp code, so a dropped stamp is exactly the same as a tapped one. Tap a stamp, then tap the plan, still works (picking a stamp from a panel closes the panel so the plan can be tapped). A vertical swipe on the column still scrolls it.

Rules kept: no Delete, Clear, bin or cross control is added (panels close with Done); no protected file is touched; the roof-drafts layer (cs-roofdraft.js) is not loaded or changed.

How to build a test copy: insert the file as `<script id="csSimplifyLayer">...</script>` just before `</body>` of the page (the gated Cert Studio copy, or the gh-pages page), after its other scripts.
