from spidder import component, state, every, p


@component
def Clock():
    seconds, set_seconds = state(0)
    every(lambda: set_seconds(seconds + 1))
    return p(f"{seconds}s")
