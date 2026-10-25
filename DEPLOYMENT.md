# PrepPath deployment (Render + Vercel)

## Before going live
This repository is private. Connect GitHub to your Render and Vercel accounts and authorize this repository. Never commit secrets. The application does not yet have end-user login or per-user quiz history.

## 1. Deploy Django on Render
1. Open https://dashboard.render.com/blueprints and select New Blueprint Instance.
2. Connect the GitHub repository `Diksha908490/preppath`, branch containing `render.yaml`.
3. Apply the blueprint. This provisions a Django web service and PostgreSQL database, subject to the plans and availability shown in your Render account.
4. Record the real API URL, such as `https://<your-render-host>/api` (the angle-bracket portion is a placeholder).
5. Verify `/api/categories/` and `/api/questions/` respond successfully.
6. In Render's environment variables, set `CORS_ALLOWED_ORIGINS` to your **exact** Vercel site origin (e.g. `https://your-site.vercel.app`, no trailing slash). Redeploy after updating.
7. Django admin user and question data are not automatically copied from local SQLite. Populate the production database separately, using authorized administration and without overwriting real data.

## 2. Deploy React on Vercel
1. Visit https://vercel.com/new and import the same GitHub repository.
2. Set **Root Directory** to `frontend` and Framework Preset to Vite.
3. Add environment variable `VITE_API_BASE_URL` = `https://<your-render-host>/api` (real HTTPS URL, no trailing slash).
4. Deploy from the production branch. Changing the Vite variable requires rebuilding/redeploying.
5. Copy the Vercel origin into Render's `CORS_ALLOWED_ORIGINS` and redeploy Render.

## 3. Final verification
- Visit the live Vercel URL on mobile.
- Confirm categories/questions load from the live Render API.
- Submit a quiz and confirm a correct score.
- Verify Django `DEBUG` is disabled and HTTPS works.
- Keep database credentials and `DJANGO_SECRET_KEY` private.

**Important:** A GitHub merge or successful CI run does not create hosting accounts or publish a live URL. A Render/Vercel account connection and deployment are still required.
