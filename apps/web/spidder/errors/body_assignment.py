from spidder import component, state, p


@component
def Total():
    price, set_price = state(4.5)
    qty, set_qty = state(2)
    total = price * qty
    return p(f"Total: {total}")
