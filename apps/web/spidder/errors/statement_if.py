from spidder import component, state, div, p


@component
def Panel():
    is_open, set_open = state(False)
    if is_open:
        return div(p("Open"))
    return div(p("Closed"))
