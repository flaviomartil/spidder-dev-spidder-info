from spidder import component, div
from spidder.ui import Spinner, Stack


@component
def SpinnerDemo():
    return div(
        className="flex flex-col items-center gap-6",
        children=[
            Stack(
                horizontal=True,
                gap="lg",
                children=[Spinner(size="sm"), Spinner(), Spinner("Saving", size="lg"), Spinner("")],
            ),
            Stack(
                horizontal=True,
                gap="lg",
                children=[
                    Spinner(variant="dots", size="sm"),
                    Spinner("Thinking", variant="dots"),
                    Spinner("", variant="dots", size="lg"),
                ],
            ),
        ],
    )
