import assert from "node:assert";
import {it} from "vitest";
import {hierarchy, partition} from "d3-hierarchy";

function tree() {
  return hierarchy({children: [{}, {}]}).count();
}

function bounds(node) {
  return [node.x0, node.y0, node.x1, node.y1];
}

it("partition.paddingInner separates siblings and levels without adding a margin", () => {
  const layout = partition().size([100, 60]).paddingInner(4);
  const root = layout(tree());
  assert.deepStrictEqual(bounds(root), [0, 0, 100, 26]);
  assert.deepStrictEqual(root.children.map(bounds), [[0, 30, 48, 60], [52, 30, 100, 60]]);
});

it("partition.paddingOuter insets the layout without separating nodes", () => {
  const layout = partition().size([100, 60]).paddingOuter(6);
  const root = layout(tree());
  assert.deepStrictEqual(bounds(root), [6, 6, 94, 30]);
  assert.deepStrictEqual(root.children.map(bounds), [[6, 30, 50, 54], [50, 30, 94, 54]]);
});

it("partition.padding sets both gaps and retains the original coordinates", () => {
  const layout = partition().size([100, 60]).paddingInner(2).paddingOuter(6);
  assert.deepStrictEqual(layout(tree()).children.map(bounds), [[6, 30, 49, 54], [51, 30, 94, 54]]);
  assert.strictEqual(layout.padding(4), layout);
  assert.strictEqual(layout.padding(), 4);
  assert.strictEqual(layout.paddingInner(), 4);
  assert.strictEqual(layout.paddingOuter(), 4);
  assert.deepStrictEqual(layout(tree()).descendants().map(bounds), [[4, 4, 96, 26], [4, 30, 48, 56], [52, 30, 96, 56]]);
});
