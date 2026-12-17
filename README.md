# Work

Professional experience, CV, and resumes.

### How to

Main tasks:

```
# Build the site at static/ and the pdf
npm run build

# Build & watch the site at static/ and the pdf
npx nodemon -e ts,ejs,yaml,css -w . -w static/ --exec 'npm run build'
```

Files are generated in `static/`:

- Canonical CV: `cv/cv.yaml` → `static/cv/index.html` and `static/cv/cv.pdf`
- Variants: `cv/variants/<slug>.yaml` (overrides merged onto `cv/cv.yaml`) → `static/cv/<slug>/index.html` and `static/cv/<slug>/cv.pdf`
