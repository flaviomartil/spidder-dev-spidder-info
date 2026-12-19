from spidder import component, unique_id, div, input


@component
def Field(name: str):
    return div(input(id=unique_id("field"), aria_label=name))
