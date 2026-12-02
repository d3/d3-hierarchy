import assert from "node:assert";
import {it} from "vitest";
import {hierarchy} from "d3-hierarchy";

it("node.path(end) visits the lowest common ancestor once and descends to end in order", () => {
  const root = hierarchy({children: [{children: [{}, {children: [{}]}]}]});
  const parent = root.children[0];
  const [a, b] = parent.children;
  const c = b.children[0];
  assert.deepStrictEqual(a.path(c), [a, parent, b, c]);
  assert.deepStrictEqual(c.path(a), [c, b, parent, a]);
  assert.deepStrictEqual(root.path(c), [root, parent, b, c]);
  assert.deepStrictEqual(c.path(root), [c, b, parent, root]);
  assert.deepStrictEqual(c.path(c), [c]);
});
