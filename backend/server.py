from fastapi import FastAPI, APIRouter, HTTPException, Depends, UploadFile, File, Form, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from fastapi.responses import FileResponse, StreamingResponse
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict, EmailStr
from typing import List, Optional
import uuid
from datetime import datetime, timezone, timedelta
import jwt
from passlib.context import CryptContext
import aiofiles
import shutil

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# JWT Configuration
SECRET_KEY = os.environ.get('JWT_SECRET_KEY', 'your-secret-key-change-in-production')
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 60 * 24 * 7  # 7 days

# Password hashing
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

# Security
security = HTTPBearer()

# File upload settings
UPLOAD_DIR = ROOT_DIR / 'uploads'
UPLOAD_DIR.mkdir(exist_ok=True)
MAX_FILE_SIZE = 50 * 1024 * 1024  # 50MB
ALLOWED_EXTENSIONS = {'.pdf', '.xlsx', '.xls'}

# Create the main app
app = FastAPI()
api_router = APIRouter(prefix="/api")

# ==================== Models ====================

class User(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    email: EmailStr
    name: str
    password_hash: str
    assigned_power_stations: List[str] = []  # List of power station IDs
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class UserCreate(BaseModel):
    email: EmailStr
    name: str
    password: str
    assigned_power_stations: List[str] = []

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UserResponse(BaseModel):
    id: str
    email: str
    name: str
    assigned_power_stations: List[str]

class TokenResponse(BaseModel):
    access_token: str
    token_type: str
    user: UserResponse

class PowerStation(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    name: str
    abbreviation: str
    capacity: str
    description: str

class Folder(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    parent_id: Optional[str] = None
    power_station_id: Optional[str] = None
    type: str = "folder"
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    created_by: str

class Document(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    file_path: str
    file_type: str  # pdf, xlsx
    size: int  # in bytes
    folder_id: Optional[str] = None
    power_station_id: Optional[str] = None
    uploaded_by: str
    upload_date: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class FileSystemItemResponse(BaseModel):
    id: str
    name: str
    type: str  # folder, pdf, xlsx
    parent_id: Optional[str] = None
    upload_date: str
    size: Optional[str] = None
    author: Optional[str] = None

# ==================== Helper Functions ====================

def get_password_hash(password: str) -> str:
    return pwd_context.hash(password)

def verify_password(plain_password: str, hashed_password: str) -> bool:
    return pwd_context.verify(plain_password, hashed_password)

def create_access_token(data: dict) -> str:
    to_encode = data.copy()
    expire = datetime.now(timezone.utc) + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)) -> User:
    token = credentials.credentials
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        user_id: str = payload.get("sub")
        if user_id is None:
            raise HTTPException(status_code=401, detail="Invalid authentication credentials")
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token has expired")
    except jwt.JWTError:
        raise HTTPException(status_code=401, detail="Could not validate credentials")
    
    user_doc = await db.users.find_one({"id": user_id}, {"_id": 0})
    if user_doc is None:
        raise HTTPException(status_code=401, detail="User not found")
    
    return User(**user_doc)

def format_file_size(size_bytes: int) -> str:
    """Convert bytes to human readable format"""
    for unit in ['B', 'KB', 'MB', 'GB']:
        if size_bytes < 1024.0:
            return f"{size_bytes:.1f} {unit}"
        size_bytes /= 1024.0
    return f"{size_bytes:.1f} TB"

# ==================== Authentication Routes ====================

@api_router.post("/auth/register", response_model=TokenResponse)
async def register(user_data: UserCreate):
    # Check if user exists
    existing_user = await db.users.find_one({"email": user_data.email})
    if existing_user:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    # Create user
    user = User(
        email=user_data.email,
        name=user_data.name,
        password_hash=get_password_hash(user_data.password),
        assigned_power_stations=user_data.assigned_power_stations
    )
    
    user_dict = user.model_dump()
    user_dict['created_at'] = user_dict['created_at'].isoformat()
    await db.users.insert_one(user_dict)
    
    # Create token
    access_token = create_access_token(data={"sub": user.id})
    
    return TokenResponse(
        access_token=access_token,
        token_type="bearer",
        user=UserResponse(
            id=user.id,
            email=user.email,
            name=user.name,
            assigned_power_stations=user.assigned_power_stations
        )
    )

@api_router.post("/auth/login", response_model=TokenResponse)
async def login(credentials: UserLogin):
    user_doc = await db.users.find_one({"email": credentials.email}, {"_id": 0})
    if not user_doc:
        raise HTTPException(status_code=401, detail="Invalid email or password")
    
    user = User(**user_doc)
    if not verify_password(credentials.password, user.password_hash):
        raise HTTPException(status_code=401, detail="Invalid email or password")
    
    access_token = create_access_token(data={"sub": user.id})
    
    return TokenResponse(
        access_token=access_token,
        token_type="bearer",
        user=UserResponse(
            id=user.id,
            email=user.email,
            name=user.name,
            assigned_power_stations=user.assigned_power_stations
        )
    )

@api_router.get("/auth/me", response_model=UserResponse)
async def get_me(current_user: User = Depends(get_current_user)):
    return UserResponse(
        id=current_user.id,
        email=current_user.email,
        name=current_user.name,
        assigned_power_stations=current_user.assigned_power_stations
    )

# ==================== Power Stations Routes ====================

@api_router.get("/power-stations", response_model=List[PowerStation])
async def get_power_stations(current_user: User = Depends(get_current_user)):
    """Get power stations accessible by current user"""
    if not current_user.assigned_power_stations:
        return []
    
    power_stations = await db.power_stations.find(
        {"id": {"$in": current_user.assigned_power_stations}},
        {"_id": 0}
    ).to_list(100)
    
    return power_stations

# ==================== File System Routes ====================

@api_router.get("/filesystem", response_model=List[FileSystemItemResponse])
async def get_filesystem_items(
    parent_id: Optional[str] = None,
    power_station_id: Optional[str] = None,
    current_user: User = Depends(get_current_user)
):
    """Get folders and documents for a specific parent and power station"""
    
    # Check authorization
    if power_station_id and power_station_id not in current_user.assigned_power_stations:
        raise HTTPException(status_code=403, detail="Access denied to this power station")
    
    items = []
    
    # Get folders
    folder_filter = {"parent_id": parent_id}
    if power_station_id:
        folder_filter["power_station_id"] = power_station_id
    
    folders = await db.folders.find(folder_filter, {"_id": 0}).to_list(1000)
    for folder in folders:
        items.append(FileSystemItemResponse(
            id=folder["id"],
            name=folder["name"],
            type="folder",
            parent_id=folder.get("parent_id"),
            upload_date=folder.get("created_at", datetime.now(timezone.utc).isoformat()),
            author=folder.get("created_by", "Unknown")
        ))
    
    # Get documents
    doc_filter = {"folder_id": parent_id}
    if power_station_id:
        doc_filter["power_station_id"] = power_station_id
    
    documents = await db.documents.find(doc_filter, {"_id": 0}).to_list(1000)
    for doc in documents:
        items.append(FileSystemItemResponse(
            id=doc["id"],
            name=doc["name"],
            type=doc["file_type"],
            parent_id=doc.get("folder_id"),
            upload_date=doc.get("upload_date", datetime.now(timezone.utc).isoformat()),
            size=format_file_size(doc.get("size", 0)),
            author=doc.get("uploaded_by", "Unknown")
        ))
    
    return items

@api_router.post("/folders", response_model=Folder)
async def create_folder(
    name: str = Form(...),
    parent_id: Optional[str] = Form(None),
    power_station_id: Optional[str] = Form(None),
    current_user: User = Depends(get_current_user)
):
    """Create a new folder"""
    
    # Check authorization
    if power_station_id and power_station_id not in current_user.assigned_power_stations:
        raise HTTPException(status_code=403, detail="Access denied to this power station")
    
    folder = Folder(
        name=name,
        parent_id=parent_id,
        power_station_id=power_station_id,
        created_by=current_user.name
    )
    
    folder_dict = folder.model_dump()
    folder_dict['created_at'] = folder_dict['created_at'].isoformat()
    await db.folders.insert_one(folder_dict)
    
    return folder

@api_router.post("/documents/upload")
async def upload_document(
    file: UploadFile = File(...),
    folder_id: Optional[str] = Form(None),
    power_station_id: Optional[str] = Form(None),
    current_user: User = Depends(get_current_user)
):
    """Upload a document"""
    
    # Check authorization
    if power_station_id and power_station_id not in current_user.assigned_power_stations:
        raise HTTPException(status_code=403, detail="Access denied to this power station")
    
    # Validate file extension
    file_ext = Path(file.filename).suffix.lower()
    if file_ext not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=400,
            detail=f"File type not allowed. Only PDF and Excel files are supported."
        )
    
    # Read file content
    content = await file.read()
    file_size = len(content)
    
    # Check file size
    if file_size > MAX_FILE_SIZE:
        raise HTTPException(
            status_code=400,
            detail=f"File size exceeds maximum limit of 50MB"
        )
    
    # Create document
    doc_id = str(uuid.uuid4())
    file_type = 'pdf' if file_ext == '.pdf' else 'xlsx'
    
    # Save file
    safe_filename = f"{doc_id}{file_ext}"
    file_path = UPLOAD_DIR / safe_filename
    
    async with aiofiles.open(file_path, 'wb') as f:
        await f.write(content)
    
    # Create document record
    document = Document(
        id=doc_id,
        name=file.filename,
        file_path=str(file_path),
        file_type=file_type,
        size=file_size,
        folder_id=folder_id,
        power_station_id=power_station_id,
        uploaded_by=current_user.name
    )
    
    doc_dict = document.model_dump()
    doc_dict['upload_date'] = doc_dict['upload_date'].isoformat()
    await db.documents.insert_one(doc_dict)
    
    return {
        "id": document.id,
        "message": "File uploaded successfully",
        "filename": file.filename,
        "size": format_file_size(file_size)
    }

@api_router.get("/documents/{document_id}/view")
async def view_document(
    document_id: str,
    current_user: User = Depends(get_current_user)
):
    """View/preview a document (for PDFs)"""
    
    doc = await db.documents.find_one({"id": document_id}, {"_id": 0})
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")
    
    # Check authorization
    if doc.get("power_station_id") and doc["power_station_id"] not in current_user.assigned_power_stations:
        raise HTTPException(status_code=403, detail="Access denied")
    
    file_path = Path(doc["file_path"])
    if not file_path.exists():
        raise HTTPException(status_code=404, detail="File not found on server")
    
    return FileResponse(
        path=file_path,
        media_type="application/pdf" if doc["file_type"] == "pdf" else "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        filename=doc["name"]
    )

@api_router.get("/documents/{document_id}/download")
async def download_document(
    document_id: str,
    current_user: User = Depends(get_current_user)
):
    """Download a document"""
    
    doc = await db.documents.find_one({"id": document_id}, {"_id": 0})
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")
    
    # Check authorization
    if doc.get("power_station_id") and doc["power_station_id"] not in current_user.assigned_power_stations:
        raise HTTPException(status_code=403, detail="Access denied")
    
    file_path = Path(doc["file_path"])
    if not file_path.exists():
        raise HTTPException(status_code=404, detail="File not found on server")
    
    return FileResponse(
        path=file_path,
        media_type="application/octet-stream",
        filename=doc["name"],
        headers={"Content-Disposition": f"attachment; filename={doc['name']}"}
    )

@api_router.delete("/documents/{document_id}")
async def delete_document(
    document_id: str,
    current_user: User = Depends(get_current_user)
):
    """Delete a document"""
    
    doc = await db.documents.find_one({"id": document_id}, {"_id": 0})
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")
    
    # Check authorization
    if doc.get("power_station_id") and doc["power_station_id"] not in current_user.assigned_power_stations:
        raise HTTPException(status_code=403, detail="Access denied")
    
    # Delete file from filesystem
    file_path = Path(doc["file_path"])
    if file_path.exists():
        file_path.unlink()
    
    # Delete from database
    await db.documents.delete_one({"id": document_id})
    
    return {"message": "Document deleted successfully"}

# ==================== Health Check ====================

@api_router.get("/")
async def root():
    return {"message": "KPCL Document Management API", "status": "running"}

@api_router.get("/health")
async def health_check():
    return {"status": "healthy"}

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
