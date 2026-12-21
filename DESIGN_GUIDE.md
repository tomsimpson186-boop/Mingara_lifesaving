# Design Guide

Living document. Rules here apply to every site build unless a site notes an exception.

## 1. Corners: nested radii + smooth (G2) shape

### Rules
1. **Share the center.** An element nested in a card uses a concentric radius:
   `inner = outer radius − gap`.
2. **Count the border.** `gap = padding + border width` (e.g. 1px border + 23px padding = 24px).
3. **The exception (large gaps).**
   - The inner radius never drops below **half the card's radius**.
   - As the gap grows it rises back to the element's **own radius**, reached when the gap is **twice the card's radius**.
   - The point where the floor starts rising (about 1.25 × card radius) was read off a graph and is a tunable value, not an exact one. Check it visually.
4. **Smooth G2 corners on every card and button** (`corner-shape: squircle`). Browsers without support fall back to normal rounded corners.
5. **Numbers change per screen size and design; the formula does not.** Set radius, border and padding per breakpoint, and never hard-code an inner radius.

### Reference CSS

```css
/* Set on each card (change per breakpoint as needed) */
.card {
  --card-r: 12px;
  --card-border: 1px;
  --card-pad: 23px;
  --gap: calc(var(--card-border) + var(--card-pad));

  border: var(--card-border) solid currentColor;
  padding: var(--card-pad);
  border-radius: var(--card-r);
}

/* Nested element (button, image, badge, input) */
.card .nested {
  --own-r: 12px; /* the element's normal radius */
  border-radius: min(
    var(--own-r),
    max(
      calc(var(--card-r) - var(--gap)),                 /* concentric */
      calc(var(--card-r) / 2),                          /* floor: half the card radius */
      calc(var(--card-r) / 2 + (var(--gap) - 1.25 * var(--card-r)) * 2 / 3) /* ramp back up */
    )
  );
}

/* Smooth G2 corners where supported */
@supports (corner-shape: squircle) {
  .card, .btn, .card .nested { corner-shape: squircle; }
}
```

Worked check (card radius 12): gap 0 gives 12, gap 6 gives 6, gaps 6–15 stay at 6, gap 24 gives 12.

### Notes
- Squircles look slightly larger than a circular arc of the same radius, so nudge values after a visual check.
- "Share the center" is approximate with squircles, because they have no single center point.
- Verify browser support for `corner-shape` before each launch.

## 2. When to apply this to each site

Suggested; confirm or change.

| Site | When to apply |
|---|---|
| Mingara Lifesaving (this repo) | From the start. Build the corner tokens into the base stylesheet before any components. |
| Shelly Beach Surf Club | During the staging front-end design audit, before launch. |
| Savvy Fin | Next time the header, buttons or mobile nav are opened. |
| Cubis Landscapes | At the next design pass after the analytics work. |

On the Elementor sites, add the variables and `@supports` block as global custom CSS, then set card and button radius, padding and border through the same variables.
