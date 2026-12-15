from spidder.testing import click, fill, mock_fetch, render, submit

from sending import Todos

PLANTS = {"id": 1, "text": "Water the plants", "done": False}
MILK = {"id": 2, "text": "Buy milk", "done": False}


def test_shows_what_the_server_has():
    mock_fetch("/learn-api/todos", json=[PLANTS])
    screen = render(Todos())
    assert screen.find(role="listitem").find(text="Water the plants").tag == "span"


def test_adds_a_todo():
    mock_fetch("/learn-api/todos", json=[PLANTS])
    added = mock_fetch("/learn-api/todos", method="POST", json=MILK)
    screen = render(Todos())
    # After saving, the app fetches the list again: this answers that.
    mock_fetch("/learn-api/todos", json=[PLANTS, MILK])
    fill(screen.find(role="textbox"), "Buy milk")
    submit(screen.find(role="textbox"))
    assert added.requests[0].json == {"text": "Buy milk"}
    assert len(screen.find_all(role="listitem")) == 2
    assert screen.find(role="textbox").value == ""


def test_deletes_a_todo():
    mock_fetch("/learn-api/todos", json=[PLANTS])
    deleted = mock_fetch("/learn-api/todos/1", method="DELETE", status=204)
    screen = render(Todos())
    mock_fetch("/learn-api/todos", json=[])
    click(screen.find(role="button", name="Delete"))
    assert len(deleted.requests) == 1
    assert screen.has(text="Nothing to do.")


def test_says_when_loading_fails():
    mock_fetch("/learn-api/todos", status=500)
    screen = render(Todos())
    assert screen.has(text="Could not load: 500 Internal Server Error")
