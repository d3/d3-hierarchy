import assert from "node:assert";
import {it} from "vitest";
import {hierarchy} from "d3-hierarchy";

it("d3.hierarchy(data, children) supports iterable children", () => {
  const root = hierarchy({id: "root", children: new Set([{id: "a"}, {id: "b", children: new Set([{id: "ba"}])}])});
  const a = root.children[0];
  const b = root.children[1];
  const ba = root.children[1].children[0];
  assert.deepStrictEqual(root.links(), [
    {source: root, target: a},
    {source: root, target: b},
    {source: b, target: ba}
  ]);
});

it("d3.hierarchy(data, children) ignores non-iterable children", () => {
  const root = hierarchy({id: "root", children: [{id: "a", children: null}, {id: "b", children: 42}]});
  const a = root.children[0];
  const b = root.children[1];
  assert.deepStrictEqual(root.links(), [
    {source: root, target: a},
    {source: root, target: b}
  ]);
});

it("d3.hierarchy(data, children) computes heights when the deepest child is between two leaves", () => {
  const root = hierarchy(10000, d => d ? [0, d - 1, 0] : null);
  root.eachBefore(node => assert.strictEqual(node.height, node.data));
});
