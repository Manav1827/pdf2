#socket.io
import socketio
from fastapi import FastAPI, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from pathlib import Path
import shutil, asyncio
from utils.pdf_utils import split_pdf_to_pages, extract_text_from_image, heuristics_from_text
from utils.gemini_utils import parse_page_with_gemini, genai
from pdf2image import convert_from_path

# ✅ Create Socket.IO server with improved stability
sio = socketio.AsyncServer(
    async_mode="asgi",
    cors_allowed_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173"
    ],
    ping_timeout=120,       # ⬆️ Allow 2 minutes for client response
    ping_interval=20,       # ⬆️ Send heartbeat every 20 seconds
    max_http_buffer_size=1e8,  # Allow large file transfers
    logger=True,
    engineio_logger=True
)

app = FastAPI()

socket_app = socketio.ASGIApp(
    sio,
    other_asgi_app=app,
    socketio_path="socket.io"
)

# CORS setup
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

TEMP_DIR = Path("./temp")
TEMP_DIR.mkdir(exist_ok=True)


# ---------------- SOCKET.IO EVENTS ----------------
@sio.event
async def connect(sid, environ):
    print(f"✅ Client connected: {sid}")
    await sio.emit("server_message", {"message": "Connected to PDF Extractor"}, to=sid)

@sio.event
async def disconnect(sid):
    print(f"❌ Client disconnected: {sid}")


async def send_progress(message: str):
    """Emit progress updates."""
    await sio.emit("progress", {"message": message})


async def send_page_data(data):
    """Emit page data to client."""
    await sio.emit("page_data", {"payload": data})


# ---------------- PDF EXTRACT ENDPOINT ----------------
@app.post("/extract")
async def extract_pdf(file: UploadFile = File(...)):
    """Process PDF page by page, keeping socket alive."""
    pdf_path = TEMP_DIR / file.filename
    with open(pdf_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)

    await send_progress("📂 PDF uploaded. Splitting pages...")

    page_files = split_pdf_to_pages(pdf_path, TEMP_DIR)

    for idx, page_file in enumerate(page_files):
        await send_progress(f"🔍 Processing page {idx + 1}/{len(page_files)}...")

        # 🔹 Wrap per-page parsing in asyncio to avoid blocking
        await asyncio.sleep(0.1)  # Let event loop breathe

        page_data = []
        structured = parse_page_with_gemini(page_file)

        if structured:
            for item in structured:
                item["Page"] = str(idx + 1)
            page_data = structured
        else:
            images = convert_from_path(str(page_file), dpi=300)
            raw_text = extract_text_from_image(
                images[0], genai.GenerativeModel("gemma-3-27b-it")
            ) if images else ""
            heur = heuristics_from_text(raw_text)
            heur["Page"] = str(idx + 1)
            page_data = [heur]

        await send_page_data(page_data)

        # 🔹 Emit heartbeat to keep socket alive
        await sio.emit("heartbeat", {"page": idx + 1})

    await send_progress("✅ Extraction complete!")
    return {"status": "done"}
