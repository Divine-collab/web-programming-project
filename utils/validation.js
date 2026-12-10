// Rule 1: Choices must connect scenes from the same story
export function isSameStory(fromScene, toScene) {
  return fromScene.storyId === toScene.storyId;
}

// Rule 2: A choice must originate from the current scene
export function isLegalMove(playthrough, choice) {
  return playthrough.currentSceneId === choice.fromSceneId;
}