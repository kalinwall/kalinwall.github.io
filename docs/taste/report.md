# Taste-skill report (direction C)

Method: taste-skill 2.6 `design-taste-frontend`, kind `portfolio`, media `ui`. Drawn direction: `exploded`
(the system as layers assembled along one axis), story shape `claim-proofs`. Font: Figtree (OFL, licence in
`public/fonts/OFL-Figtree.txt`). Copy notes: `copy.md`. Waivers: `waivers.json`.

## Gate history (home page)

| Run | Open FAILs |
|---|---|
| Round 1 | 12 |
| Round 2 (copy notes written, stricter checks) | 68 |
| Round 3 | 62 |
| After the final fix pass | 33 (`gate-final.txt`) |

Fixed along the way: sideways scroll on phones, body text under 7:1 contrast, a figure larger than the h1,
hero copy over budget, missing first-screen fact, missing hero entrance and scroll moment, every block of
`<main>` in a section with one `.wrap` and one h2, the 64px page margin, tap targets, skip link, share meta,
hairlines, and story beats (mechanism, objection). Lighthouse later traced one gate finding I had waived as a false positive (text-contrast) to a real bug: the home sections shared the `.flow` class with the case-study step diagram, so its grey boxes painted under the white text of the green column. Renamed to `.band`; waiver removed.

## Left open, and why

- **cramped / edge-left / container-edges:** the kit's spacing grid (128px section padding, columns only
  on its split lines). Raising section padding to the kit value made the check worse (empty bands), so the
  page keeps its own rhythm.
- **too-much-text (outcome):** the six workflow names and hour labels are the data. Waiver slots were used up.
- **text-only (close):** the closing section keeps to words, a button and the email and LinkedIn icons.
- **motion-missing / motion-big:** the one scroll moment (the figure lifts 96px, the bars draw) reads as too small to the checker, and there is no pinned, scroll-held stage. Not added: it would be decoration on a proof page.
- **nav (390px):** the phone nav sits on the content edges but the checker wants a filled bar.
- **ask-outcome:** contact is a mailto link by design (static site, no form).
