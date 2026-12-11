from spidder import component
from spidder.ui import Spinner, Stack


@component
def SpinnerDemo():
    return Stack(
        horizontal=True,
        gap="lg",
        children=[Spinner(size="sm"), Spinner(), Spinner("Saving", size="lg"), Spinner("")],
    )
