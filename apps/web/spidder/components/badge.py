from spidder import component
from spidder.ui import Badge, Stack


@component
def BadgeDemo():
    return Stack(
        horizontal=True,
        gap="sm",
        children=[
            Badge("Draft"),
            Badge("Active", tone="green"),
            Badge("Pending", tone="amber"),
            Badge("Failed", tone="red"),
            Badge("New", tone="blue"),
        ],
    )
