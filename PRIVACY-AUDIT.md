# Public-data self-audit

This audit covers the website files in this folder. The two older PDF files in the supplied CV archive were not copied into this website and must be reviewed separately before publishing them.

## Personal information that appears

- **Name:** Sahar Yaccov appears in page titles, shared site branding and footer, the landing and CV headings, the profile image alt text, and the landing-page Person JSON-LD.
- **Location:** Yokneam Illit, Israel appears on the landing page, About page, Contact page, CV, footer, and Person JSON-LD. No street address or postal code is included.
- **Phone:** `052-489-4066` appears in the shared contact area, Contact page, and CV. The clickable phone link uses `tel:+972524894066`.
- **Email:** The username and mail host are split into HTML data attributes and assembled into `mailto:` links in `assets/js/main.js`. The full address is not written as a literal in page source.
- **LinkedIn:** The approved profile URL appears in the shared contact links, Contact page, CV, and the Person JSON-LD `sameAs` list.
- **GitHub:** The approved profile and repository URLs appear in navigation/footer links, project and dashboard cards, Contact page, CV, and the Person JSON-LD `sameAs` list.
- **Education:** The B.Sc. specialization and overall average `87.09`, relevant course names, and M.Sc. status (`in progress`) appear on the landing, About, Research, and CV pages. No per-course grades or M.Sc. grades are included.
- **Experience:** Role names, organizations, and years supplied in the brief appear on the landing, About, and CV pages.
- **Languages:** Hebrew (native) and English (professional working proficiency) appear on About and CV pages.
- **Portrait:** `assets/img/profile.png` is the portrait image supplied in the CV archive; it is used with a neutral portrait alt label. Its EXIF metadata chunk was removed from the website copy.

## Restricted information check

- No national ID number, street address, postal code, date of birth, or family details are included.
- No text from official certificates, exam-entry letters, eligibility certificates, or grade sheets is included.
- No individual course grades, semester transcript, or M.Sc. grade is included.
- No credentials, `.env` files, project datasets, source project archives, or old CV PDFs were copied into the site.
- The only academic numeric result shown is the approved overall B.Sc. average, `87.09`.

