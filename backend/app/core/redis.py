from functools import lru_cache

from fastapi import HTTPException
from redis import Redis

from app.core.config import get_settings


@lru_cache
def get_redis() -> Redis:
    return Redis.from_url(get_settings().redis_url)


def rate_limit(key: str, limit: int, seconds: int = 60) -> None:
    """Fixed window: at most `limit` calls per `seconds`."""
    pipe = get_redis().pipeline()
    pipe.set(f"rl:{key}", 0, ex=seconds, nx=True)
    pipe.incr(f"rl:{key}")
    if pipe.execute()[1] > limit:
        raise HTTPException(429, "Too many requests. Try again in a minute.")
