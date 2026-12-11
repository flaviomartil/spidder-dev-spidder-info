from spidder import component, state, div, h1, p


@component
def Page():
    title, set_title = state("Welcome")
    header = h1(title)
    return div(header, p("Hello"))
