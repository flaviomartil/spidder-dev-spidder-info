from spidder import component, state, input


@component
def NameBox():
    name, set_name = state("")
    return input(on_input=lambda event: set_name(event))
