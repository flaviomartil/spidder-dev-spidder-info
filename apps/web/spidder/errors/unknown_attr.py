from spidder import component, div


@component
def Greeting():
    return div("Hi", title="Greeting")
