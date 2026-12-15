from spidder.testing import click, render

from habits import Habits, HabitRow

READING = {"id": 1, "name": "Read 10 pages", "streak": 4, "done": False}


def test_three_done_buttons():
    screen = render(Habits())
    click(screen.find(role="button", name="Done"))
