import sqlite3

from fastapi import APIRouter, HTTPException, Request, Response, status
from app.auth_store import authenticate, create_account, create_session, get_user_for_token, revoke_session
from app.schemas.schemas import AuthResponse, AuthUserResponse, LoginRequest, RecoverRequest, RegisterRequest

router = APIRouter()


def _auth_response(user: sqlite3.Row) -> AuthResponse:
    return AuthResponse(
        user=AuthUserResponse(
            name=str(user["full_name"]),
            email=str(user["email"]),
            role="Analista",
        )
    )


@router.post("/login", response_model=AuthResponse)
def login(payload: LoginRequest, response: Response):
    user = authenticate(str(payload.email), payload.password)
    if user is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Correo electrónico o contraseña incorrectos.",
        )
    token = create_session(user["id"])
    response.set_cookie(
        key="dv_session",
        value=token,
        httponly=True,
        secure=False,
        samesite="lax",
        path="/",
        max_age=60 * 60 * 24 * 30 if payload.remember else None,
    )
    return _auth_response(user)


@router.post("/register", response_model=AuthResponse, status_code=status.HTTP_201_CREATED)
def register(payload: RegisterRequest, response: Response):
    user = create_account(payload.full_name, str(payload.email), payload.password)
    if user is None:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Ya existe una cuenta con ese correo electrónico.",
        )
    token = create_session(user["id"])
    response.set_cookie(
        key="dv_session",
        value=token,
        httponly=True,
        secure=False,
        samesite="lax",
        path="/",
        max_age=60 * 60 * 24 * 30,
    )
    return _auth_response(user)


@router.get("/me", response_model=AuthUserResponse)
def get_current_session(request: Request):
    token = request.cookies.get("dv_session")
    user = get_user_for_token(token) if token else None
    if user is None:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Sesión no válida.")
    return {"name": user["full_name"], "email": user["email"], "role": "Analista"}


@router.post("/logout", status_code=status.HTTP_204_NO_CONTENT)
def logout(request: Request, response: Response):
    token = request.cookies.get("dv_session")
    if token:
        revoke_session(token)
    response.delete_cookie("dv_session", path="/", httponly=True, samesite="lax")

@router.post("/recover")
def recover_password(payload: RecoverRequest):
    raise HTTPException(
        status_code=status.HTTP_501_NOT_IMPLEMENTED,
        detail=f"La recuperación para {payload.email} todavía no está habilitada.",
    )
