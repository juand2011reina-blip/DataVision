import json
import os
from typing import Any

import httpx

from app.chatbot.context import get_conversation_history, new_conversation_id
from app.chatbot.prompt_builder import build_system_prompt
from app.services.data_processor import forecast_dataset_revenue


async def generate_chat_answer(
    *,
    user_id: int,
    dataset: dict[str, Any],
    question: str,
    conversation_id: str | None,
) -> dict[str, Any]:
    conversation_id = conversation_id or new_conversation_id()
    forecast = forecast_dataset_revenue(
        dataset["cleaned_path"] or dataset["original_path"]
    )
    history = get_conversation_history(
        conversation_id,
        user_id,
        dataset["id"],
    )

    provider = os.getenv("AI_PROVIDER", "ollama").strip().lower()
    model = os.getenv("AI_MODEL", "llama3.2").strip()
    system_prompt = build_system_prompt(dataset, forecast)
    messages = [{"role": "system", "content": system_prompt}]
    messages.extend(history)
    messages.append({"role": "user", "content": question})

    try:
        if provider == "ollama":
            base_url = os.getenv("OLLAMA_BASE_URL", "http://localhost:11434").rstrip("/")
            url = f"{base_url}/api/chat"
            payload = {"model": model, "messages": messages, "stream": False}
            async with httpx.AsyncClient(timeout=90) as client:
                response = await client.post(url, json=payload)
                response.raise_for_status()
                raw = response.json()["message"]["content"]
        else:
            api_key = os.getenv("AI_API_KEY", "")
            if not api_key:
                raise RuntimeError(
                    "Falta configurar AI_API_KEY en el archivo .env del backend."
                )
            base_url = os.getenv(
                "AI_BASE_URL",
                "https://openrouter.ai/api/v1",
            ).rstrip("/")
            url = f"{base_url}/chat/completions"
            headers = {
                "Authorization": f"Bearer {api_key}",
                "Content-Type": "application/json",
            }
            optional_site = os.getenv("OPENROUTER_APP_URL")
            optional_name = os.getenv("OPENROUTER_APP_NAME")
            if optional_site:
                headers["HTTP-Referer"] = optional_site
            if optional_name:
                headers["X-Title"] = optional_name
            payload = {
                "model": model,
                "messages": messages,
                "temperature": 0.2,
                "response_format": {"type": "json_object"},
            }
            async with httpx.AsyncClient(timeout=90) as client:
                response = await client.post(url, headers=headers, json=payload)
                response.raise_for_status()
                raw = response.json()["choices"][0]["message"]["content"]

        parsed = _parse_json_answer(raw)
    except httpx.HTTPStatusError as exc:
        raise RuntimeError(
            f"El proveedor de IA rechazó la consulta ({exc.response.status_code})."
        ) from exc
    except (httpx.RequestError, KeyError, json.JSONDecodeError) as exc:
        raise RuntimeError(
            "No se pudo conectar con el proveedor de IA. Revisa Ollama o la configuración API."
        ) from exc

    if not parsed:
        parsed = {
            "headline": f"Respuesta sobre {dataset['name']}",
            "summary": raw.strip()[:800],
            "points": [],
            "assistant_message": raw.strip()[:800],
        }

    parsed["conversation_id"] = conversation_id
    parsed["provider"] = provider
    parsed["model"] = model
    parsed.setdefault("points", [])
    parsed.setdefault("summary", parsed.get("assistant_message", ""))
    parsed.setdefault("headline", f"Respuesta sobre {dataset['name']}")
    parsed.setdefault("assistant_message", parsed["summary"])
    return parsed


def _parse_json_answer(raw: str) -> dict[str, Any] | None:
    text = raw.strip()
    if text.startswith("```"):
        text = text.strip("`")
        if text.lower().startswith("json"):
            text = text[4:].strip()
    try:
        value = json.loads(text)
    except json.JSONDecodeError:
        start = text.find("{")
        end = text.rfind("}")
        if start < 0 or end <= start:
            return None
        try:
            value = json.loads(text[start:end + 1])
        except json.JSONDecodeError:
            return None
    return value if isinstance(value, dict) else None
