import assert from "node:assert";
import {it} from "vitest";
import {hierarchy, pack} from "d3-hierarchy";

it("pack centers zero-radius nodes when all leaf values are zero", () => {
  const layout = pack().size([200, 100]).padding(5);
  for (const data of [{}, {children: [{}, {children: [{}, {}]}]}]) {
    const root = layout(hierarchy(data).sum(() => 0));
    for (const node of root) {
      assert.deepStrictEqual([node.x, node.y, node.r], [100, 50, 0]);
    }
  }
});
