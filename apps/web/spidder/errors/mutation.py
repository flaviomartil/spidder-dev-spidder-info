from spidder import component, state, ul, li, button, div


@component
def Todos():
    todos, set_todos = state(["Write docs"])

    return div(
        button("Add", on_click=lambda: todos.append("Ship it")),
        ul([li(t) for t in todos]),
    )
