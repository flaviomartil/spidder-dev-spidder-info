from spidder import component, state, p


@component
def Name():
    name, set_name = state("Ada Lovelace")
    first, last = name.split()
    return p(f"{last}, {first}")
