
const params = new URLSearchParams(window.location.search);
const sceneId = params.get("id");

const sceneForm = document.querySelector("#scene-form");
const titleInput = document.querySelector("#scene-title");
const bodyInput = document.querySelector("#scene-body");
const endingInput = document.querySelector("#scene-ending");
const saveSceneButton = document.querySelector("#save-scene-button");

const choiceForm = document.querySelector("#choice-form");
const choiceLabelInput = document.querySelector("#choice-label");
const destinationSelect = document.querySelector("#choice-destination");
const createChoiceButton = document.querySelector("#create-choice-button");

const sceneStatus = document.querySelector("#scene-status");
const choiceStatus = document.querySelector("#choice-status");
const choiceList = document.querySelector("#choice-list");
const backToStory = document.querySelector("#back-to-story");
const bottomBackLink = document.querySelector("#back-to-story-bottom");

let currentScene = null;
let storyScenes = [];
let currentChoices = [];

function showMessage(element, message, type = "") {
  element.textContent = message;
  element.className = `status ${type}`;
}

function escapeHTML(value = "") {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;",
  })[character]);
}

async function request(url, options = {}) {
  const response = await fetch(url, options);

  if (response.status === 204) {
    if (!response.ok) {
      throw new Error("The request failed.");
    }
    return null;
  }

  const result = await response.json();

  if (!response.ok) {
    const error = new Error(result.error || "Something went wrong.");
    error.details = result.details;
    throw error;
  }

  return result;
}

function updateBackLinks() {
  if (!currentScene?.storyId) return;

  const storyUrl = `/story.html?id=${currentScene.storyId}`;

  if (backToStory) {
    backToStory.href = storyUrl;
  }

  if (bottomBackLink) {
    bottomBackLink.href = storyUrl;
  }
}

function renderDestinations() {
  const availableScenes = storyScenes.filter(
    (scene) => scene.id !== currentScene.id
  );

  destinationSelect.innerHTML = `
    <option value="">Choose a destination scene</option>
    ${availableScenes.map((scene) => `
      <option value="${scene.id}">
        ${escapeHTML(scene.title)}
      </option>
    `).join("")}
  `;

  createChoiceButton.disabled = availableScenes.length === 0;
}

function renderChoices() {
  if (currentChoices.length === 0) {
    choiceList.innerHTML =
      '<p class="empty-state">No choices yet. Add a destination for readers.</p>';
    return;
  }

  choiceList.innerHTML = currentChoices.map((choice) => {
    const destination = storyScenes.find(
      (scene) => scene.id === choice.toSceneId
    );

    return `
      <article class="story-card choice-card">
        <h3>${escapeHTML(choice.label)}</h3>
        <p>Leads to: ${escapeHTML(destination?.title || "Unknown scene")}</p>
        <div class="choice-actions">
          <button class="edit-choice-button" data-id="${choice.id}" type="button">
            Edit
          </button>
          <button class="delete-choice-button" data-id="${choice.id}" type="button">
            Delete
          </button>
        </div>
      </article>
    `;
  }).join("");

  choiceList.querySelectorAll(".edit-choice-button").forEach((button) => {
    button.addEventListener("click", () => editChoice(button.dataset.id));
  });

  choiceList.querySelectorAll(".delete-choice-button").forEach((button) => {
    button.addEventListener("click", () => deleteChoice(button.dataset.id));
  });
}

async function loadScene() {
  if (!sceneId || !/^\d+$/.test(sceneId) || Number(sceneId) <= 0) {
    showMessage(sceneStatus, "Invalid scene address.", "error");
    sceneForm.hidden = true;
    choiceForm.hidden = true;
    return;
  }

  showMessage(sceneStatus, "Loading scene...");

  try {
    currentScene = await request(`/api/scenes/${sceneId}`);

    if (!currentScene.storyId) {
      throw new Error("The scene does not contain its story information.");
    }

    updateBackLinks();

    titleInput.value = currentScene.title;
    bodyInput.value = currentScene.body;
    endingInput.checked = currentScene.isEnding;

    const [scenes, choices] = await Promise.all([
      request(`/api/stories/${currentScene.storyId}/scenes`),
      request(`/api/scenes/${sceneId}/choices`),
    ]);

    storyScenes = scenes;
    currentChoices = choices;

    renderDestinations();
    renderChoices();

    showMessage(sceneStatus, "Scene loaded.", "success");
  } catch (error) {
    showMessage(sceneStatus, error.message, "error");
    sceneForm.hidden = true;
    choiceForm.hidden = true;
  }
}

sceneForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  saveSceneButton.disabled = true;
  showMessage(sceneStatus, "Saving scene...");

  try {
    currentScene = await request(`/api/scenes/${sceneId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: titleInput.value.trim(),
        body: bodyInput.value,
        isEnding: endingInput.checked,
      }),
    });

    updateBackLinks();
    showMessage(sceneStatus, "Scene saved successfully.", "success");
  } catch (error) {
    showMessage(sceneStatus, error.message, "error");
  } finally {
    saveSceneButton.disabled = false;
  }
});

choiceForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  createChoiceButton.disabled = true;
  showMessage(choiceStatus, "Adding choice...");

  try {
    const choice = await request(`/api/scenes/${sceneId}/choices`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        label: choiceLabelInput.value.trim(),
        toSceneId: Number(destinationSelect.value),
      }),
    });

    currentChoices.push(choice);
    choiceForm.reset();
    renderChoices();

    showMessage(choiceStatus, "Choice added successfully.", "success");
  } catch (error) {
    showMessage(choiceStatus, error.message, "error");
  } finally {
    renderDestinations();
    createChoiceButton.disabled = storyScenes.filter(
      (scene) => scene.id !== currentScene.id
    ).length === 0;
  }
});

async function editChoice(id) {
  const choice = currentChoices.find(
    (item) => item.id === Number(id)
  );

  if (!choice) return;

  const newLabel = window.prompt("Edit the choice text:", choice.label);

  if (newLabel === null) return;

  const trimmedLabel = newLabel.trim();

  if (!trimmedLabel) {
    showMessage(choiceStatus, "Choice text cannot be empty.", "error");
    return;
  }

  const destinationOptions = storyScenes
    .filter((scene) => scene.id !== currentScene.id)
    .map((scene) => `${scene.id}: ${scene.title}`)
    .join("\n");

  const newDestination = window.prompt(
    `Enter the destination scene ID:\n${destinationOptions}`,
    String(choice.toSceneId)
  );

  if (newDestination === null) return;

  const destinationId = Number(newDestination);

  const destinationExists = storyScenes.some(
    (scene) => scene.id === destinationId && scene.id !== currentScene.id
  );

  if (!destinationExists) {
    showMessage(choiceStatus, "Choose a valid destination scene.", "error");
    return;
  }

  showMessage(choiceStatus, "Updating choice...");

  try {
    const updatedChoice = await request(`/api/choices/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        label: trimmedLabel,
        toSceneId: destinationId,
      }),
    });

    currentChoices = currentChoices.map((item) =>
      item.id === Number(id) ? updatedChoice : item
    );

    renderChoices();
    showMessage(choiceStatus, "Choice updated successfully.", "success");
  } catch (error) {
    showMessage(choiceStatus, error.message, "error");
  }
}

async function deleteChoice(id) {
  const confirmed = window.confirm(
    "Delete this choice? This cannot be undone."
  );

  if (!confirmed) return;

  showMessage(choiceStatus, "Deleting choice...");

  try {
    await request(`/api/choices/${id}`, { method: "DELETE" });

    currentChoices = currentChoices.filter(
      (choice) => choice.id !== Number(id)
    );

    renderChoices();
    showMessage(choiceStatus, "Choice deleted successfully.", "success");
  } catch (error) {
    showMessage(choiceStatus, error.message, "error");
  }
}

loadScene();
