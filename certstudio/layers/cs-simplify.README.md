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

6. **One compact row above the plan (pass 3).** The Save app / Open / Amend / Notes row stays. Everything else on the live page folds into one row: logo and title, New cert, Redo, the tabs (they slide sideways inside the row on a narrow screen; the page itself never does), Move / Undo / Lock as small icons (600px and up), page ◀ ▶, and a small **⋯** button. ⋯ opens a small panel with a **Done** button (no cross) holding This run, + Page, Rename, the counts line, the status line and the "Del = delete" hint. Each item is the page's own control moved there, so it works the same. The page's own page-remove control moves with the page buttons; nothing new is added. The gated copy already has its own More fold, so it keeps that and gets no ⋯.
7. **Amend and Start / list move into the thin column** as Amend and List icons, so they no longer float over the screen or reserve space. Each presses the page's own button. The 132px space the page kept at the bottom for them is dropped, so the plan fills the screen.
8. **"Switch to info@" hidden in the start-here sheet too.**

9. **Nothing in the row is cut off (pass 4).** The row never slides sideways. When it is too narrow it gives up the least needed bits one step at a time: the title text, then New cert / Redo cert become short ("New", "Redo"), then Merge & organise moves behind the dots, then Move / Undo / Lock drop to their own row, then the Plan and Certificate tabs move behind the dots (the thin column has both), then New cert and Redo become icons, then the logo goes, and last Redo goes behind the dots. Everything that moves works from the dots panel. Checked whole and in view at 320, 344, 390, 412, 673, 904 and 1280 wide.
10. **A touch that starts on a stamp is always a drag.** The stamps in the column, the stamp panels and the inline stamp bar do not hand the touch to a scroll, whatever the angle of the first move (up, down, sideways). Tap-to-place is unchanged. To scroll a long stamp list by finger, touch the list's headings or gaps, not a stamp.

11. **Every stamp in the stamp panel shows at once, no scrolling (pass 5).** The 17 library stamps and the 4 anchors sit in a tight grid (5 across in the live page's Stamps panel, 4 across in the gated page's panel, 3 across in its inline bar), every one at least 44px. The gated page's stamp group now comes first in its bar, with the edit tools below it. Under 700px wide the gated page's stamp bar is a panel behind the Stamps icon (it was under 600px). The rest of a panel (sliders, edit tools) scrolls by finger from its headings, labels and tool buttons; stamps always drag.

12. **Edit block back above the stamps on the gated page (pass 6).** The Edit block (Move, Undo, Delete, Lock, Nearmap, Size, Save project) sits above the stamps again, as on the plain page, with 12px of space under it, so Delete is more than 100px clear of the first stamp (plain page: 99px at 1280x800). To make room the help text under the heading is hidden, the page arrows are hidden when both are greyed out, the gaps are tighter, and each stamp button is 46px high (icon 24px, label 9px). Tool and stamp buttons stay 44px or more. All 17 stamps and 4 anchors still show with no scroll at all seven sizes, and "Save project" shows whole at 1280x800. Anything that still sits below the fold (Aerial and View buttons at 320x658) is reached by finger swipe or mouse wheel on the panel.
13. **Scrolling is never taken from the start-here sheet.** `touch-action: none` and the always-drag handling apply only to stamp items (the column stamps, the stamp panel buttons and the inline stamp bar buttons), nothing else. A swipe on the start-here sheet scrolls it by touch and by mouse wheel, with or without the layer.

14. **A short finger drag no longer places two stamps.** When a stamp is dragged only a short way (for example a stamp that sits close to where it is dropped), the browser can also send its own tap at the spot where the finger first touched. The layer drops that one extra tap (only that spot, only for a moment after the drop), so one drag places one stamp.

Delete selected and Clear stamps are left exactly as they are.

Rules kept: no Delete, Clear, bin or cross control is added (panels close with Done); no protected file is touched; the roof-drafts layer (cs-roofdraft.js) is not loaded or changed.

How to build a test copy: insert the file as `<script id="csSimplifyLayer">...</script>` just before `</body>` of the page (the gated Cert Studio copy, or the gh-pages page), after its other scripts.
