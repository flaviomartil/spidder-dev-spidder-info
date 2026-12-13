from spidder import component, state, input


@component
def Upload():
    name, set_name = state("")
    return input(type="file", value=name, on_change=lambda files: set_name(files[0]["name"]))
