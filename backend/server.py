from fastapi import FastAPI, APIRouter, HTTPException, Depends
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field
from typing import List, Optional
import uuid
from datetime import datetime, timedelta
import jwt
import hashlib
import random
import string


ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app without a prefix
app = FastAPI(title="Active Directory Manager API")

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Security
security = HTTPBearer()
SECRET_KEY = os.environ.get('SECRET_KEY', 'your-secret-key-change-this-in-production')

# Auth Models
class LoginRequest(BaseModel):
    username: str
    password: str
    domain: str
    server: Optional[str] = None

class LoginResponse(BaseModel):
    token: str
    user: dict
    domainInfo: dict

class User(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    username: str
    displayName: Optional[str] = None
    email: Optional[str] = None
    department: Optional[str] = None
    enabled: bool = True
    lastLogin: Optional[datetime] = None
    createdDate: datetime = Field(default_factory=datetime.utcnow)

class Group(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    description: Optional[str] = None
    type: str = "security"  # security or distribution
    memberCount: int = 0
    createdDate: datetime = Field(default_factory=datetime.utcnow)

# Helper functions
def create_jwt_token(user_data: dict) -> str:
    payload = {
        "sub": user_data["username"],
        "user": user_data,
        "exp": datetime.utcnow() + timedelta(hours=8)
    }
    return jwt.encode(payload, SECRET_KEY, algorithm="HS256")

def verify_jwt_token(token: str) -> dict:
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=["HS256"])
        return payload
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expiré")
    except jwt.JWTError:
        raise HTTPException(status_code=401, detail="Token invalide")

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    token = credentials.credentials
    payload = verify_jwt_token(token)
    return payload["user"]

# Simulation des données AD (en attendant l'intégration réelle)
def generate_mock_users():
    users = []
    departments = ["IT", "Marketing", "Sales", "HR", "Finance"]
    
    for i in range(1, 21):  # 20 utilisateurs de test
        user = {
            "id": str(uuid.uuid4()),
            "username": f"user{i:02d}",
            "displayName": f"Utilisateur {i:02d}",
            "email": f"user{i:02d}@example.com",
            "department": random.choice(departments),
            "enabled": random.choice([True, True, True, False]),  # 75% actifs
            "lastLogin": datetime.utcnow() - timedelta(days=random.randint(0, 30)),
            "createdDate": datetime.utcnow() - timedelta(days=random.randint(30, 365))
        }
        users.append(user)
    
    return users

def generate_mock_groups():
    groups = []
    group_names = [
        "Administrateurs", "Utilisateurs", "IT Support", "Marketing Team",
        "Sales Team", "HR Team", "Finance Team", "Managers", "Developers",
        "QA Team", "Design Team", "Customer Support"
    ]
    
    for name in group_names:
        group = {
            "id": str(uuid.uuid4()),
            "name": name,
            "description": f"Groupe {name}",
            "type": "security" if "Admin" in name or "IT" in name else "distribution",
            "memberCount": random.randint(2, 15),
            "createdDate": datetime.utcnow() - timedelta(days=random.randint(30, 365))
        }
        groups.append(group)
    
    return groups

# Auth Routes
@api_router.post("/auth/login", response_model=LoginResponse)
async def login(request: LoginRequest):
    # Simulation de l'authentification AD
    # Dans un vrai environnement, vous utiliseriez LDAP pour authentifier
    
    # Simple validation pour la démo
    if not request.username or not request.password or not request.domain:
        raise HTTPException(status_code=400, detail="Tous les champs sont requis")
    
    # Simuler une authentification réussie pour les utilisateurs de test
    if request.username in ["admin", "test"] and request.password == "password":
        user_data = {
            "username": request.username,
            "displayName": f"Administrateur {request.username.title()}",
            "email": f"{request.username}@{request.domain}",
            "title": "Administrateur AD",
            "domain": request.domain
        }
        
        domain_info = {
            "domain": request.domain,
            "server": request.server or f"dc.{request.domain}",
            "baseDN": f"DC={request.domain.replace('.', ',DC=')}",
            "connected": True
        }
        
        token = create_jwt_token(user_data)
        
        return LoginResponse(
            token=token,
            user=user_data,
            domainInfo=domain_info
        )
    
    # Simuler une erreur d'authentification
    raise HTTPException(status_code=401, detail="Identifiants invalides ou domaine inaccessible")

@api_router.get("/auth/validate")
async def validate_token(current_user: dict = Depends(get_current_user)):
    domain_info = {
        "domain": current_user.get("domain", "example.com"),
        "server": f"dc.{current_user.get('domain', 'example.com')}",
        "baseDN": f"DC={current_user.get('domain', 'example.com').replace('.', ',DC=')}",
        "connected": True
    }
    
    return {
        "user": current_user,
        "domainInfo": domain_info
    }

# Users Routes
@api_router.get("/users")
async def get_users(current_user: dict = Depends(get_current_user)):
    # Retourner des utilisateurs simulés
    # Dans un vrai environnement, vous utiliseriez LDAP pour récupérer les utilisateurs
    
    users = generate_mock_users()
    return users

@api_router.post("/users")
async def create_user(user: User, current_user: dict = Depends(get_current_user)):
    # Simuler la création d'un utilisateur
    # Dans un vrai environnement, vous créeriez l'utilisateur dans AD via LDAP
    
    user_dict = user.dict()
    await db.users.insert_one(user_dict)
    return user

@api_router.put("/users/{user_id}")
async def update_user(user_id: str, user: User, current_user: dict = Depends(get_current_user)):
    # Simuler la mise à jour d'un utilisateur
    # Dans un vrai environnement, vous mettriez à jour l'utilisateur dans AD via LDAP
    
    user_dict = user.dict()
    await db.users.update_one({"id": user_id}, {"$set": user_dict})
    return user

@api_router.delete("/users/{user_id}")
async def delete_user(user_id: str, current_user: dict = Depends(get_current_user)):
    # Simuler la suppression d'un utilisateur
    # Dans un vrai environnement, vous supprimeriez l'utilisateur d'AD via LDAP
    
    await db.users.delete_one({"id": user_id})
    return {"message": "Utilisateur supprimé"}

# Groups Routes
@api_router.get("/groups")
async def get_groups(current_user: dict = Depends(get_current_user)):
    # Retourner des groupes simulés
    # Dans un vrai environnement, vous utiliseriez LDAP pour récupérer les groupes
    
    groups = generate_mock_groups()
    return groups

@api_router.post("/groups")
async def create_group(group: Group, current_user: dict = Depends(get_current_user)):
    # Simuler la création d'un groupe
    # Dans un vrai environnement, vous créeriez le groupe dans AD via LDAP
    
    group_dict = group.dict()
    await db.groups.insert_one(group_dict)
    return group

@api_router.put("/groups/{group_id}")
async def update_group(group_id: str, group: Group, current_user: dict = Depends(get_current_user)):
    # Simuler la mise à jour d'un groupe
    
    group_dict = group.dict()
    await db.groups.update_one({"id": group_id}, {"$set": group_dict})
    return group

@api_router.delete("/groups/{group_id}")
async def delete_group(group_id: str, current_user: dict = Depends(get_current_user)):
    # Simuler la suppression d'un groupe
    
    await db.groups.delete_one({"id": group_id})
    return {"message": "Groupe supprimé"}

# Health check route
@api_router.get("/")
async def root():
    return {
        "message": "Active Directory Manager API", 
        "version": "1.0.0",
        "status": "running"
    }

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
