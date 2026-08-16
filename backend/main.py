from dotenv import load_dotenv

load_dotenv()

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from llm_service import generate_schema, modify_schema
from models import AppSchema, GenerateRequest, ModifyRequest

app = FastAPI(title="AI Internal App Builder")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health")
def health():
    return {"ok": True}


@app.post("/api/generate")
def generate(req: GenerateRequest):
    try:
        schema = generate_schema(req.prompt)
    except Exception as e:  # noqa: BLE001 - surface model/parse errors to the UI
        raise HTTPException(status_code=422, detail=str(e)) from e
    return {"schema": schema.model_dump()}


@app.post("/api/modify")
def modify(req: ModifyRequest):
    try:
        schema = modify_schema(req.schema_, req.instruction)
    except Exception as e:  # noqa: BLE001
        raise HTTPException(status_code=422, detail=str(e)) from e
    return {"schema": schema.model_dump()}
