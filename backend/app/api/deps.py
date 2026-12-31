import uuid
from typing import Annotated

import jwt
from fastapi import Cookie, Depends, Header, HTTPException
from sqlalchemy.orm import Session

from app.core.config import get_settings
from app.db.models import Member, User
from app.db.session import get_session

SessionDep = Annotated[Session, Depends(get_session)]


def current_user(session: SessionDep, token: Annotated[str | None, Cookie()] = None) -> User:
    try:
        payload = jwt.decode(token or "", get_settings().jwt_secret, algorithms=["HS256"])
        user = session.get(User, uuid.UUID(payload["sub"]))
    except (jwt.InvalidTokenError, KeyError, ValueError):
        user = None
    if user is None:
        raise HTTPException(401, "Please log in")
    return user


UserDep = Annotated[User, Depends(current_user)]


def require_member(session: Session, workspace_id: uuid.UUID, user: User) -> None:
    if session.get(Member, (workspace_id, user.id)) is None:
        raise HTTPException(404, "Not found")


def current_workspace(
    session: SessionDep, user: UserDep, x_workspace_id: Annotated[uuid.UUID, Header()]
) -> uuid.UUID:
    # the header only says which workspace; membership is checked here every time
    require_member(session, x_workspace_id, user)
    return x_workspace_id


WorkspaceDep = Annotated[uuid.UUID, Depends(current_workspace)]
