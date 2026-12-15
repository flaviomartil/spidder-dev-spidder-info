// Bars for chart.py, drawn as an SVG in the element `use=` gives. It returns
// a function that takes the chart down, which spidder calls before drawing
// again and when the element leaves the page.
export function drawBars(element, values) {
  const width = 300;
  const height = 120;
  const step = width / values.length;
  const top = Math.max(...values, 1);
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", `0 0 ${width} ${height}`);
  svg.setAttribute("class", "h-full w-full");
  values.forEach((value, i) => {
    const bar = document.createElementNS(svg.namespaceURI, "rect");
    const barHeight = (value / top) * (height - 8);
    bar.setAttribute("x", String(i * step + 3));
    bar.setAttribute("y", String(height - barHeight));
    bar.setAttribute("width", String(step - 6));
    bar.setAttribute("height", String(barHeight));
    bar.setAttribute("rx", "3");
    bar.setAttribute("fill", "#e40c1c");
    svg.append(bar);
  });
  element.append(svg);
  return () => svg.remove();
}
