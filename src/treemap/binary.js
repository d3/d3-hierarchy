export default function(parent, x0, y0, x1, y1) {
  var nodes = parent.children,
      i, n = nodes.length,
      sum, sums = new Array(n + 1);

  for (sums[0] = sum = i = 0; i < n; ++i) {
    sums[i + 1] = sum += nodes[i].value;
  }

  partition(0, n, parent.value, x0, y0, x1, y1);

  function partition(i, j, value, x0, y0, x1, y1) {
    while (i < j - 1) {
      var valueOffset = sums[i],
          valueTarget = (value / 2) + valueOffset,
          k = i + 1,
          hi = j - 1;

      while (k < hi) {
        var mid = k + hi >>> 1;
        if (sums[mid] < valueTarget) k = mid + 1;
        else hi = mid;
      }

      if ((valueTarget - sums[k - 1]) < (sums[k] - valueTarget) && i + 1 < k) --k;

      var valueLeft = sums[k] - valueOffset,
          valueRight = value - valueLeft;

      var horizontal = x1 - x0 > y1 - y0,
          a = horizontal ? x0 : y0,
          b = horizontal ? x1 : y1,
          split = value ? (a * valueRight + b * valueLeft) / value : b;

      // Recurse only on the smaller group to bound stack depth even for skewed splits.
      if (k - i < j - k) {
        partition(i, k, valueLeft, x0, y0, horizontal ? split : x1, horizontal ? y1 : split);
        if (horizontal) x0 = split;
        else y0 = split;
        i = k, value = valueRight;
      } else {
        partition(k, j, valueRight, horizontal ? split : x0, horizontal ? y0 : split, x1, y1);
        if (horizontal) x1 = split;
        else y1 = split;
        j = k, value = valueLeft;
      }
    }

    var node = nodes[i];
    node.x0 = x0, node.y0 = y0;
    node.x1 = x1, node.y1 = y1;
  }
}
