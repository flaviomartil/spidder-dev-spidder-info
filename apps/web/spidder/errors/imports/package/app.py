from spidder import component, div
from widgets import Badge

@component
def App():
    return div(Badge("x"))
