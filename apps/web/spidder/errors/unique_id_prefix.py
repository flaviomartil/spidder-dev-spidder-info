from spidder import component, unique_id, input


@component
def Field(name: str):
    field = unique_id(f"field-{name}")
    return input(id=field, aria_label=name)
