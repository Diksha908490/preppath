# PrepPath Frontend

A responsive React + Vite interface for the PrepPath Online Interview Preparation Platform.

## Features
- Dashboard with real category and question counts
- Category-based question library
- Interactive multiple-choice quiz with question navigation and progress
- Submission to Django REST Framework API and score/percentage results
- Loading, empty, and network error states
- Responsive layouts for mobile and desktop

## Run locally
1. Start Django from `backend/`: `python manage.py runserver`
2. From `frontend/`: `npm install`
3. Start React: `npm run dev`
4. Open `http://localhost:5173`

The frontend defaults to `http://127.0.0.1:8000/api`. To change it, copy `.env.example` to `.env` and edit `VITE_API_BASE_URL`.

The backend must have migrations applied and categories/questions entered in Django Admin. The quiz submission endpoint is `POST /api/quiz/submit/`.

## Notes for project report
The dashboard, question bank, quiz interface and results screen are implemented. User authentication, persistent per-user attempt history, timed quizzes and AI evaluation are **not** included in this version. Quiz results are displayed for the current browser session only.

## Verification
Run `npm run build` to verify the frontend production build. Run `python manage.py test questions` from the backend directory for quiz API tests. These commands must be run in an environment with dependencies installed.
