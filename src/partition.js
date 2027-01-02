import roundNode from "./treemap/round.js";
import treemapDice from "./treemap/dice.js";

export default function() {
  var dx = 1,
      dy = 1,
      paddingInner = 0,
      paddingOuter = 0,
      round = false;

  function partition(root) {
    // Each node loses the inner padding on its right and bottom edges.
    var n = root.height + 1,
        offset = paddingOuter - paddingInner,
        height = dy - 2 * offset;
    root.x0 =
    root.y0 = paddingOuter;
    root.x1 = dx - offset;
    root.y1 = offset + height / n;
    root.eachBefore(positionNode(height, n, offset));
    if (round) root.eachBefore(roundNode);
    return root;
  }

  function positionNode(dy, n, offset) {
    return function(node) {
      if (node.children) {
        treemapDice(node, node.x0, offset + dy * (node.depth + 1) / n, node.x1, offset + dy * (node.depth + 2) / n);
      }
      var x0 = node.x0,
          y0 = node.y0,
          x1 = node.x1 - paddingInner,
          y1 = node.y1 - paddingInner;
      if (x1 < x0) x0 = x1 = (x0 + x1) / 2;
      if (y1 < y0) y0 = y1 = (y0 + y1) / 2;
      node.x0 = x0;
      node.y0 = y0;
      node.x1 = x1;
      node.y1 = y1;
    };
  }

  partition.round = function(x) {
    return arguments.length ? (round = !!x, partition) : round;
  };

  partition.size = function(x) {
    return arguments.length ? (dx = +x[0], dy = +x[1], partition) : [dx, dy];
  };

  partition.padding = function(x) {
    return arguments.length ? (paddingInner = paddingOuter = +x, partition) : paddingInner;
  };

  partition.paddingInner = function(x) {
    return arguments.length ? (paddingInner = +x, partition) : paddingInner;
  };

  partition.paddingOuter = function(x) {
    return arguments.length ? (paddingOuter = +x, partition) : paddingOuter;
  };

  return partition;
}
