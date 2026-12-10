from spidder import component, div
from spidder.ui import Buton


@component
def App():
    return div(Buton("Save"))
