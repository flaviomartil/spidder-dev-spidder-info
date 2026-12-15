from spidder.testing import click, render

from counter import Counter


def test_counts_clicks():
    screen = render(Counter())
    button = screen.find(role="button", name="Click me")
    click(button)
    click(button)
    assert screen.has(text="Clicks: 2")


def test_says_when_to_stop():
    screen = render(Counter())
    for _ in range(5):
        click(screen.find(role="button", name="Click me"))
    assert screen.find(text="That's plenty.").tag == "p"
