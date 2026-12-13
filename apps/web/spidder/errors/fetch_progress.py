from spidder import component, fetch, p


@component
def Photos():
    photos, loading, error, reload, progress = fetch("/api/photos")
    return p(f"{progress}%")
