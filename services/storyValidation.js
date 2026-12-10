
export function validateStoryGraph(story, scenes, choices) {
  const details = {
    unreachable: [],
    deadEnds: [],
  };

  const sceneIds = new Set(scenes.map((scene) => scene.id));

  // Check that a starting scene exists and belongs to this story.
  if (!story.startSceneId || !sceneIds.has(story.startSceneId)) {
    return {
      valid: false,
      details,
      error: "The story must have a valid starting scene.",
    };
  }

  // Keep only choices connecting scenes within this story.
  const validChoices = choices.filter(
    (choice) =>
      sceneIds.has(choice.fromSceneId) &&
      sceneIds.has(choice.toSceneId)
  );

  // Check for non-ending scenes without outgoing choices.
  for (const scene of scenes) {
    const hasOutgoingChoice = validChoices.some(
      (choice) => choice.fromSceneId === scene.id
    );

    if (!scene.isEnding && !hasOutgoingChoice) {
      details.deadEnds.push({
        id: scene.id,
        title: scene.title,
      });
    }
  }

  // Build the story graph.
  const graph = new Map();

  for (const scene of scenes) {
    graph.set(scene.id, []);
  }

  for (const choice of validChoices) {
    graph.get(choice.fromSceneId).push(choice.toSceneId);
  }

  // Traverse the graph from the starting scene.
  const visited = new Set();
  const stack = [story.startSceneId];

  while (stack.length > 0) {
    const currentId = stack.pop();

    if (visited.has(currentId)) continue;

    visited.add(currentId);

    for (const nextId of graph.get(currentId) ?? []) {
      if (!visited.has(nextId)) {
        stack.push(nextId);
      }
    }
  }

  // Find unreachable scenes.
  for (const scene of scenes) {
    if (!visited.has(scene.id)) {
      details.unreachable.push({
        id: scene.id,
        title: scene.title,
      });
    }
  }

  return {
    valid:
      details.unreachable.length === 0 &&
      details.deadEnds.length === 0,
    details,
  };
}
