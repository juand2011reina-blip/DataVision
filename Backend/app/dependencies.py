from fastapi import HTTPException, Request, status

from app.auth_store import get_user_for_token


def get_current_user(request: Request) -> dict[str, int | str]:
    token = request.cookies.get("dv_session")
    user = get_user_for_token(token) if token else None
    if user is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Inicia sesión para continuar.",
        )
    return {
        "id": user["id"],
        "name": user["full_name"],
        "email": user["email"],
        "role": "Analista",
    }
