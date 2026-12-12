from spidder import component, div, p
from spidder.ui import Alert


@component
def AlertDemo():
    return div(
        className="flex w-[26rem] max-w-full flex-col gap-3",
        children=[
            Alert("Heads up", children=p("A new version is available.")),
            Alert("Saved", tone="success", children=p("Your changes are live.")),
            Alert("Storage almost full", tone="warning", children=p("You have used 90% of your space.")),
            Alert("Payment failed", tone="error", children=p("Check your card details.")),
        ],
    )
