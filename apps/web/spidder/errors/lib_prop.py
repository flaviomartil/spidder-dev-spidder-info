from spidder import component, state, div
from spidder.ui import Button


@component
def App():
    count, set_count = state(0)
    return div(Button("Add", on_click=lambda: set_count(count + 1), colour="red"))
