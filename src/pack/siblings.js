import array from "../array.js";
import lcg from "../lcg.js";
import {packEncloseRandom} from "./enclose.js";

function place(b, a, c) {
  var dx = b.x - a.x, x, a2,
      dy = b.y - a.y, y, b2,
      d2 = dx * dx + dy * dy;
  if (d2) {
    a2 = a.r + c.r, a2 *= a2;
    b2 = b.r + c.r, b2 *= b2;
    if (a2 > b2) {
      x = (d2 + b2 - a2) / (2 * d2);
      y = Math.sqrt(Math.max(0, b2 / d2 - x * x));
      c.x = b.x - x * dx - y * dy;
      c.y = b.y - x * dy + y * dx;
    } else {
      x = (d2 + a2 - b2) / (2 * d2);
      y = Math.sqrt(Math.max(0, a2 / d2 - x * x));
      c.x = a.x + x * dx - y * dy;
      c.y = a.y + x * dy + y * dx;
    }
  } else {
    c.x = a.x + c.r;
    c.y = a.y;
  }
}

function intersects(a, b) {
  var dr = a.r + b.r - 1e-6, dx = b.x - a.x, dy = b.y - a.y;
  return dr > 0 && dr * dr > dx * dx + dy * dy;
}

function score(a) {
  var b = a.next,
      ab = a.r + b.r,
      dx = (a.x * b.r + b.x * a.r) / ab,
      dy = (a.y * b.r + b.y * a.r) / ab;
  return dx * dx + dy * dy;
}

function Node(circle) {
  // The geometry stays fixed until the final translation.
  this.x = circle.x;
  this.y = circle.y;
  this.r = circle.r;
  this.score = NaN; // Score of the link to next.
  this.next = null;
  this.previous = null;
}

export function packSiblingsRandom(circles, random) {
  if (!(n = (circles = array(circles)).length)) return 0;

  var a, b, c, n, i;

  // Place the first circle.
  a = circles[0], a.x = 0, a.y = 0;
  if (!(n > 1)) return a.r;

  // Place the second circle.
  b = circles[1], a.x = -b.r, b.x = a.r, b.y = 0;
  if (!(n > 2)) return a.r + b.r;

  // Place the third circle.
  place(b, a, c = circles[2]);

  // For three circles this is already the front-chain order.
  c = packEncloseRandom(n === 3 ? [b, c, a] : packFront(circles, a, b, c), random);

  // Translate the circles to put the enclosing circle around the origin.
  for (i = 0; i < n; ++i) a = circles[i], a.x -= c.x, a.y -= c.y;

  return c.r;
}

function packFront(circles, a, b, c) {
  var n = circles.length, i, j, k, sj, sk;

  // Initialize the front-chain using the first three circles a, b and c.
  a = new Node(a), b = new Node(b), c = new Node(c);
  a.next = c.previous = b;
  b.next = a.previous = c;
  c.next = b.previous = a;
  b.score = score(b);
  c.score = score(c);

  // Attempt to place each remaining circle…
  pack: for (i = 3; i < n; ++i) {
    place(a, b, c = circles[i]);

    // Find the closest intersecting circle on the front-chain, if any.
    // “Closeness” is determined by linear distance along the front-chain.
    // “Ahead” or “behind” is likewise determined by linear distance.
    j = b.next, k = a.previous, sj = b.r, sk = a.r;

    // Along the way, find the best unchanged links on each side. Exclude
    // a → b even if the chain has shrunk to two circles. Keep the first
    // tie going forward and the last going backward to preserve chain order.
    var forward, backward, forwardScore = Infinity, backwardScore = Infinity;
    do {
      if (sj <= sk) {
        if (intersects(j, c)) {
          b = j, a.next = b, b.previous = a, --i;
          continue pack;
        }
        if (j.score < forwardScore && j !== a) forward = j, forwardScore = j.score;
        sj += j.r, j = j.next;
      } else {
        if (intersects(k, c)) {
          a = k, a.next = b, b.previous = a, --i;
          continue pack;
        }
        if (k.score <= backwardScore && k !== a) backward = k, backwardScore = k.score;
        sk += k.r, k = k.previous;
      }
    } while (j !== k.next);

    // Success! Insert the new circle c between a and b.
    c = new Node(c);
    c.previous = a, c.next = b, a.next = b.previous = c;
    a.score = score(a);
    c.score = score(c);

    // Choose the closest pair in chain order, starting at a. The link
    // c → b is eligible only on subsequent insertions.
    if (b.score < a.score) a = b;
    if (forwardScore < a.score) a = forward;
    if (backwardScore < a.score) a = backward;
    b = a.next;
  }

  var front = [b];
  c = b;
  while ((c = c.next) !== b) front.push(c);
  return front;
}

export default function(circles) {
  packSiblingsRandom(circles, lcg());
  return circles;
}
