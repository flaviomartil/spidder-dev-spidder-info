from spidder import component, state, div, h1


@component
def Greeting():
    name, set_name = state("Ada")

    return div(
        h1("Hello, " + nmae),
    )
