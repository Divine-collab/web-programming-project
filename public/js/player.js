const params = new URLSearchParams(window.location.search);

const storyId = Number(params.get("storyId"));
let playthroughId = Number(params.get("playthroughId"));

const storyTitle = document.querySelector("#story-title");
const sceneTitle = document.querySelector("#scene-title");
const sceneBody = document.querySelector("#scene-body");
const choiceList = document.querySelector("#choice-list");
const playerStatus = document.querySelector("#player-status");
const endingMessage = document.querySelector("#ending-message");

function showStatus(message) {
  playerStatus.textContent = message;
}

async function fetchJSON(url, options = {}) {
  const response = await fetch(url, {
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
    ...options,
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || "Something went wrong.");
  }

  return data;
}

// Start a new playthrough or restore an existing one.
async function initialisePlayer() {
  try {
    if (!Number.isSafeInteger(storyId) || storyId <= 0) {
      throw new Error("Invalid story ID.");
    }

    const story = await fetchJSON(`/api/stories/${storyId}`);

    storyTitle.textContent = story.title;

    let playthrough;

    if (Number.isSafeInteger(playthroughId) && playthroughId > 0) {
      playthrough = await fetchJSON(`/api/plays/${playthroughId}`);

      if (playthrough.storyId !== storyId) {
        throw new Error("This playthrough does not belong to this story.");
      }
    } else {
      playthrough = await fetchJSON("/api/plays", {
        method: "POST",
        body: JSON.stringify({ storyId }),
      });

      playthroughId = playthrough.id;

      // Preserve the playthrough when the reader refreshes.
      params.set("playthroughId", playthroughId);
      window.history.replaceState(
        {},
        "",
        `${window.location.pathname}?${params.toString()}`
      );
    }

    renderScene(playthrough);
  } catch (error) {
    showStatus(error.message);
    sceneTitle.textContent = "Unable to load story";
    sceneBody.textContent = "Please return to the library and try again.";
  }
}

// Display the current scene and its available choices.
function renderScene(playthrough) {
  const scene = playthrough.currentScene;

  if (!scene) {
    showStatus("The current scene could not be found.");
    return;
  }

  sceneTitle.textContent = scene.title;
  sceneBody.textContent = scene.body;

  choiceList.replaceChildren();
  endingMessage.hidden = true;
  showStatus("");

  if (scene.isEnding || scene.outgoingChoices.length === 0) {
    endingMessage.hidden = false;
    return;
  }

  scene.outgoingChoices.forEach((choice) => {
    const button = document.createElement("button");

    button.type = "button";
    button.className = "choice-button";
    button.textContent = choice.label;
    button.addEventListener("click", () => makeChoice(choice.id));

    choiceList.appendChild(button);
  });
}

// Send the reader's choice to the backend.
async function makeChoice(choiceId) {
  const buttons = choiceList.querySelectorAll("button");

  buttons.forEach((button) => {
    button.disabled = true;
  });

  showStatus("Your story is unfolding...");

  try {
    const playthrough = await fetchJSON(
      `/api/plays/${playthroughId}/choices`,
      {
        method: "POST",
        body: JSON.stringify({ choiceId }),
      }
    );

    renderScene(playthrough);
  } catch (error) {
    showStatus(error.message);

    // Re-enable choices if the move failed.
    buttons.forEach((button) => {
      button.disabled = false;
    });
  }
}

initialisePlayer();