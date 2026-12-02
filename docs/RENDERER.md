# One renderer (C11): where it stands and what it would take

Written 2026-12-02 for the lead-dev plan item C11 ("one renderer, long term").

## What we have today

There is already **one scene pipeline**. Every feature draws through the classic batches (`Batch.box`, the instanced
rounded boxes, `PS2C` characters) in `renderer.js` / `models.js`. There are two **presenters** for that geometry:

- **Classic** (`renderer.js`, WebGL 1): draws the batches itself. It is the only presenter for menus, the briefing,
  the elevator, Nine's shop screen, PS1 RETRO and ENHANCED, pages opened from disk (`file://` cannot load modules),
  phones and tablets (default since PR #8, after the new one showed black screens on a phone), and the fallback
  whenever the Three.js renderer fails to load or throws.
- **Next** (`gfxnext.js` + `next/three-renderer.js`, Three.js r187): records the buffers and textures the classic
  pipeline uploads and redraws the same geometry with real lights, shadows, bloom and a film pass. It never
  builds anything of its own, so a new feature never has to be written twice.

So "two renderers" costs us far less than it sounds: no feature is drawn twice. What it does cost is two shader
paths to keep looking alike, two places a visual bug can hide, and tests that only cover the classic one.

## What "one renderer" would mean

Dropping the classic presenter would need, in order:

1. **Phones on Next.** Find and fix the phone black screens for real (PR #12 and #15 fixed two causes; nobody has
   confirmed it is gone). Until then the classic presenter is what phone players see.
2. **Menus and screens on Next.** The title scene, the briefing, the elevator and the shop screen still render
   classic-only.
3. **A look for RETRO and ENHANCED on Next**, or retiring those options.
4. **`file://` play** would stop working (modules), or Three would need to be bundled into a classic script.
5. **No fallback.** Today a Three.js failure drops back to classic silently. With one renderer it is a black screen.
6. **Tests on Next.** The browser suite runs classic in SwiftShader; Next would need its own coverage first.

That is several PRs and real risk for phone players, for a gain that is mostly maintenance.

## Recommendation

Keep both presenters for now and treat C11 as a direction, not a rewrite:

- Keep the rule that features draw only through the shared batches (never straight to Three or to GL). That is
  what keeps the cost of two presenters low.
- Done 2026-12-02 (Tristan's pick): phones now get NEW graphics as a trial. A watchdog in `gfxnext.js` reads a
  few pixels once a second; three black frames in a row switch to classic for good on that device. Collect a week
  of reports (`localStorage.nvblack`) before calling phones done.
- Only after phones run Next cleanly: port the menu scene, then decide on RETRO/ENHANCED, then remove classic.
