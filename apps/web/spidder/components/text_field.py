from spidder import component, state, div, p
from spidder.ui import TextField


@component
def TextFieldDemo():
    name, set_name = state("")
    email, set_email = state("")

    return div(
        className="flex w-[22rem] max-w-full flex-col gap-4",
        children=[
            TextField(name, on_input=lambda text: set_name(text), label="Name", placeholder="Ada Lovelace"),
            TextField(email, on_input=lambda text: set_email(text), label="Email", type="email", hint="We never share it."),
            p(f"Hello, {name}!" if name else "Type your name.", className="text-sm text-slate-500"),
        ],
    )
