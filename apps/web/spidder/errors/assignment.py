from spidder import component, state, p


@component
def Counter():
    count, set_count = state(0)
    doubled = count + count
    return p(f"Doubled: {doubled}")
