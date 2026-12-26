from alembic import context
from app.auth import models as auth_models  # noqa: F401
from app.profile import models as profile_models  # noqa: F401
from app.core.db import Base, engine

with engine.connect() as connection:
    context.configure(connection=connection, target_metadata=Base.metadata)
    with context.begin_transaction():
        context.run_migrations()
