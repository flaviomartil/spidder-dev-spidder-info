from spidder import component, state, div, p
from spidder.ui import Select


@component
def SelectDemo():
    size, set_size = state("Medium")

    return div(
        className="flex w-[18rem] max-w-full flex-col gap-3",
        children=[
            Select(size, ["Small", "Medium", "Large"], on_change=lambda value: set_size(value), label="Size"),
            p(f"You picked {size}.", className="text-sm text-slate-500"),
        ],
    )
