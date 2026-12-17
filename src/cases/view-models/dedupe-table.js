export const NOT_ASSIGNED = "Not assigned";

export const toContainerCells = (cells) =>
  cells.map((items) => ({ component: "container", items }));
