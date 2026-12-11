from spidder import component, state, p


@component
def Cart():
    items, set_items = state([4.5, 3.25])
    tax = total * 0.2
    total = sum(items)
    return p(f"{total} + {tax}")
