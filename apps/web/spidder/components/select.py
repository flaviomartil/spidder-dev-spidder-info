from spidder import component, state, div, p
from spidder.ui import Select


@component
def SelectDemo():
    size, set_size = state("Medium")

    return div(
        className="flex w-[18rem] max-w-full flex-col gap-3",
        children=[
            Select(size, ["Small", "Medium", "Large"], on_change=set_size, label="Size"),
            p(f"You picked {size}.", className="text-sm text-zinc-500"),
        ],
    )
