from fastapi import FastAPI, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(title="Dissect API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def read_root():
    return {
        "status": "ok",
        "service": "dissect"
    }

@app.post("/upload")
async def upload_image(file: UploadFile = File(...)):
    return {
        "status": "received",
        "filename": file.filename,
        "content_type": file.content_type
    }
