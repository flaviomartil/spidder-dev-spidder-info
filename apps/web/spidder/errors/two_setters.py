from spidder import component, state, button


@component
def Reset():
    a, set_a = state(1)
    b, set_b = state(2)
    return button("Reset", on_click=lambda: (set_a(0), set_b(0)))
