from fastapi import APIRouter, Depends, HTTPException, status

from app.chatbot.context import get_conversation_history, save_chat_message
from app.chatbot.engine import generate_chat_answer
from app.dataset_store import get_dataset
from app.dependencies import get_current_user
from app.schemas.schemas import AIQueryRequest
from app.services.data_processor import forecast_dataset_revenue

router = APIRouter()


@router.post("/ask")
async def ask_commercial_assistant(
    payload: AIQueryRequest,
    user: dict = Depends(get_current_user),
):
    dataset = get_dataset(payload.dataset_id, user["id"])
    if dataset is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="No se encontró el conjunto de datos.",
        )

    try:
        result = await generate_chat_answer(
            user_id=int(user["id"]),
            dataset=dataset,
            question=payload.question,
            conversation_id=payload.conversation_id,
        )
    except RuntimeError as exc:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=str(exc),
        ) from exc
    save_chat_message(
        conversation_id=result["conversation_id"],
        user_id=int(user["id"]),
        dataset_id=payload.dataset_id,
        role="user",
        content=payload.question,
    )
    save_chat_message(
        conversation_id=result["conversation_id"],
        user_id=int(user["id"]),
        dataset_id=payload.dataset_id,
        role="assistant",
        content=result["assistant_message"],
    )

    forecast = forecast_dataset_revenue(
        dataset["cleaned_path"] or dataset["original_path"]
    )
    result["forecast"] = forecast
    return result

