from spidder import component, state, div, p
from spidder.ui import TextField


@component
def TextFieldDemo():
    name, set_name = state("")
    email, set_email = state("")
    query, set_query = state("")

    return div(
        className="flex w-[22rem] max-w-full flex-col gap-4",
        children=[
            TextField(name, on_input=set_name, label="Name", placeholder="Ada Lovelace"),
            TextField(
                email,
                on_input=set_email,
                label="Email",
                type="email",
                icon="mail",
                hint="We never share it.",
                error="That doesn't look like an email address." if email and "@" not in email else "",
            ),
            TextField(query, on_input=set_query, placeholder="Search", icon="search"),
            p(f"Hello, {name}!" if name else "Type your name.", className="text-sm text-zinc-500"),
        ],
    )
