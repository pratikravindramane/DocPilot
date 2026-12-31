from alembic import context
from sqlalchemy import create_engine

from app.core.config import get_settings
from app.db.models import Base
from app.db.session import sqlalchemy_url

engine = create_engine(sqlalchemy_url(get_settings().database_url))
with engine.connect() as connection:
    context.configure(connection=connection, target_metadata=Base.metadata)
    with context.begin_transaction():
        context.run_migrations()
