# The Savings Edit — iPhone PWA starter

This is a private, manual-entry savings tracker packaged as a Progressive Web App.

## Included
- Multiple savings goals / jars
- Manual deposits with date and note
- Balances calculated from opening balance + deposit history
- Goal milestones, weekly check-ins, monthly contribution chart
- Dream-board note and optional £100 challenge
- JSON backup export and restore
- IndexedDB device-local storage
- Basic offline shell via service worker

## Important privacy and backup notes
- No bank connection, account, analytics, or cloud database is included.
- Data is stored in the browser's local IndexedDB for this website origin.
- Home Screen installation does not make the data immune to deletion or storage eviction. Keep regular JSON backups in a safe place.
- If you publish at a different domain or path, the browser treats it as a different storage origin; export a backup before changing the hosting address.
- The starter does not encrypt records with a separate password. Protect your iPhone with its passcode and do not share the unlocked device.

## Deploy using GitHub Pages
1. On a computer, create/sign in to a GitHub account.
2. Create a new repository, e.g. `the-savings-edit`.
3. Upload all files and folders from this project (keep `index.html` at the repository root).
4. In the repository, open **Settings → Pages**.
5. Under **Build and deployment**, choose **Deploy from a branch**, select `main` and `/ (root)`, then Save.
6. Wait for GitHub Pages to publish the HTTPS website. Copy the published URL.
7. On your iPhone, open that URL in **Safari** (not an in-app browser).
8. Tap **Share → Add to Home Screen**. Enable **Open as Web App** if shown, then tap **Add**.

GitHub Pages' interface may change; use its current Pages instructions if labels differ.

## Test before relying on it
- Create a test jar and deposit a small test amount.
- Close and reopen the Home Screen app; confirm the record remains.
- Export a JSON backup and confirm the file is saved.
- Test restoring the backup before entering important real data.

## Updating the app
Upload updated files to the same repository and URL. The service worker cache may take a refresh/reopen to update. Do not change the domain/path unless you have exported and restored a backup.
