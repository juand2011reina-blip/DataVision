import pandas as pd
import numpy as np
from sklearn.linear_model import LinearRegression
from typing import Dict, Any

def analyze_csv_preview(file_path: str) -> Dict[str, Any]:
    if file_path.lower().endswith(".xlsx"):
        df = pd.read_excel(file_path)
    else:
        df = pd.read_csv(file_path, sep=None, engine="python")
    preview = df.head(5).astype("string").fillna("Sin dato").to_dict(orient="records")
    duplicates = int(df.duplicated().sum())
    nulls_by_col = {str(column): int(count) for column, count in df.isnull().sum().items()}
    return {
        "rows": len(df),
        "columns": len(df.columns),
        "duplicates": duplicates,
        "nulls_total": int(df.isnull().sum().sum()),
        "nulls_by_col": nulls_by_col,
        "preview": preview,
    }

def read_dataset(file_path: str) -> pd.DataFrame:
    if file_path.lower().endswith(".xlsx"):
        return pd.read_excel(file_path)
    return pd.read_csv(file_path, sep=None, engine="python")


def _column_named(df: pd.DataFrame, name: str) -> Any:
    return next(
        (column for column in df.columns if str(column).strip().casefold() == name),
        None,
    )


def apply_cleaning_pipeline(
    df: pd.DataFrame,
    *,
    remove_duplicates: bool = True,
    recover_channel: bool = True,
    fill_region: bool = True,
    normalize_formats: bool = True,
) -> pd.DataFrame:
    cleaned = df.copy()
    if normalize_formats:
        for column in cleaned.select_dtypes(include=["object", "string"]).columns:
            cleaned[column] = cleaned[column].map(
                lambda value: value.strip() if isinstance(value, str) else value
            )
            cleaned[column] = cleaned[column].replace("", np.nan)
    if remove_duplicates:
        cleaned = cleaned.drop_duplicates().copy()
    channel_column = _column_named(cleaned, "canal")
    if recover_channel and channel_column is not None:
        cleaned[channel_column] = cleaned[channel_column].fillna("Online")
    region_column = _column_named(cleaned, "region")
    if fill_region and region_column is not None:
        cleaned[region_column] = cleaned[region_column].fillna("Sin asignar")
    return cleaned


def forecast_next_month(monthly_revenues: list[float]) -> Dict[str, Any]:
    X = np.arange(len(monthly_revenues)).reshape(-1, 1)
    y = np.array(monthly_revenues)
    model = LinearRegression().fit(X, y)
    next_month_input = np.asarray([[len(monthly_revenues)]], dtype=np.float64)
    pred = float(model.predict(next_month_input)[0])
    return {
        "predicted_revenue": round(pred, 2),
        "confidence_low": round(pred * 0.92, 2),
        "confidence_high": round(pred * 1.08, 2),
    }

def _column_containing(columns: Any, terms: tuple[str, ...]) -> Any:
    return next(
        (
            column
            for column in columns
            if any(term in str(column).casefold() for term in terms)
        ),
        None,
    )

def _parse_localized_amount(value: Any) -> float:
    if pd.isna(value):
        return np.nan
    text = str(value).strip().replace("€", "").replace(" ", "")
    if "," in text and "." in text:
        text = text.replace(".", "").replace(",", ".")
    elif "," in text:
        text = text.replace(",", ".")
    return pd.to_numeric(text, errors="coerce")


def _parse_dates(values: pd.Series) -> pd.Series:
    text = values.astype("string")
    parsed = pd.to_datetime(text, errors="coerce", format="mixed", dayfirst=True)
    iso_dates = text.str.match(r"^\s*\d{4}[-/]\d{1,2}[-/]\d{1,2}(?:$|[T\s])", na=False)
    if iso_dates.any():
        parsed.loc[iso_dates] = pd.to_datetime(
            text.loc[iso_dates], errors="coerce", format="mixed", dayfirst=False
        )
    return parsed


def _format_eur(value: float) -> str:
    return f"{value:,.2f}".replace(",", "X").replace(".", ",").replace("X", ".") + " €"

def dashboard_for_dataset(file_path: str) -> Dict[str, Any]:
    df = read_dataset(file_path)
    amount_column = _column_containing(
        df.columns, ("importe", "revenue", "amount", "venta", "total")
    )
    date_column = _column_containing(df.columns, ("fecha", "date"))
    client_column = _column_containing(df.columns, ("cliente", "client", "customer"))
    channel_column = _column_containing(df.columns, ("canal", "channel"))

    amounts = (
        df[amount_column].map(_parse_localized_amount)
        if amount_column is not None
        else pd.Series(np.nan, index=df.index)
    )
    dates = (
        _parse_dates(df[date_column])
        if date_column is not None
        else pd.Series(pd.NaT, index=df.index)
    )
    valid_sales = pd.DataFrame({"date": dates, "amount": amounts}).dropna()
    monthly = (
        valid_sales.assign(period=valid_sales["date"].dt.to_period("M"))
        .groupby("period")["amount"]
        .sum()
        .sort_index()
    )
    monthly_series = [
        {
            "month": pd.Period(str(period)).strftime("%b %Y"),
            "value": round(float(value), 2),
        }
        for period, value in monthly.tail(6).items()
    ]
    latest_month = pd.Period(monthly.index[-1]) if len(monthly) else None
    month_names = (
        "enero", "febrero", "marzo", "abril", "mayo", "junio",
        "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre",
    )
    period_name = (
        f"{month_names[latest_month.month - 1].capitalize()} {latest_month.year}"
        if latest_month is not None
        else "Periodo no detectado"
    )
    revenue_delta = "—"
    if len(monthly) > 1 and float(monthly.iloc[-2]):
        percent_change = (float(monthly.iloc[-1]) - float(monthly.iloc[-2])) / float(monthly.iloc[-2]) * 100
        revenue_delta = f"{percent_change:+.1f} %"

    channels = []
    if amount_column is not None and channel_column is not None:
        channel_totals = (
            pd.DataFrame({"channel": df[channel_column].fillna("Sin dato"), "amount": amounts})
            .dropna(subset=["amount"])
            .groupby("channel")["amount"]
            .sum()
            .sort_values(ascending=False)
        )
        total = float(channel_totals.sum())
        colors = ("#5B4CE6", "#119DA4", "#2E86DE", "#E67E22", "#7A68EB")
        channels = [
            {
                "name": str(name),
                "amount": _format_eur(float(value)),
                "percent": round(float(value) / total * 100, 1) if total else 0,
                "color": colors[index % len(colors)],
            }
            for index, (name, value) in enumerate(channel_totals.items())
        ]

    total_revenue = float(amounts.sum()) if amount_column is not None else None
    return {
        "period": period_name,
        "total_revenue": _format_eur(total_revenue) if total_revenue is not None else "No detectado",
        "revenue_delta": revenue_delta,
        "unique_clients": int(df[client_column].nunique()) if client_column is not None else 0,
        "clients_delta": "—",
        "web_conversion": "—",
        "conversion_delta": "—",
        "monthly_series": monthly_series,
        "channels": channels,
        "rows_count": int(len(df)),
        "duplicates": int(df.duplicated().sum()),
        "nulls_total": int(df.isnull().sum().sum()),
    }

def forecast_dataset_revenue(file_path: str) -> Dict[str, Any] | None:
    df = read_dataset(file_path)
    amount_column = _column_containing(df.columns, ("importe", "revenue", "amount", "venta", "total"))
    date_column = _column_containing(df.columns, ("fecha", "date"))
    if amount_column is None or date_column is None:
        return None

    amounts = df[amount_column].map(_parse_localized_amount)
    dates = _parse_dates(df[date_column])
    monthly = (
        pd.DataFrame({"date": dates, "amount": amounts})
        .dropna()
        .groupby(dates.dt.to_period("M"))["amount"]
        .sum()
        .sort_index()
    )
    if len(monthly) < 2:
        return None

    forecast = forecast_next_month(monthly.astype(float).tolist())
    next_month = (pd.Period(monthly.index[-1]) + 1).month
    month_names = (
        "enero", "febrero", "marzo", "abril", "mayo", "junio",
        "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre",
    )
    previous_value = float(monthly.iloc[-1])
    delta_percent = (
        (forecast["predicted_revenue"] - previous_value) / previous_value * 100
        if previous_value
        else 0
    )

    return {
        "month": month_names[next_month - 1].capitalize(),
        "amount": _format_eur(forecast["predicted_revenue"]),
        "delta": f"{delta_percent:+.1f}% frente al último mes",
        "interval": f"{_format_eur(forecast['confidence_low'])} – {_format_eur(forecast['confidence_high'])}",
        "model_raw": forecast,
    }