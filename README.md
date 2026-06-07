# Student Mark Prediction (ML)

Simple machine-learning app that predicts student marks using a small Python backend model and a lightweight frontend UI.

**Repository Structure**
- **app/backend/**: Python backend and model artifacts. Main entry: [app/backend/main.py](app/backend/main.py)
- **app/frontend/**: Frontend app (HTML/JS). Start in [app/frontend](app/frontend)

**Quick Start**

1) Backend (Python)

Create and activate a virtual environment, install requirements, then run the API:

```bash
python3 -m venv .venv
source .venv/bin/activate
pip install -r app/backend/requirements.txt
python app/backend/main.py
```

2) Frontend (Node)

Install dependencies and start the dev server from the frontend folder:

```bash
cd app/frontend
npm install
# Common scripts: `npm run dev` or `npm start` depending on package.json
npm run dev
```

**Notes**
- The backend may include model files and a `.env` file; a repository-level `.gitignore` is already present to avoid committing secrets and generated artifacts.
- Example model files: `student_score_model.pkl`, `scaler.pkl` live in `app/backend/`.

If you want, I can add a minimal README example request/response, API endpoint docs, or a one-line start script to simplify running both services.
