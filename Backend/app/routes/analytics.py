from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.responses import Response
from app.dataset_store import get_latest_dataset
from app.dependencies import get_current_user
from app.services.data_processor import dashboard_for_dataset, read_dataset
from app.utils.exporters import export_summary_pdf, export_to_csv, export_to_xlsx

router = APIRouter()

@router.get("/dashboard")
def get_dashboard_metrics(user: dict = Depends(get_current_user)):
    dataset = get_latest_dataset(user["id"])
    if dataset is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Importa un conjunto de datos para ver el panel.",
        )
    return dashboard_for_dataset(dataset["cleaned_path"] or dataset["original_path"]) | {
        "dataset_name": dataset["name"],
    }

@router.get("/export/pdf")
def download_pdf(user: dict = Depends(get_current_user)):
    dataset = get_latest_dataset(user["id"])
    if dataset is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Importa un conjunto de datos antes de crear un informe.",
        )
    metrics = dashboard_for_dataset(dataset["cleaned_path"] or dataset["original_path"])
    pdf_bytes = export_summary_pdf(
        f"Resumen comercial · {dataset['name']}",
        metrics["total_revenue"],
        metrics["unique_clients"],
        metrics["web_conversion"],
    )
    return Response(content=pdf_bytes, media_type="application/pdf")

@router.get("/export/csv")
def download_csv(user: dict = Depends(get_current_user)):
    dataset = get_latest_dataset(user["id"])
    if dataset is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Importa un conjunto de datos antes de exportar.",
        )
    df = read_dataset(dataset["cleaned_path"] or dataset["original_path"])
    return Response(
        content=export_to_csv(df.to_dict(orient="records")),
        media_type="text/csv",
        headers={"Content-Disposition": 'attachment; filename="datavision-export.csv"'},
    )


@router.get("/export/xlsx")
def download_xlsx(user: dict = Depends(get_current_user)):
    dataset = get_latest_dataset(user["id"])
    if dataset is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Importa un conjunto de datos antes de exportar.",
        )
    df = read_dataset(dataset["cleaned_path"] or dataset["original_path"])
    return Response(
        content=export_to_xlsx(df),
        media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        headers={"Content-Disposition": 'attachment; filename="datavision-export.xlsx"'},
    )
