from spidder import component, state, unique_id, focus, div, button, input


@component
def Search():
    box = unique_id("search")
    open, set_open = state(False)
    return div(children=[
        button("Search", on_click=lambda: set_open(True)),
        input(id=box, aria_label="Search") if open else None,
        focus(box) if open else None,
    ])
