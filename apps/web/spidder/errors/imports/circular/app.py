from spidder import component, div
from b import B

@component
def A():
    return div(B())
