from fastapi import APIRouter

router = APIRouter()
@router.get("/generate")
@router.post("/generate")
@router.put("/generate")
@router.delete("/generate")
async def generate():
    return {"message": "AI generate endpoint"}
    