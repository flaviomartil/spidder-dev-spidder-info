from spidder import component, div, js


@js("chart.js")
def draw_chart(element, points: list): ...


@component
def Sales():
    return div(use=lambda el: draw_chart(el, [1, 2, 3]))
