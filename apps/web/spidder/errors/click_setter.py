from spidder import component, state, button


@component
def Counter():
    count, set_count = state(0)
    return button("Reset", on_click=set_count)
