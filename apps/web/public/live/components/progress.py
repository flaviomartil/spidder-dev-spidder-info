from spidder import component, state, div
from spidder.ui import Button, Progress, Stack


@component
def ProgressDemo():
    done, set_done = state(35)

    return div(
        className="flex w-[24rem] max-w-full flex-col gap-5",
        children=[
            Progress(done, label="Uploading photos", tone="green" if done >= 100 else "accent"),
            Progress(72),
            Stack(
                horizontal=True,
                gap="sm",
                children=[
                    Button("−10", variant="secondary", size="sm", on_click=lambda: set_done(max(done - 10, 0))),
                    Button("+10", variant="secondary", size="sm", on_click=lambda: set_done(min(done + 10, 100))),
                    Button("Finish", variant="soft", size="sm", on_click=lambda: set_done(100)),
                ],
            ),
        ],
    )
