from spidder import component, span


@component
def Badge(label: str, *, large: bool = False):
    return span(label)


@component
def App():
    return Badge("New", True)
