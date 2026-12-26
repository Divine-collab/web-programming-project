
const params = new URLSearchParams(window.location.search);
const storyId = params.get("id");

const storyForm = document.querySelector("#story-form");
const titleInput = document.querySelector("#story-title");
const summaryInput = document.querySelector("#story-summary");
const startSceneSelect = document.querySelector("#start-scene");

const sceneList = document.querySelector("#scene-list");
const sceneForm = document.querySelector("#create-scene-form");
const publishButton = document.querySelector("#publish-button");
const deleteStoryButton = document.querySelector("#delete-story-button");

const storyStatus = document.querySelector("#story-status");
const sceneStatus = document.querySelector("#scene-status");
const publishStatus = document.querySelector("#publish-status");
const deleteStoryStatus = document.querySelector("#delete-story-status");

const saveStoryButton = document.querySelector("#save-story-button");
const createSceneButton = document.querySelector("#create-scene-button");

let currentStory = null;
let currentScenes = [];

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

async function loadStory() {
  if (!storyId || !/^\d+$/.test(storyId) || Number(storyId) <= 0) {
    showMessage(storyStatus, "Invalid story address.", "error");
    storyForm.hidden = true;
    sceneForm.hidden = true;

    if (deleteStoryButton) {
      deleteStoryButton.disabled = true;
    }

    return;
  }

  showMessage(storyStatus, "Loading story...");

  try {
    currentStory = await request(`/api/stories/${storyId}`);
    currentScenes = await request(`/api/stories/${storyId}/scenes`);

    titleInput.value = currentStory.title;
    summaryInput.value = currentStory.summary || "";

    renderScenes();
    renderStartSceneOptions();

    showMessage(storyStatus, "Story loaded.", "success");
  } catch (error) {
    showMessage(storyStatus, error.message, "error");
    sceneList.innerHTML = "";
  }
}

function renderStartSceneOptions() {
  startSceneSelect.innerHTML = `
    <option value="">Choose a starting scene</option>
    ${currentScenes.map((scene) => `
      <option value="${scene.id}">
        ${escapeHTML(scene.title)}
      </option>
    `).join("")}
  `;

  startSceneSelect.value = currentStory.startSceneId ?? "";
}

function renderScenes() {
  if (currentScenes.length === 0) {
    sceneList.innerHTML =
      '<p class="empty-state">No scenes yet. Create the first chapter of your story.</p>';
    return;
  }

  sceneList.innerHTML = currentScenes.map((scene) => `
    <article class="story-card">
      <h3>${escapeHTML(scene.title)}</h3>
      <p>${escapeHTML(scene.body || "No content yet.")}</p>
      <div class="story-meta">
        <span>${scene.isEnding ? "Ending scene" : "Regular scene"}</span>
        <span class="badge">
          ${scene.id === currentStory.startSceneId ? "Starting scene" : "Scene"}
        </span>
      </div>
      <a class="card-link" href="/scene.html?id=${scene.id}">
        Edit scene →
      </a>
      <button class="delete-scene-button" data-id="${scene.id}" type="button">
        Delete
      </button>
    </article>
  `).join("");

  sceneList.querySelectorAll(".delete-scene-button").forEach((button) => {
    button.addEventListener("click", () => deleteScene(button.dataset.id));
  });
}

storyForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  saveStoryButton.disabled = true;
  showMessage(storyStatus, "Saving changes...");

  try {
    const updatedStory = await request(`/api/stories/${storyId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: titleInput.value.trim(),
        summary: summaryInput.value.trim(),
        startSceneId: startSceneSelect.value
          ? Number(startSceneSelect.value)
          : null,
      }),
    });

    currentStory = updatedStory;
    renderScenes();
    showMessage(storyStatus, "Your story has been saved.", "success");
  } catch (error) {
    showMessage(storyStatus, error.message, "error");
  } finally {
    saveStoryButton.disabled = false;
  }
});

sceneForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  createSceneButton.disabled = true;
  showMessage(sceneStatus, "Creating scene...");

  try {
    const scene = await request(`/api/stories/${storyId}/scenes`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: document.querySelector("#scene-title").value.trim(),
        body: document.querySelector("#scene-body").value,
        isEnding: document.querySelector("#scene-ending").checked,
      }),
    });

    currentScenes.push(scene);
    sceneForm.reset();
    renderScenes();
    renderStartSceneOptions();

    showMessage(sceneStatus, "Scene created successfully.", "success");
  } catch (error) {
    showMessage(sceneStatus, error.message, "error");
  } finally {
    createSceneButton.disabled = false;
  }
});

async function deleteScene(id) {
  const confirmed = window.confirm("Delete this scene? This cannot be undone.");

  if (!confirmed) return;

  showMessage(sceneStatus, "Deleting scene...");

  try {
    await request(`/api/scenes/${id}`, { method: "DELETE" });

    currentScenes = currentScenes.filter((scene) => scene.id !== Number(id));

    if (currentStory.startSceneId === Number(id)) {
      currentStory.startSceneId = null;
    }

    renderScenes();
    renderStartSceneOptions();

    showMessage(sceneStatus, "Scene deleted.", "success");
  } catch (error) {
    showMessage(sceneStatus, error.message, "error");
  }
}

publishButton.addEventListener("click", async () => {
  publishButton.disabled = true;
  showMessage(publishStatus, "Checking your story...");

  try {
    currentStory = await request(`/api/stories/${storyId}/publish`, {
      method: "POST",
    });

    showMessage(publishStatus, "Your story has been published!", "success");
  } catch (error) {
    const details = error.details;

    if (details) {
      const messages = [];

      if (details.error) {
        messages.push(details.error);
      }

      if (details.unreachable?.length) {
        messages.push(
          `Unreachable scenes: ${details.unreachable.map((scene) => scene.title).join(", ")}`
        );
      }

      if (details.deadEnds?.length) {
        messages.push(
          `Scenes without choices or endings: ${details.deadEnds.map((scene) => scene.title).join(", ")}`
        );
      }

      showMessage(
        publishStatus,
        messages.join(" | ") || error.message,
        "error"
      );
    } else {
      showMessage(publishStatus, error.message, "error");
    }
  } finally {
    publishButton.disabled = false;
  }
});

if (deleteStoryButton) {
  deleteStoryButton.addEventListener("click", async () => {
    const confirmed = window.confirm(
      `Are you sure you want to permanently delete "${currentStory?.title}"?\n\nAll scenes, choices and playthroughs associated with this story will also be deleted. This cannot be undone.`
    );

    if (!confirmed) return;

    deleteStoryButton.disabled = true;
    showMessage(deleteStoryStatus, "Deleting story...");

    try {
      await request(`/api/stories/${storyId}`, {
        method: "DELETE",
      });

      showMessage(deleteStoryStatus, "Story deleted successfully.", "success");

      window.location.assign("/");
    } catch (error) {
      showMessage(deleteStoryStatus, error.message, "error");
      deleteStoryButton.disabled = false;
    }
  });
}

loadStory();
