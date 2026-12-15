from spidder import button, component, div, p, state


def with_total(numbers):
    numbers.append(sum(numbers))
    return numbers


@component
def Totals():
    numbers, set_numbers = state([1, 2, 3])
    return div(
        p(str(with_total(numbers))),
        button("Add", on_click=lambda: set_numbers(numbers + [4])),
    )
