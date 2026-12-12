import assert from "node:assert/strict";
import {it} from "vitest";
import {cluster, hierarchy} from "d3-hierarchy";

it("cluster centers a single node when the separation from itself is zero", () => {
  const root = hierarchy({});
  cluster().size([100, 30]).separation((a, b) => a === b ? 0 : 1)(root);
  assert.deepEqual([root.x, root.y], [50, 0]);
});

it("cluster centers leaves when their horizontal separation is zero", () => {
  const root = hierarchy({children: [{}, {}]});
  cluster().size([100, 30]).separation(() => 0)(root);
  assert.deepEqual(root.descendants().map(node => [node.x, node.y]), [[50, 0], [50, 30], [50, 30]]);
});
