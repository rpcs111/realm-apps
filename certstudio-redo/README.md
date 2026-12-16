# Cert Studio – page-by-page Redo (branch preview, 16 Dec 2026)

- certstudio-redo/index.html: the Redo viewer. Job list, Redo cert opens the anchor plan first, then each cert page; every text line is editable; Save PDF rebuilds the cert as "[Company] [address] [DD.MM.YYYY] Height safety certificate.pdf".
- No client data lives in this repo. Jobs, page images and fonts are supplied at runtime in window.CS_REDO_SOURCE (the single-file build injects them on the bot box from Drive, as info@realmpcs.com).
- window.CS_REDO_SAVE(blob, name, job), if set, receives the saved PDF (hook for filing into INCOMPLETE CERTS). Without it the phone share sheet or a download is used.
- jsPDF 2.5.2 loads from cdnjs on this branch (the single-file build inlines it).
- tools/: build scripts used on the box (pdftohtml render of each cert PDF, then single-file build). They read local files only.
- certstudio.html is not changed on this branch.
