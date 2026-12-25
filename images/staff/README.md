# Staff Photos

Place your real staff portrait photos in this folder (`images/staff/`).

## Recommended Image Specs
- **Aspect ratio:** `4:5` portrait (for example, `600×750` px or `800×1000` px)
- **Format:** `.jpg` or `.webp` (or `.png`)
- **File size:** Aim for under 300 KB per photo for fast page loading
- **Framing:** Head and shoulders centered near the top — the site uses `object-position: center top` so faces stay nicely framed.
- **Filenames:** Use lowercase letters and hyphens with no spaces (e.g., `dr-ama-mensah.jpg`).

## How to Add or Update a Staff Card in `about.html`
1. Copy the photo into `images/staff/` (e.g., `images/staff/dr-ama-mensah.jpg`).
2. Open `about.html` and find the `#our-team` section.
3. Update the matching `<article class="staff-card">`:
   - Change `src="images/staff/placeholder.svg"` to `src="images/staff/dr-ama-mensah.jpg"`
   - Update `alt="..."` with the staff member's name and role
   - Update `.staff-role`, `.staff-name`, `.staff-dept`, and `.staff-bio`
4. To remove the optional bio on any card, simply delete its `<p class="staff-bio">...</p>` line.
5. To add more staff members, copy and paste any `<article class="staff-card">...</article>` block inside `.staff-grid`.
