from spidder import component, state, div
from spidder.ui import Button, Stack, Toast


@component
def ToastDemo():
    message, set_message = state("")
    tone, set_tone = state("info")

    return div(
        children=[
            Stack(
                horizontal=True,
                gap="sm",
                children=[
                    Button("Info", variant="secondary", on_click=lambda: (set_tone("info"), set_message("Link copied"))),
                    Button("Success", variant="secondary", on_click=lambda: (set_tone("success"), set_message("Saved"))),
                    Button("Error", variant="secondary", on_click=lambda: (set_tone("error"), set_message("Could not save"))),
                ],
            ),
            Toast(message, on_close=lambda: set_message(""), seconds=3, tone=tone) if message else None,
        ],
    )
