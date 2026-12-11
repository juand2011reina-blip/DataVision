# DataVision Commerce

Plataforma integral de inteligencia comercial, limpieza de datasets y análisis predictivo con IA.

## Instalación y Ejecución

### Backend (FastAPI + Python)
Desde la raíz del proyecto, abre una terminal y ejecuta:

```powershell
cd Backend
python -m venv venv
.\venv\Scripts\python.exe -m pip install -r requirements.txt
.\venv\Scripts\python.exe -m uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

Deja esa terminal abierta mientras uses la aplicación. La documentación del API estará disponible en `http://127.0.0.1:8000/docs`.

### Frontend (React + TypeScript + Vite)
En una segunda terminal, desde la raíz del proyecto:

```powershell
cd Frontend
npm install
npm run dev
```

El Frontend usa por defecto el API en `http://localhost:8000/api`, y Vite se sirve en `http://localhost:5173`.
