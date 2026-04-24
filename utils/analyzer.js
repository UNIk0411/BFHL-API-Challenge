function getConnectedComponents(nodes, graph) {
  const adj = new Map();
  for (let node of nodes) {
    adj.set(node, new Set());
  }

  for (let [parent, children] of graph) {
    for (let child of children) {
      adj.get(parent).add(child);
      adj.get(child).add(parent);
    }
  }

  const components = [];
  const visited = new Set();

  for (let node of nodes) {
    if (visited.has(node)) continue;

    const stack = [node];
    const component = new Set([node]);
    visited.add(node);

    while (stack.length) {
      const current = stack.pop();
      for (let neighbor of adj.get(current) || []) {
        if (!visited.has(neighbor)) {
          visited.add(neighbor);
          component.add(neighbor);
          stack.push(neighbor);
        }
      }
    }

    components.push(component);
  }

  return components;
}

function hasCycleInComponent(component, graph) {
  const visited = new Set();
  const stack = new Set();

  function dfs(node) {
    if (stack.has(node)) return true;
    if (visited.has(node)) return false;

    visited.add(node);
    stack.add(node);

    for (let child of graph.get(node) || []) {
      if (dfs(child)) return true;
    }

    stack.delete(node);
    return false;
  }

  for (let node of component) {
    if (!visited.has(node) && dfs(node)) return true;
  }

  return false;
}

function buildTree(node, graph, visited) {
  visited.add(node);
  const children = graph.get(node) || [];
  const tree = {};

  for (let child of children) {
    if (!visited.has(child)) {
      tree[child] = buildTree(child, graph, visited);
    }
  }

  return tree;
}

function getDepth(tree) {
  if (Object.keys(tree).length === 0) return 1;

  let max = 0;
  for (let key in tree) {
    max = Math.max(max, getDepth(tree[key]));
  }
  return max + 1;
}

function analyzeGraph(graph, childToParent, nodes) {
  const components = getConnectedComponents(nodes, graph);
  const hierarchies = [];
  let totalTrees = 0;
  let totalCycles = 0;
  let maxDepth = 0;
  let largestRoot = "";

  for (let component of components) {
    const roots = [...component].filter(node => !childToParent.has(node)).sort();
    const hasCycle = hasCycleInComponent(component, graph);

    if (hasCycle) {
      totalCycles++;
      const root = roots.length ? roots[0] : [...component].sort()[0];
      hierarchies.push({ root, tree: {}, has_cycle: true });
      continue;
    }

    for (let root of roots) {
      const tree = { [root]: buildTree(root, graph, new Set()) };
      const depth = getDepth(tree[root]);
      totalTrees++;

      if (
        depth > maxDepth ||
        (depth === maxDepth && (largestRoot === "" || root < largestRoot))
      ) {
        maxDepth = depth;
        largestRoot = root;
      }

      hierarchies.push({ root, tree, depth });
    }
  }

  hierarchies.sort((a, b) => a.root.localeCompare(b.root));

  return {
    hierarchies,
    summary: {
      total_trees: totalTrees,
      total_cycles: totalCycles,
      largest_tree_root: largestRoot
    }
  };
}

module.exports = { analyzeGraph };