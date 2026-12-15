"""The shop's shared state: one cart, for every component that imports it."""

from spidder import state

cart, set_cart = state([])
