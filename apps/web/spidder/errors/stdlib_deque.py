from collections import deque


def recent(items):
    last = deque(items, maxlen=3)
    return list(last)
