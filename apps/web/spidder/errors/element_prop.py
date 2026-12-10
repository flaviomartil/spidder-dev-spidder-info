from spidder import component, div, p


@component
def Card(title: str, body: str):
    return div(p(title), p(body))


@component
def App():
    return Card("Welcome", body=p("Hello"))
