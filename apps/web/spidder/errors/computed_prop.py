from spidder import component, span


@component
def Badge(label: str):
    label = label.strip()
    return span(label)
