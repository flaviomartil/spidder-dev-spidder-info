from spidder import component, state, div, p, button


@component
def Counter():
    count, set_count = state(0)

    return div(
        className="flex flex-col items-center gap-6",
        children=[
            # The only value that changes, so the only node written.
            p(
                f"Clicks: {count}",
                className="sp-live-value font-mono text-5xl font-semibold",
            ),
            div(
                className="flex gap-2",
                children=[
                    button(
                        "Increment",
                        className="sp-live-btn sp-live-btn-primary",
                        on_click=lambda: set_count(count + 1),
                    ),
                    button(
                        "Reset",
                        className="sp-live-btn",
                        on_click=lambda: set_count(0),
                    ),
                ],
            ),
        ],
    )
