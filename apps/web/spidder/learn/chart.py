from spidder import button, component, div, js, p, state


@js("./js/chart.js", name="drawBars")
def draw_bars(element, values: list): ...


@js("./js/clipboard.js", name="copyText")
def copy_text(text: str, report): ...


@component
def Chart():
    values, set_values = state([3, 7, 4])
    status, set_status = state("")
    return div(
        div(use=lambda el: draw_bars(el, values), className="chart h-32"),
        div(
            button("Add a bar", on_click=lambda: set_values(values + [len(values) % 9 + 2]),
                   className="add rounded bg-white/10 px-2 text-sm"),
            button("Remove one", disabled=len(values) <= 1, on_click=lambda: set_values(values[:-1]),
                   className="remove rounded bg-white/10 px-2 text-sm disabled:opacity-40"),
            button("Copy the numbers", on_click=lambda: copy_text(", ".join(map(str, values)), set_status),
                   className="copy rounded bg-white/10 px-2 text-sm"),
            className="flex gap-2",
        ),
        p(status, className="status text-sm text-silk-3"),
        className="space-y-3",
    )
