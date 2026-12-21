const createForm = document.querySelector("#create-story-form");
const filterForm = document.querySelector("#filter-form");
const storiesList = document.querySelector("#stories-list");
const statusMessage = document.querySelector("#status");

const searchInput = document.querySelector("#search");
const publishedFilter = document.querySelector("#published-filter");

const previousButton = document.querySelector("#previous-button");
const nextButton = document.querySelector("#next-button");
const pageInfo = document.querySelector("#page-info");
const createButton = document.querySelector("#create-button");

const state = {
  page: 1,
  perPage: 6,
  totalPages: 1,
};

function showStatus(message, type = "") {
  statusMessage.textContent = message;
  statusMessage.className = `status ${type}`;
}

function escapeHTML(value = "") {
  return String(value).replace(/[&<>"']/g, (character) => {
    const entities = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#039;",
    };

    return entities[character];
  });
}

async function fetchStories() {
  showStatus("Loading stories...");
  storiesList.innerHTML = "";

  const params = new URLSearchParams({
    page: state.page,
    perPage: state.perPage,
  });

  const search = searchInput.value.trim();

  if (search) {
    params.set("q", search);
  }

  if (publishedFilter.value !== "all") {
    params.set("published", publishedFilter.value);
  }

  try {
    const response = await fetch(`/api/stories?${params.toString()}`);
    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.error || "Unable to load stories.");
    }

    state.totalPages = result.pagination.totalPages;

    renderStories(result.data);
    updatePagination(result.pagination);

    showStatus(`${result.pagination.total} story/stories found.`, "success");
  } catch (error) {
    showStatus(error.message || "A network error occurred.", "error");
    storiesList.innerHTML =
      '<p class="empty-state">Could not load stories. Please try again.</p>';
  }
}


function renderStories(stories) {
  if (!stories || stories.length === 0) {
    storiesList.innerHTML =
      '<p class="empty-state">No stories found. Create your first story!</p>';
    return;
  }

  storiesList.innerHTML = stories
    .map((story) => {
      const title = escapeHTML(story.title);
      const summary = escapeHTML(story.summary || "No summary provided.");
      const sceneCount = story._count?.scenes ?? 0;
      const published = story.published;

      return `
        <article class="story-card">
          <h3>${title}</h3>
          <p>${summary}</p>

          <div class="story-meta">
            <span>${sceneCount} scene(s)</span>
            <span class="badge ${published ? "published" : ""}">
              ${published ? "Published" : "Draft"}
            </span>
          </div>

          <a class="card-link" href="/story.html?id=${story.id}">
            Open story →
          </a>

          ${
            published
              ? `<a class="play-story-link" href="/player.html?storyId=${story.id}">
                   Play story ✦
                 </a>`
              : ""
          }
        </article>
      `;
    })
    .join("");
}


function updatePagination(pagination) {
  state.page = pagination.page;
  state.totalPages = pagination.totalPages;

  pageInfo.textContent = `Page ${pagination.page} of ${pagination.totalPages}`;

  previousButton.disabled = pagination.page <= 1;
  nextButton.disabled =
    pagination.totalPages === 0 || pagination.page >= pagination.totalPages;
}

createForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const formData = new FormData(createForm);

  const story = {
    title: formData.get("title").trim(),
    summary: formData.get("summary").trim(),
  };

  createButton.disabled = true;
  showStatus("Creating story...");

  try {
    const response = await fetch("/api/stories", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(story),
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.error || "Unable to create story.");
    }

    createForm.reset();
    state.page = 1;

    showStatus("Story created successfully!", "success");
    await fetchStories();
  } catch (error) {
    showStatus(error.message || "A network error occurred.", "error");
  } finally {
    createButton.disabled = false;
  }
});

filterForm.addEventListener("submit", (event) => {
  event.preventDefault();
  state.page = 1;
  fetchStories();
});

previousButton.addEventListener("click", () => {
  if (state.page > 1) {
    state.page--;
    fetchStories();
  }
});

nextButton.addEventListener("click", () => {
  if (state.page < state.totalPages) {
    state.page++;
    fetchStories();
  }
});

fetchStories();
