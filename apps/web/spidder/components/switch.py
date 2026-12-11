from spidder import component, state, div, span
from spidder.ui import Switch


@component
def SwitchDemo():
    dark, set_dark = state(False)

    return div(
        className="flex items-center gap-3",
        children=[
            Switch(dark, on_change=lambda value: set_dark(value), label="Dark mode"),
            span("Dark mode is on" if dark else "Dark mode is off", className="text-sm text-slate-700"),
        ],
    )
