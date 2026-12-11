from spidder import component, state, div, p
from spidder.ui import Tabs


@component
def TabsDemo():
    tab, set_tab = state("Overview")

    return div(
        className="flex w-[24rem] max-w-full flex-col gap-4",
        children=[
            Tabs(["Overview", "Activity", "Settings"], selected=tab, on_select=lambda value: set_tab(value)),
            p("A summary of the project.", className="text-sm text-slate-700") if tab == "Overview" else None,
            p("Three commits today.", className="text-sm text-slate-700") if tab == "Activity" else None,
            p("Name, visibility and members.", className="text-sm text-slate-700") if tab == "Settings" else None,
        ],
    )
