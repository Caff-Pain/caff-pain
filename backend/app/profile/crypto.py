import json
from cryptography.fernet import Fernet
from app.core.config import settings


fernet = Fernet(settings.health_key)


# 건강 정보 암호화
def encrypt_health(data: dict) -> str:
    return fernet.encrypt(json.dumps(data).encode()).decode()


# 건강 정보 복호화
def decrypt_health(text: str) -> dict:
    return json.loads(fernet.decrypt(text.encode()))
