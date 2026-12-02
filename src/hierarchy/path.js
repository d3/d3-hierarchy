export default function(end) {
  if (this === end) return [this];
  var start = this.ancestors(),
      finish = end.ancestors(),
      ancestor = null;
  while (start.length && finish.length && start[start.length - 1] === finish[finish.length - 1]) {
    ancestor = start.pop();
    finish.pop();
  }
  start.push(ancestor);
  while (finish.length) start.push(finish.pop());
  return start;
}
