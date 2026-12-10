from spidder import component, div
from ui import Badge

@component
def App():
    return div(Badge(lable="x"))
