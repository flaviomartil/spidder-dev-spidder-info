from spidder import component, span


@component
def Badge(label: str, tone: str = "slate"):
    return span(label)


@component
def App():
    return Badge(tone="green")
