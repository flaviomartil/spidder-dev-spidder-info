from spidder import component, state, span


@component
def Status():
    tone, set_tone = state("green")
    return span("Saved", className=f"rounded px-2 bg-{tone}-100 text-{tone}-800")
