from spidder import component, state, div, p, button


@component
def Counter():
    count, set_count = state(0)

    return div(
        className="flex flex-col items-center gap-5",
        children=[
            p(f"Clicks: {count}", className="font-mono text-4xl font-semibold"),
            div(
                className="flex gap-2",
                children=[
                    button(
                        "+1",
                        className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-500",
                        on_click=lambda: set_count(count + 1),
                    ),
                    button(
                        "Reset",
                        className="rounded-lg border border-white/15 px-4 py-2 text-sm text-zinc-300 hover:border-white/30",
                        on_click=lambda: set_count(0),
                    ),
                ],
            ),
        ],
    )
