from spidder import component, state, ul, li, span


@component
def Row(item: str, show: bool):
    return span(item) if show else None


@component
def App():
    items, set_items = state(["a", "b"])
    return ul([Row(i, True, key=i) for i in items])
