from spidder import component, state, p


@component
def Counter():
    count, set_count = state(0)
    count = count + 1
    return p(f"Count: {count}")
