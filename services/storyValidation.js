function createError(message, status) {
  const error = new Error(message);
  error.status = status;
  return error;
}

/**
 * Validates the graph of scenes before a story can be published.
 *
 * Expected choice format:
 * {
 *   fromSceneId: number,
 *   toSceneId: number
 * }
 *
 * We will adapt the database query to Divine's actual Choice model
 * when that model is integrated.
 */
export function validateStoryGraph(story, scenes, choices) {
  const details = {
    unreachable: [],
    deadEnds: [],
  };

  if (!story.startSceneId) {
    return {
      valid: false,
      details: {
        ...details,
        error: "The story must have a starting scene.",
      },
    };
  }

  const sceneIds = new Set(scenes.map((scene) => scene.id));

  if (!sceneIds.has(story.startSceneId)) {
    return {
      valid: false,
      details: {
        ...details,
        error: "The starting scene must belong to this story.",
      },
    };
  }

  // Find scenes that are not endings and have no outgoing choices.
  for (const scene of scenes) {
    const hasOutgoingChoice = choices.some(
      (choice) => choice.fromSceneId === scene.id
    );

    if (!scene.isEnding && !hasOutgoingChoice) {
      details.deadEnds.push({
        id: scene.id,
        title: scene.title,
      });
    }
  }

  // Build a graph using only choices whose destination is in this story.
  const graph = new Map();

  for (const scene of scenes) {
    graph.set(scene.id, []);
  }

  for (const choice of choices) {
    if (
      graph.has(choice.fromSceneId) &&
      graph.has(choice.toSceneId)
    ) {
      graph.get(choice.fromSceneId).push(choice.toSceneId);
    }
  }

  // Traverse the graph starting from the story's starting scene.
  const visited = new Set();
  const stack = [story.startSceneId];

  while (stack.length > 0) {
    const currentId = stack.pop();

    if (visited.has(currentId)) {
      continue;
    }

    visited.add(currentId);

    for (const nextId of graph.get(currentId) ?? []) {
      if (!visited.has(nextId)) {
        stack.push(nextId);
      }
    }
  }

  // Any scene not visited is unreachable.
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