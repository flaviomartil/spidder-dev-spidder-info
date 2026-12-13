from spidder import component, state, div, p, label, input
from spidder.ui import FileThumbnail, Icon

# Files with no picture show a page with their extension. An image shows
# itself, but only a file the person picked can be shown, so choose some.
SAMPLES = [
    {"name": "Q3 report.pdf", "size": 1_240_000, "type": "application/pdf"},
    {"name": "budget.xlsx", "size": 86_000, "type": "application/vnd.ms-excel"},
    {"name": "photos.zip", "size": 48_200_000, "type": "application/zip"},
    {"name": "README", "size": 2_400, "type": "text/plain"},
]


def size_text(size):
    return f"{size} B" if size < 1000 else f"{size / 1000:.0f} KB" if size < 1_000_000 else f"{size / 1_000_000:.1f} MB"


@component
def FileThumbnailDemo():
    picked, set_picked = state([])
    files = list(picked) + SAMPLES

    return div(
        className="flex w-[34rem] max-w-full flex-col gap-6 text-zinc-900",
        children=[
            div(
                className="flex items-center justify-between gap-4",
                children=[
                    p("Choose some images to see them as thumbnails.", className="text-sm text-zinc-600"),
                    label(
                        className="inline-flex h-9 shrink-0 cursor-pointer items-center gap-2 rounded-lg bg-zinc-900 px-3.5 "
                        "text-sm font-medium text-white shadow-sm hover:bg-zinc-800 "
                        "focus-within:ring-2 focus-within:ring-zinc-900/30 focus-within:ring-offset-2",
                        children=[
                            Icon("upload", size="sm"),
                            "Choose files",
                            input(type="file", multiple=True, className="sr-only", on_change=lambda chosen: set_picked(chosen)),
                        ],
                    ),
                ],
            ),
            div(
                className="flex flex-col gap-2",
                children=[
                    p('size="md", for a row', className="font-mono text-xs text-zinc-500"),
                    div(
                        className="divide-y divide-zinc-100 rounded-xl bg-white shadow-sm ring-1 ring-zinc-950/5",
                        children=[
                            div(
                                key=f"{file['name']}/{file['size']}",
                                className="flex items-center gap-3 px-3 py-2.5",
                                children=[
                                    FileThumbnail(file),
                                    div(
                                        className="min-w-0 flex-1",
                                        children=[
                                            p(file["name"], className="truncate text-sm font-medium"),
                                            p(size_text(file["size"]), className="text-xs text-zinc-500"),
                                        ],
                                    ),
                                ],
                            )
                            for file in files
                        ],
                    ),
                ],
            ),
            div(
                className="flex flex-col gap-2",
                children=[
                    p('size="fill", for a tile', className="font-mono text-xs text-zinc-500"),
                    div(
                        className="grid grid-cols-3 gap-3 sm:grid-cols-4",
                        children=[
                            div(
                                key=f"{file['name']}/{file['size']}",
                                className="aspect-square overflow-hidden rounded-xl shadow-sm",
                                children=[FileThumbnail(file, size="fill")],
                            )
                            for file in files
                        ],
                    ),
                ],
            ),
        ],
    )
