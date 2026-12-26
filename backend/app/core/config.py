from pydantic_settings import BaseSettings, SettingsConfigDict
from sqlalchemy import URL


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    # 프론트 주소
    frontend_url: str = "http://localhost:5173"

    # DB
    postgres_password: str
    postgres_user: str = "caffpain"
    postgres_db: str = "caffpain"
    postgres_host: str = "127.0.0.1"
    postgres_port: int = 5433

    # 카카오
    kakao_rest_api_key: str
    kakao_client_secret: str
    kakao_admin_key: str
    kakao_redirect_uri: str = "http://localhost:8000/auth/kakao/callback"

    # GenRank
    genrank_api_key: str

    # 비밀 키
    jwt_secret: str
    health_key: str

    @property
    def database_url(self) -> URL:
        return URL.create(
            "postgresql+psycopg",
            username=self.postgres_user,
            password=self.postgres_password,
            host=self.postgres_host,
            port=self.postgres_port,
            database=self.postgres_db,
        )


settings = Settings()