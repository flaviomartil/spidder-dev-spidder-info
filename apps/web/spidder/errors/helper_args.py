from spidder import component, state, p


def money(amount, places=2):
    return "$" + f"{round(amount, places):,.2f}"


@component
def Price():
    price, set_price = state(4.5)
    return p(money(price, 2, "USD"))
