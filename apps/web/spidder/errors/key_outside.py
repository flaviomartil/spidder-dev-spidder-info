from spidder import component, state, div, p


@component
def Note():
    return div(p("x", key="a"))
