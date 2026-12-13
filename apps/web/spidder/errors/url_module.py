import urllib.parse
from spidder import component, a


@component
def Link(name: str):
    return a(name, href="/people/" + urllib.parse.quote(name, safe=""))
