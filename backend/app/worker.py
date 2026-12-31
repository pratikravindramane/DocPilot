"""RQ worker running as a thread inside the API process, to fit in 512 MB."""
import threading

from rq import Queue, SimpleWorker
from rq.timeouts import TimerDeathPenalty

from app.core.redis import get_redis


class ThreadWorker(SimpleWorker):
    death_penalty_class = TimerDeathPenalty  # the default uses signals, main thread only

    def _install_signal_handlers(self) -> None:
        pass


def start_worker() -> None:
    worker = ThreadWorker([Queue(connection=get_redis())], connection=get_redis())
    threading.Thread(target=worker.work, daemon=True).start()
