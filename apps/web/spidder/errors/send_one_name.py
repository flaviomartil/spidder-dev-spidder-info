from spidder import component, state, post, button


@component
def Save():
    save = post("/api/notes")
    return button("Save", on_click=lambda: save({"text": "hi"}))
