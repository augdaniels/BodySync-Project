
# Material 3 Redesign — BodySync

Full visual + responsive overhaul applying M3 tokens, type scale, components, and adaptive layouts (compact / medium / expanded).

## 1. Design tokens (`src/styles.css`)
- Add the `--md-*` token set (primary, secondary, surface, error, tonal elevations).
- Map existing semantic tokens (`--primary`, `--accent`, `--background`, `--card`, `--border`, etc.) to the new M3 values so all existing Tailwind classes (`bg-primary`, `text-accent`, `bg-card`, `border-border`) automatically inherit the M3 palette — no class-by-class rewrite needed.
- Add M3 type-scale utility classes (`.md-display-*`, `.md-headline-*`, `.md-title-*`, `.md-body-*`, `.md-label-*`).
- Add M3 motion keyframes (`md-fade-up`, modal scale-in) and 200ms ease-in-out transitions.

## 2. Core components
- `src/components/UI.tsx` `Button`: pill (radius 100px), height 40px, M3 state layers; variants map filled/outlined/text → primary/outline/ghost.
- `src/components/UI.tsx` `Input`: M3 filled text field (surface bg, 2px bottom border, 56px, focus = primary underline).
- `src/components/UI.tsx` `Card`: tonal elevation (no shadow, primary 5% tint, hover 8%).
- `src/components/UI.tsx` `Pill`: M3 chip (8px radius, 32px height, selected = secondary-container).

## 3. Navigation (responsive)
- `src/components/Sidebar.tsx`: full 240px on `lg` (≥1200px), rail 72px with icon-only + tooltips on `sm`–`lg` (600–1199px), hidden below 600px.
- New `src/components/BottomNav.tsx`: M3 navigation bar, fixed bottom, 80px, navy bg, active item = primary-container pill behind icon. Visible only below 600px.
- `src/components/AppLayout.tsx`: render Sidebar + BottomNav; add `pb-20 sm:pb-0` to main content; main flex direction adapts.
- `AppHeader`: reduce padding to `12px 16px` on mobile, `20px 32px` on `sm+`; title uses Headline Small on mobile, Headline Medium on `sm+`.

## 4. Responsive grids on routes
- `/treino`: `grid-cols-2 sm:grid-cols-3 lg:grid-cols-4`.
- `/ficha`: exercise cards `grid-cols-1 sm:grid-cols-2`; fixed "Concluir Treino" button on mobile (`bottom: 80px`, width `calc(100% - 32px)`).
- `/alimentacao`: stacked on mobile, two-column on `lg`.
- `/salvas`: `grid-cols-1 sm:grid-cols-2`.
- `/perfil`: stacked mobile, centered max-w-[600px] tablet, two-column `lg`.
- Onboarding routes: full-width mobile (16px padding), centered max-w-[560px] tablet, max-w-[600px] desktop. Most are already centered cards — only confirm widths.

## 5. Modals
- `DifficultyModal` and `SubstitutionModal`: M3 bottom-sheet on mobile (full width, fixed bottom, radius 28px 28px 0 0), centered dialog on `sm+`.

## 6. Apply type scale
- Replace ad-hoc `text-[Npx]` headings with the new `.md-*` utility classes across headers, section labels, card titles, and body text. Bulk pass per route file.

## 7. Verification
- Run typecheck/build.
- Screenshot the preview at 375 / 768 / 1280 to confirm: correct nav (bottom vs rail vs full sidebar), no horizontal overflow, modals render correctly, fixed mobile CTA on /ficha clears the bottom nav.

## Technical notes
- All edits stay in frontend/presentation layer; no business logic, state, or DB changes.
- The semantic token remap means existing `bg-primary` / `text-accent` usages don't need to change file-by-file — the palette flips globally via `src/styles.css`. New M3-specific touches (pill buttons, chip selection states, filled inputs, tonal cards) are applied in the shared UI components, so route files inherit them.
- Tailwind v4 custom breakpoints: use `min-[600px]:` and `min-[1200px]:` (or alias via `@theme` in styles.css) since defaults are 640/1024/1280. I'll alias `sm` → 600px and `lg` → 1200px in `@theme` to match M3 breakpoints exactly.
- Files touched (estimate): `src/styles.css`, `src/components/UI.tsx`, `src/components/Sidebar.tsx`, `src/components/AppLayout.tsx`, new `src/components/BottomNav.tsx`, `src/components/DifficultyModal.tsx`, `src/components/SubstitutionModal.tsx`, `src/components/OnboardingShell.tsx`, and light tweaks to each route file in `src/routes/` for grid columns + fixed mobile CTA on `ficha.tsx`.
