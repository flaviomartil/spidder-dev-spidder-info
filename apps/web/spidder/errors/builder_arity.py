from typing import Callable
from spidder import component, Element, ul, li, span, button


@component
def Board(names: list, action: Callable[[str], Element] = None):
    return ul([li(action(name) or span(name) if action else span(name), key=name) for name in names])


@component
def App():
    return Board(["Ada", "Grace"], action=lambda name, index: button("Hi " + name))
