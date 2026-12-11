from pathlib import Path

from fastapi import APIRouter, Depends, HTTPException, status

from app.dataset_store import get_dataset, update_cleaned_dataset
from app.dependencies import get_current_user
from app.schemas.schemas import CleanRuleRequest
from app.services.data_processor import analyze_csv_preview, apply_cleaning_pipeline, read_dataset

router = APIRouter()

@router.post("/apply")
def clean_dataset(payload: CleanRuleRequest, user: dict = Depends(get_current_user)):
    dataset = get_dataset(payload.dataset_id, user["id"])
    if dataset is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="No se encontró el conjunto de datos.")

    source_path = dataset["cleaned_path"] or dataset["original_path"]
    source = read_dataset(source_path)
    nulls_before_cleaning = int(
        (source.drop_duplicates() if payload.remove_duplicates else source)
        .isnull()
        .sum()
        .sum()
    )
    source_rows = len(source)
    cleaned = apply_cleaning_pipeline(
        source,
        remove_duplicates=payload.remove_duplicates,
        recover_channel=payload.recover_channel,
        fill_region=payload.fill_region,
        normalize_formats=payload.normalize_formats,
    )
    cleaned_path = Path(dataset["original_path"]).with_name(f"{dataset['id']}_cleaned.csv")
    cleaned.to_csv(cleaned_path, index=False)
    stats = analyze_csv_preview(str(cleaned_path))
    updated = update_cleaned_dataset(payload.dataset_id, user["id"], cleaned_path, stats)
    if updated is None:
        cleaned_path.unlink(missing_ok=True)
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="No se encontró el conjunto de datos.")

    return {
        "status": "cleaned",
        "version": "versión limpia v2",
        "dataset_id": updated["id"],
        "rows_before": source_rows,
        "rows_after": updated["rows_count"],
        "duplicates_removed": max(0, source_rows - updated["rows_count"]),
        "nulls_fixed": max(0, nulls_before_cleaning - updated["nulls_total"]),
        "columns": updated["columns_count"],
        "duplicates": updated["duplicates"],
        "nulls_total": updated["nulls_total"],
        "preview": updated["preview"],
    }
