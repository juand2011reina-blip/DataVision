import os
import uuid
import zipfile
from pathlib import Path

import pandas as pd
from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile, status

from app.dataset_store import create_dataset, get_latest_dataset
from app.dependencies import get_current_user
from app.services.data_processor import analyze_csv_preview

router = APIRouter()
UPLOAD_DIR = Path(os.getenv("DATAVISION_UPLOAD_DIR", Path(__file__).resolve().parents[1] / "data"))
MAX_UPLOAD_SIZE = 25 * 1024 * 1024


def _public_dataset(dataset: dict) -> dict:
    return {
        "dataset_id": dataset["id"],
        "dataset_name": dataset["name"],
        "filename": dataset["filename"],
        "rows": dataset["rows_count"],
        "columns": dataset["columns_count"],
        "duplicates": dataset["duplicates"],
        "nulls_total": dataset["nulls_total"],
        "nulls_by_col": dataset["nulls_by_col"],
        "preview": dataset["preview"],
        "status": dataset["status"],
    }

@router.post("/")
async def upload_dataset(
    file: UploadFile = File(...),
    dataset_name: str | None = Form(default=None),
    user: dict = Depends(get_current_user),
):
    filename = Path(file.filename or "").name
    extension = Path(filename).suffix.lower()
    if extension not in {".csv", ".xlsx"}:
        raise HTTPException(status_code=status.HTTP_415_UNSUPPORTED_MEDIA_TYPE, detail="Solo se permiten archivos CSV o XLSX.")
    content = await file.read(MAX_UPLOAD_SIZE + 1)
    if not content:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="El archivo está vacío.")
    if len(content) > MAX_UPLOAD_SIZE:
        raise HTTPException(status_code=status.HTTP_413_CONTENT_TOO_LARGE, detail="El archivo supera el límite de 25 MB.")

    UPLOAD_DIR.mkdir(parents=True, exist_ok=True)
    dataset_id = str(uuid.uuid4())
    file_path = UPLOAD_DIR / f"{dataset_id}{extension}"
    file_path.write_bytes(content)
    try:
        stats = analyze_csv_preview(str(file_path))
    except (pd.errors.ParserError, pd.errors.EmptyDataError, UnicodeDecodeError, ValueError, zipfile.BadZipFile) as error:
        file_path.unlink(missing_ok=True)
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=f"No se pudo leer el archivo: {error}") from error

    clean_name = (dataset_name or Path(filename).stem).strip()
    if not clean_name:
        file_path.unlink(missing_ok=True)
        raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail="El conjunto debe tener un nombre.")
    dataset = create_dataset(
        dataset_id=dataset_id,
        owner_id=user["id"],
        name=clean_name[:150],
        filename=filename,
        path=str(file_path),
        stats=stats,
    )
    return _public_dataset(dataset)



@router.get("/latest")
def latest_dataset(user: dict = Depends(get_current_user)):
    dataset = get_latest_dataset(user["id"])
    if dataset is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Todavía no has importado ningún conjunto de datos.")
    return _public_dataset(dataset)