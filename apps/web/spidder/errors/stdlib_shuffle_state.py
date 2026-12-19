import random

from spidder import button, component, div, li, state, ul


@component
def Cards():
    cards, set_cards = state(["ace", "king", "queen", "jack"])
    return div(
        button("Shuffle", on_click=lambda: random.shuffle(cards)),
        ul([li(card, key=card) for card in cards]),
    )
