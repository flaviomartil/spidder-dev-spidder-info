from dataclasses import dataclass

from spidder import component, p, state


@dataclass
class Task:
    text: str
    done: bool = False


def finish(task):
    task.done = True
    return task


@component
def Tasks():
    task, set_task = state(Task("Write"))
    return p(str(finish(task)))
