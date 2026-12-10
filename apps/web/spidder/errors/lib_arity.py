from spidder import component, state, div
from spidder.ui import TextField


@component
def App():
    name, set_name = state("")
    return div(TextField(name, on_input=lambda: set_name("Ada")))
