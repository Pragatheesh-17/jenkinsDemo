# Jenkins Pipeline Tester (Frontend)

Simple static frontend to trigger a Jenkins job and fetch latest build status.

## Files
- `frontend/index.html`
- `frontend/styles.css`
- `frontend/script.js`

## Run
From repository root:

```powershell
cd frontend
python -m http.server 5500
```

Open `http://localhost:5500`.

## Jenkins setup notes
- Ensure your Jenkins user has permission to trigger and read the job.
- Use username + API token.
- If Jenkins is on another domain/port, configure CORS or use a reverse proxy.
- If CSRF protection requires crumbs, you may need to add crumb handling in `script.js`.