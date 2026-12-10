from spidder import component, span

TONES = ["red", "green"]

@component
def Badge(label: str):
    return span(label)
