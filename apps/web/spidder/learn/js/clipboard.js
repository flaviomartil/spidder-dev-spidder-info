// Copies text, then says how it went through `report`: a spidder setter,
// called whenever the browser answers.
export function copyText(text, report) {
  if (!navigator.clipboard) {
    report("This page cannot reach the clipboard.");
    return;
  }
  navigator.clipboard.writeText(text).then(
    () => report(`Copied: ${text}`),
    () => report("The browser did not let the page copy."),
  );
}
