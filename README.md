# Sahar Yaccov — Portfolio Website

A responsive, multi-page static portfolio for GitHub Pages. It uses plain HTML, one shared CSS file, and one shared JavaScript file. No package install, build step, framework, or external library is required.

## Site map

- `index.html` — Landing page, featured projects, experience, education, and contact links.
- `projects.html` — Project catalog with topic filters.
- `dashboards.html` — Individual Tableau, Power BI, and Excel dashboard cards with repository links.
- `research.html` — Current M.Sc. study and seminar materials.
- `about.html` — Education, relevant courses, experience, skills, and languages.
- `cv.html` — Print-ready CV. Use **Print / Save as PDF** in the browser to create a PDF.
- `contact.html` — Phone, email, LinkedIn, GitHub, and repository links.

## Upload to the `cv` GitHub repository

The files in this folder are the website root. Upload the *contents* of `cv-site` to the root of the `cv` repository, preserving the folders. Do not upload the parent `sahar_html` folder or the source ZIP archives.

### GitHub web interface

1. Open `https://github.com/saharYaccov/cv` and create a branch named `site-redesign` from `main`.
2. In that branch, use **Add file → Upload files**.
3. Upload the seven HTML files, `README.md`, `THINGS-TO-FILL-IN.md`, `PRIVACY-AUDIT.md`, `robots.txt`, `sitemap.xml`, and `.nojekyll` at the repository root.
4. Upload the `assets` folder with its `css`, `js`, and `img` contents.
5. Review the staged diff and commit to `site-redesign` with the message `Add portfolio website`.
6. Open a pull request from `site-redesign` to `main`. Review it before merging.
7. After merge, open **Settings → Pages** and choose **Deploy from a branch → main → /(root)**.

### Git commands

Run these commands from a local clone of `saharYaccov/cv`. Replace `/path/to/sahar_html/cv-site` with the actual path to this folder:

```sh
git switch main
git pull origin main
git switch -c site-redesign
cp -R /path/to/sahar_html/cv-site/. .
git add index.html projects.html dashboards.html research.html about.html cv.html contact.html assets README.md THINGS-TO-FILL-IN.md PRIVACY-AUDIT.md robots.txt sitemap.xml .nojekyll
git commit -m "Add portfolio website"
git push -u origin site-redesign
```

Then open a pull request into `main`, review and merge it, and enable GitHub Pages as described above. These commands do not delete files that already exist in the repository.

## Before publishing

- Review any existing CV PDF files in the repository before enabling Pages. The supplied archive contained two older PDFs; they were deliberately not copied into this website because their contents were not reviewed against the public-data restrictions. Do not publish them unless you confirm they contain only approved information.
- The site uses the supplied portrait image. Replace it with another image by keeping the same path (`assets/img/profile.png`) or updating the HTML dimensions and path.
- The profile email is assembled into `mailto:` links in JavaScript from split HTML data attributes.
- Internal links are relative so the site works at `https://saharyaccov.github.io/cv/`.
- Details that could not be confirmed from the supplied repository files are listed in `THINGS-TO-FILL-IN.md`.

## GitHub Pages path

This site is prepared for the repository root and the `/cv/` project-site path. The intended landing page is `https://saharyaccov.github.io/cv/` after Pages is enabled and the deployment completes.
