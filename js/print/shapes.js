// Shapes Kuvert draws in more than one place, kept as plain data: the dala horse and the star. The page
// builds them as SVG it can style and animate (js/ui/horse.js, js/ui/stars.js); the print shop puts the
// same shapes on paper and into pictures (js/print/paper.js).

/** A star, in a box 24 by 24. */
export const STAR = "M12 2.6l2.83 5.9 6.47.8-4.77 4.45 1.24 6.42L12 17.02l-5.77 3.15 1.24-6.42L2.7 9.3l6.47-.8z";

/**
 * The dala horse, in a box 100 by 90: its body, and what is painted on it as you go (the red coat is the
 * body again, in colour; then the harness, the saddle, its flowers, and gold on the mane, hooves and tail).
 */
export const HORSE = {
  body: "M8 30 L12 20 L20 10 L24 4 L28 9 C40 10 50 18 54 30 L68 27 C78 28 83 32 84 36 L92 42 L87 54 L79 50 L84 84 L73 84 L71 53 L46 54 L49 84 L38 84 L38 50 L33 45 C28 40 26 34 24 30 L14 34 Z",
  grain: "M40 38 C50 36 60 37 76 38 M41 44 C52 42 62 44 75 44 M44 50 C52 49 60 50 70 50 M42.5 58 L43.5 82 M76 56 L78 82 M13 27 C16 22 19 18 22 13 M31 20 C35 26 36 34 35 42",
  eye: { white: [18.6, 17.5, 2.1, 1.6], pupil: [18.9, 17.6, 0.9] },
  harness: "M11.6 21.5 L14.2 33.6 M13 27.5 L26 13 M37 12.5 C35 22 31.5 30 28.8 38.8",
  studs: [
    [35.2, 19.4],
    [33.1, 25.9],
    [30.9, 32.4],
  ],
  saddle: "M53 31 L67 28 C68.5 36 68.5 42 67 48 C61 50 56 50 51 48.5 C50 42 51 36 53 31 Z",
  flowers: [
    [60, 38, 2.4],
    [55.2, 44.6, 1.5],
    [64.6, 44.2, 1.5],
  ],
  mane: "M29 11.6 C40 12.6 48.4 19.6 52 29",
  hooves: "M38 80.5 H48.6 L49 84 H38 Z M72.8 80.5 H83.5 L84 84 H73 Z",
  tail: "M84.8 39 L89.2 44 L86.4 50.5",
};

/** A kurbits flower at x, y: five petals round a heart, as circles [cx, cy, r, isHeart]. */
export function petalsOf(x, y, r) {
  const two = (v) => Math.round(v * 100) / 100;
  const parts = [];
  for (let i = 0; i < 5; i++) {
    const a = ((i * 72 - 90) * Math.PI) / 180;
    parts.push([two(x + Math.cos(a) * r), two(y + Math.sin(a) * r), two(r * 0.62), false]);
  }
  parts.push([x, y, two(r * 0.55), true]);
  return parts;
}
