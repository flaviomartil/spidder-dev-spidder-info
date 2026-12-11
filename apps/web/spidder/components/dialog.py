from spidder import component, state, div, p
from spidder.ui import Button, Dialog, Stack


@component
def DialogDemo():
    asking, set_asking = state(False)
    deleted, set_deleted = state(False)

    return div(
        className="flex flex-col items-center gap-3",
        children=[
            Button(
                "Delete project",
                variant="danger",
                icon="trash",
                on_click=lambda: set_asking(True),
            ),
            Button("Undo", variant="ghost", on_click=lambda: set_deleted(False)) if deleted else None,
            p(
                "The project is gone." if deleted else "Escape, the × or a click outside close it.",
                className="text-sm text-zinc-500",
            ),
            Dialog(
                "Delete this project?",
                description="Its 12 tasks go with it. This cannot be undone.",
                on_close=lambda: set_asking(False),
                size="sm",
                icon="trash",
                tone="danger",
                children=Stack(
                    horizontal=True,
                    justify="end",
                    gap="sm",
                    children=[
                        Button("Cancel", variant="secondary", on_click=lambda: set_asking(False)),
                        Button(
                            "Delete",
                            variant="danger",
                            on_click=lambda: (set_deleted(True), set_asking(False)),
                        ),
                    ],
                ),
            )
            if asking
            else None,
        ],
    )
