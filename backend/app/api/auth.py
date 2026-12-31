import uuid
from datetime import UTC, datetime, timedelta

import jwt
from fastapi import APIRouter, HTTPException, Response
from pwdlib import PasswordHash
from pydantic import BaseModel, EmailStr, Field
from sqlalchemy import select

from app.api.deps import SessionDep, UserDep, require_member
from app.core.config import get_settings
from app.core.redis import rate_limit
from app.db.models import Member, User, Workspace

router = APIRouter()
hasher = PasswordHash.recommended()


class Credentials(BaseModel):
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)


class Signup(Credentials):
    code: str = ""


class Name(BaseModel):
    name: str = Field(min_length=1, max_length=100)


class Invite(BaseModel):
    email: EmailStr


def set_cookie(response: Response, user: User) -> None:
    settings = get_settings()
    expires = datetime.now(UTC) + timedelta(days=7)
    token = jwt.encode({"sub": str(user.id), "exp": expires}, settings.jwt_secret, algorithm="HS256")
    response.set_cookie(
        "token", token, httponly=True, samesite="lax",
        secure=settings.is_production, max_age=7 * 24 * 3600,
    )


def add_workspace(session, name: str, user: User) -> Workspace:
    workspace = Workspace(name=name, owner_id=user.id)
    session.add(workspace)
    session.flush()
    session.add(Member(workspace_id=workspace.id, user_id=user.id))
    return workspace


@router.post("/auth/signup", status_code=201)
def signup(body: Signup, response: Response, session: SessionDep) -> dict:
    rate_limit("signup", 10)
    print(f"Signup code: {body.code}, expected: {get_settings().signup_code}")
    if body.code != get_settings().signup_code:
        raise HTTPException(403, "Wrong invite code")
    email = body.email.lower()
    if session.scalar(select(User).where(User.email == email)):
        raise HTTPException(409, "Email already registered")
    user = User(email=email, password_hash=hasher.hash(body.password))
    session.add(user)
    session.flush()
    add_workspace(session, "My workspace", user)
    session.commit()
    set_cookie(response, user)
    return {"email": user.email}


@router.post("/auth/login")
def login(body: Credentials, response: Response, session: SessionDep) -> dict:
    email = body.email.lower()
    rate_limit(f"login:{email}", 5)
    user = session.scalar(select(User).where(User.email == email))
    if not user or not hasher.verify(body.password, user.password_hash):
        raise HTTPException(401, "Wrong email or password")
    set_cookie(response, user)
    return {"email": user.email}


@router.post("/auth/logout", status_code=204)
def logout(response: Response) -> None:
    response.delete_cookie("token")


@router.get("/workspaces")
def workspaces(session: SessionDep, user: UserDep) -> list[dict]:
    query = select(Workspace).join(Member).where(Member.user_id == user.id).order_by(Workspace.name)
    return [{"id": str(w.id), "name": w.name} for w in session.scalars(query)]


@router.post("/workspaces", status_code=201)
def create_workspace(body: Name, session: SessionDep, user: UserDep) -> dict:
    workspace = add_workspace(session, body.name, user)
    session.commit()
    return {"id": str(workspace.id), "name": workspace.name}


@router.post("/workspaces/{workspace_id}/members", status_code=204)
def add_member(workspace_id: uuid.UUID, body: Invite, session: SessionDep, user: UserDep) -> None:
    require_member(session, workspace_id, user)
    if session.get(Workspace, workspace_id).owner_id != user.id:
        raise HTTPException(403, "Only the owner can add members")
    other = session.scalar(select(User).where(User.email == body.email.lower()))
    if not other:
        raise HTTPException(404, "That person has to sign up first")
    session.merge(Member(workspace_id=workspace_id, user_id=other.id))
    session.commit()
