import io
import pandas as pd
from reportlab.pdfgen import canvas


def export_to_csv(data: list[dict]) -> bytes:
    df = pd.DataFrame(data)
    return df.to_csv(index=False, sep=";").encode("utf-8")


def export_to_xlsx(data: pd.DataFrame) -> bytes:
    buffer = io.BytesIO()
    with pd.ExcelWriter(buffer, engine="openpyxl") as writer:
        data.to_excel(writer, index=False, sheet_name="DataVision")
    return buffer.getvalue()


def export_summary_pdf(title: str, revenue: str, clients: int, conversion: str) -> bytes:
    buffer = io.BytesIO()
    p = canvas.Canvas(buffer)
    p.setFont("Helvetica-Bold", 16)
    p.drawString(50, 780, f"DataVision Commerce - {title}")
    p.setFont("Helvetica", 12)
    p.drawString(50, 745, f"Ingresos totales: {revenue}")
    p.drawString(50, 725, f"Clientes únicos: {clients}")
    p.drawString(50, 705, f"Conversión web: {conversion}")
    p.showPage()
    p.save()
    buffer.seek(0)
    return buffer.read()