from lib.store import cart, set_cart
from spidder import button, component, div, h3, li, p, span, state, ul

PRODUCTS = [
    {"id": 1, "name": "Tea", "price": 4.5},
    {"id": 2, "name": "Cake", "price": 3.25},
    {"id": 3, "name": "Jam", "price": 6.0},
]


def total(items):
    return sum([item["price"] for item in items])


@component
def Badge():
    return span(f"{len(cart)} in cart", className="badge rounded-full bg-venom/20 px-2 py-0.5 text-sm")


@component
def Header():
    return div(h3("Shop", className="font-semibold"), Badge(), className="flex items-center justify-between")


@component
def AddButton(product: dict):
    return button("Add", on_click=lambda: set_cart(cart + [product]),
                  className=f"add-{product['id']} rounded bg-white/10 px-2 text-sm")


@component
def Products():
    return ul([
        li(f"{product['name']} {product['price']:.2f} ", AddButton(product), key=product["id"],
           className="flex justify-between")
        for product in PRODUCTS
    ], className="space-y-1")


@component
def CartPanel():
    return div(
        p("Empty" if not cart else ", ".join([item["name"] for item in cart]), className="items"),
        p(f"Total {total(cart):.2f}", className="total"),
        button("Clear", on_click=lambda: set_cart([]), className="clear rounded bg-white/10 px-2 text-sm"),
        className="rounded border border-white/10 p-3",
    )


@component
def Shop():
    shown, set_shown = state(True)
    return div(
        Header(),
        Products(),
        button("Hide the cart" if shown else "Show the cart", on_click=lambda: set_shown(not shown),
               className="toggle text-sm underline"),
        CartPanel() if shown else None,
        className="space-y-3",
    )
