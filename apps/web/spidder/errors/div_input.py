from spidder import component, state, div


@component
def Note():
    text, set_text = state("")
    return div(text, on_input=lambda t: set_text(t))
