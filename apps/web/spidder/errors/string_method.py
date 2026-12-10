from spidder import component, state, input


@component
def Shout():
    text, set_text = state("")
    return input(value=text, on_input=lambda t: set_text(t.upper()))
