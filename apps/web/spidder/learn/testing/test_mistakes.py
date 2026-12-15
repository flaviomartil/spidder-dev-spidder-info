"""Tests that fail on purpose: the chapter shows what each one prints."""

from spidder.testing import click, render

from counter import Counter
from sending import Todos
from todos import Todos as Tasks


def test_off_by_one():
    screen = render(Counter())
    button = screen.find(role="button", name="Click me")
    click(button)
    click(button)
    screen.find(text="Clicks: 3")


def test_too_many():
    screen = render(Counter())
    screen.find(css="p")


def test_placeholder():
    screen = render(Tasks())
    screen.find(label="Add a task")


def test_no_mock():
    screen = render(Todos())
