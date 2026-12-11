from spidder import component, state, div, p
from spidder.ui import Button, Stack


@component
def ButtonDemo():
    clicks, set_clicks = state(0)

    return div(
        className="flex flex-col items-center gap-5",
        children=[
            Stack(
                horizontal=True,
                gap="sm",
                children=[
                    Button("Primary", on_click=lambda: set_clicks(clicks + 1)),
                    Button("Secondary", variant="secondary", on_click=lambda: set_clicks(clicks + 1)),
                    Button("Danger", variant="danger", on_click=lambda: set_clicks(clicks + 1)),
                    Button("Ghost", variant="ghost", on_click=lambda: set_clicks(clicks + 1)),
                ],
            ),
            Stack(
                horizontal=True,
                gap="sm",
                children=[
                    Button("Small", size="sm"),
                    Button("Medium"),
                    Button("Large", size="lg"),
                    Button("Disabled", disabled=True),
                ],
            ),
            p(f"Clicks: {clicks}", className="text-sm text-slate-500"),
        ],
    )
