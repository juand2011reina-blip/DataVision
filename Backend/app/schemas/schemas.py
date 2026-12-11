from pydantic import BaseModel, EmailStr, Field

class LoginRequest(BaseModel):
    email: EmailStr
    password: str = Field(min_length=1, max_length=128)
    remember: bool = False

class RegisterRequest(BaseModel):
    full_name: str = Field(min_length=2, max_length=120)
    email: EmailStr
    password: str = Field(min_length=12, max_length=128)

class RecoverRequest(BaseModel):
    email: EmailStr

class AuthUserResponse(BaseModel):
    name: str
    email: EmailStr
    role: str

class AuthResponse(BaseModel):
    user: AuthUserResponse

class CleanRuleRequest(BaseModel):
    dataset_id: str
    remove_duplicates: bool = True
    recover_channel: bool = True
    fill_region: bool = True
    normalize_formats: bool = True

class AIQueryRequest(BaseModel):
    dataset_id: str
    question: str = Field(min_length=1, max_length=2000)
    conversation_id: str | None = Field(default=None, max_length=128)