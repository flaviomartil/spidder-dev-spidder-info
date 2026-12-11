from spidder import component, div, p
from spidder.ui import Badge, Button, Card, Stack


@component
def CardDemo():
    return div(
        className="w-[24rem] max-w-full",
        children=[
            Card(
                "Starter plan",
                description="For side projects and trying things out.",
                children=Stack(
                    gap="sm",
                    children=[
                        Badge("Current plan", tone="green"),
                        p("3 projects · 1 GB storage", className="text-sm text-slate-700"),
                        Button("Upgrade", variant="secondary"),
                    ],
                ),
            ),
        ],
    )
