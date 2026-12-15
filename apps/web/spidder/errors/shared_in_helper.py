from spidder import component, p, state

cart, set_cart = state([])


def count_items():
    return len(cart)


@component
def Badge():
    return p(f"{count_items()} items")
