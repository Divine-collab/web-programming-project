# Interactive Fiction — The Story Atelier

**Web Programming 2 — Assessed Project**

## 1. About

The Story Atelier is a full-stack web application for creating and playing interactive fiction.

Authors can create stories, write scenes and connect them through choices. Players explore branching narratives, make decisions and discover different endings.

The application combines a vanilla JavaScript frontend with a Node.js and Express backend, using Prisma 7 and SQLite for persistent data storage.

## 2. Technologies

- HTML5, CSS3 and Vanilla JavaScript
- Node.js and Express.js
- SQLite and Prisma 7
- Git and GitHub
- Node.js built-in test runner (`node:test`)

The project was tested with **Node.js v26.13.1**.

## 3. Installation

### Prerequisites

- Node.js
- npm

### Clone the repository

```bash
git clone https://github.com/Divine-collab/web-programming-project.git
cd web-programming-project
```

### Install dependencies

```bash
npm install
```

### Configure environment variables

Create a `.env` file in the project root:

```env
DATABASE_URL="file:./dev.db"
PORT=3000
```

### Set up the database

Generate the Prisma Client and apply the database migrations:

```bash
npm run setup
```

### Seed the database

To populate the database with the sample story, run:

```bash
npm run seed
```

The sample story, **Cinderella: The Slipper Was a Lie**, contains branching choices and three different endings.

**Warning:** Running the seed script again replaces the existing story with the same title and deletes its associated playthroughs. Avoid running it repeatedly unless you intend to reset that sample story.

### Start the application

```bash
npm start
```

Open the application in your browser:

[http://localhost:3000](http://localhost:3000)

If port 3000 is already occupied, change `PORT` in the `.env` file and use the corresponding address.

### Health-check endpoint

The backend provides a health-check endpoint:

```text
http://localhost:3000/api/health
```

It checks whether the API and database are working.

### Run the tests

```bash
npm test
```

## 4. Team Contributions

The project was developed collaboratively by **Cindy** and **Divine**.

### Cindy — Stories, Scenes and Publishing

- Story and Scene database models.
- Story CRUD operations.
- Scene CRUD operations.
- Story list and search functionality.
- Story editor interface.
- Scene editor interface.
- Choice editor interface.
- Starting scene management.
- Publishing API and graph validation (Rule 3).
- Pagination and filtering.
- Centralized Prisma error handling.
- Scene deletion safeguards.
- Publication and deletion tests.
- Sample story content and visual design.

### Divine — Choices and Player

- Choice and Playthrough database models.
- Choice CRUD API.
- Playthrough API.
- Interactive player interface.
- Navigation between scenes.
- Cross-story choice validation (Rule 1).
- Player move validation (Rule 2).
- Unit and HTTP integration tests for Rules 1 and 2.
- Frontend and backend integration.

### Shared Work

- Initial project setup.
- Database design and relations.
- Integration and application testing.
- Debugging.
- Documentation and submission preparation.

## 5. Architecture

The application follows a client-server architecture.

```text
Frontend (HTML, CSS, Vanilla JavaScript)
                 |
             Fetch / JSON
                 |
                 v
          Express REST API
                 |
          Routes / Controllers
                 |
              Services
                 |
                 v
              Prisma 7
                 |
                 v
              SQLite
```

The frontend communicates with the Express REST API using `fetch` requests and JSON responses.

Prisma manages database operations through the SQLite adapter.

The server is responsible for validating requests, enforcing business rules and maintaining the consistency of stories and playthroughs.

### Project Structure

```text
web-programming-project/
│
├── prisma/
│   ├── migrations/
│   └── schema.prisma
│
├── public/
│   ├── images/
│   ├── js/
│   │   ├── app.js
│   │   ├── story.js
│   │   ├── scene.js
│   │   └── player.js
│   ├── index.html
│   ├── story.html
│   ├── scene.html
│   ├── player.html
│   └── styles.css
│
├── routes/
│   ├── storyRoutes.js
│   ├── sceneRoutes.js
│   ├── choices.js
│   └── playthroughs.js
│
├── controllers/
├── services/
│   ├── storyService.js
│   ├── sceneService.js
│   └── storyValidation.js
│
├── tests/
├── scripts/
│   └── seed.js
│
├── db.js
├── index.js
├── prisma7.config.ts
├── package.json
├── package-lock.json
└── README.md
```

## 6. Database Models

The application uses four main Prisma models.

### Story

Represents an interactive story.

Main fields:

- `id`
- `title`
- `summary`
- `published`
- `startSceneId`
- `createdAt`
- `updatedAt`

A story contains multiple scenes and can have one starting scene.

### Scene

Represents an individual part of a story.

Main fields:

- `id`
- `title`
- `body`
- `isEnding`
- `storyId`

A scene belongs to one story and can have multiple incoming and outgoing choices.

### Choice

Represents a possible transition between two scenes.

Main fields:

- `id`
- `label`
- `fromSceneId`
- `toSceneId`

Each choice connects a source scene to a destination scene.

### Playthrough

Represents a player's progress through a story.

Main fields:

- `id`
- `storyId`
- `currentSceneId`
- `createdAt`
- `updatedAt`

A playthrough stores the player's current position in a story, allowing progress to persist after refreshing the page.

## 7. Main Features

### Story Management

- Create, view, update and delete stories.
- Search stories.
- Filter published and unpublished stories.
- Navigate through paginated results.
- Select a starting scene.
- Publish stories.

### Scene Management

- Create scenes.
- Edit scene titles and narrative content.
- Mark scenes as endings.
- Delete scenes when they are not referenced.
- Connect scenes through choices.

### Choice Management

- Create choices between scenes.
- Edit choice labels and destinations.
- Delete choices.
- Prevent choices from connecting scenes belonging to different stories.

### Interactive Player

- Start a new playthrough.
- Resume an existing playthrough after refreshing the page.
- Display the current scene and available choices.
- Navigate through branching story paths.
- Display ending scenes.
- Show readable error messages when an action is invalid.

## 8. Server-Side Rules

The application implements three important validation rules.

### Rule 1 — Choices Stay Within a Story

A choice must connect two scenes belonging to the same story.

The server checks both scenes before creating or updating a choice.

Cross-story choices are rejected with:

```http
400 Bad Request
```

This prevents a story from containing choices that lead into scenes belonging to another story.

### Rule 2 — Legal Player Moves

A player can only select a choice leaving their current scene.

The server retrieves the current scene from the stored playthrough instead of trusting a position supplied by the browser.

An illegal move returns:

```http
409 Conflict
```

The playthrough remains unchanged after an illegal move.

### Rule 3 — Story Publication

A story can only be published when:

- It has a valid starting scene.
- Every scene is reachable from the starting scene.
- Every non-ending scene has at least one outgoing choice.

If a story does not satisfy these conditions, publication is refused.

The API returns:

```http
409 Conflict
```

The response includes structured details identifying unreachable scenes and dead ends.

Example:

```json
{
  "error": "this story cannot be published",
  "details": {
    "unreachable": [
      {
        "id": 9,
        "title": "The attic"
      }
    ],
    "deadEnds": [
      {
        "id": 4,
        "title": "The cellar"
      }
    ]
  }
}
```

## 9. Technical Decisions

### Starting Scene

We chose an optional `startSceneId` field on the `Story` model.

This allows a draft story to exist before its scenes have been created.

A story can designate only one starting scene because `startSceneId` is unique.

The server checks that the selected scene belongs to the story. Publication is refused if the starting scene is missing or invalid.

### Named Relations

Prisma requires named relations to distinguish multiple relationships between the same models.

We use:

- `StoryScenes` to represent the scenes belonging to a story.
- `StoryStartScene` to identify a story's starting scene.
- `OutgoingChoices` to represent choices leaving a scene.
- `IncomingChoices` to represent choices arriving at a scene.

Without these names, Prisma would not know which relationships correspond to each other.

### Deletion Strategy

We use different deletion policies depending on the relationship.

| Relation                     | `onDelete` | Reason                                          |
| ---------------------------- | ---------- | ----------------------------------------------- |
| Story to starting scene      | SetNull    | Prevents a dangling starting-scene reference.   |
| Scene to story               | Cascade    | Scenes belong to their parent story.            |
| Choice to source scene       | Cascade    | A choice cannot exist without its source scene. |
| Choice to destination scene  | Cascade    | A choice cannot point to a deleted scene.       |
| Playthrough to story         | Cascade    | A playthrough depends on its story.             |
| Playthrough to current scene | Restrict   | Protects the player's saved position.           |

The scene deletion service also deliberately rejects deletion of scenes that:

- Are starting scenes.
- Are referenced by incoming or outgoing choices.
- Are currently used by a playthrough.

These operations return HTTP `409 Conflict` rather than silently breaking the story or a player's progress.

### Why 409 Instead of 400 for Illegal Moves?

HTTP 400 indicates invalid request input.

An illegal player move can contain a valid choice ID, but that choice conflicts with the current state of the playthrough.

HTTP 409 Conflict therefore describes the problem more accurately.

By contrast, trying to connect scenes belonging to different stories is invalid input and returns HTTP 400.

### Graph Traversal

Story publication uses an iterative Depth-First Search (DFS).

An adjacency list is built using a `Map`. A stack stores scenes to visit, and a `Set` records visited scenes to prevent repeated traversal and infinite loops.

After traversal, scenes absent from the visited set are identified as unreachable.

The DFS itself has a time complexity of:

`O(V + E)`

Where:

- `V` is the number of scenes.
- `E` is the number of choices.

The separate dead-end check currently searches the choices for each scene, giving that check a worst-case complexity of:

`O(V × E)`

This separates graph reachability validation from the check that every non-ending scene has an outgoing choice.

### Pagination and Filtering

The story list supports the following query parameters:

- `page`
- `perPage`
- `published`
- `q`

The default page size is 10 stories, with a maximum of 50.

Invalid pagination parameters return HTTP `400 Bad Request`.

This avoids returning every story at once and makes the story list easier to navigate.

### Centralized Error Handling

The Express application includes a final 404 handler followed by centralized error-handling middleware.

Prisma errors are mapped as follows:

| Prisma error | HTTP status   | Meaning                     |
| ------------ | ------------- | --------------------------- |
| P2002        | 409 Conflict  | Unique constraint violation |
| P2025        | 404 Not Found | Record not found            |

Unexpected server errors return HTTP `500 Internal Server Error`.

This provides consistent error responses and avoids duplicating error-handling logic across controllers and routes.

## 10. Testing

The project uses the Node.js built-in test runner (`node:test`).

Run the automated tests with:

```bash
npm test
```

The project contains 20 unit and HTTP integration tests covering:

- Cross-story choice creation and updates.
- Legal and illegal player moves.
- Preservation of the player's position after an illegal move.
- Scene deletion restrictions.
- Successful and refused publication.
- Missing starting scenes.
- Unreachable scenes.
- Non-ending scenes without outgoing choices.

Integration tests use a temporary SQLite database to avoid modifying the development database.

All 20 automated tests passed during the final integration test run.

## 11. Assessment Level

We are targeting **Level 18**.

The application implements:

- Story, Scene, Choice and Playthrough models.
- Story and Scene CRUD operations.
- Choice management.
- Persistent playthroughs.
- Interactive story navigation.
- The three server-side validation rules.
- Story graph validation using DFS.
- Pagination and filtering.
- Centralized error handling.
- Unit and HTTP integration tests.
- Frontend loading, result and error handling.

The final assessment level depends on the complete verification of the requirements during the demonstration.

## 12. Known Limitations

- Authentication and user accounts are intentionally excluded according to the project specification.
- The application uses SQLite rather than MySQL.
- The application is designed as a local interactive fiction platform rather than a multi-user publishing service.
- `npm audit` reported five high-severity dependency findings involving Prisma's dependency tree. No fix was reported as available during the final dependency review.

## 13. Demonstration

The demonstration should cover the following workflow:

1. Create a story.
2. Create scenes and connect them using choices.
3. Attempt to publish a story with unreachable scenes or dead ends.
4. Display the publication validation errors.
5. Correct the story and publish it successfully.
6. Start a playthrough and navigate through available choices.
7. Attempt an illegal move.
8. Demonstrate that the API returns `409 Conflict` without advancing the playthrough.

### Sample Story

The seed script provides the sample story:

**Cinderella: The Slipper Was a Lie**

It demonstrates branching narrative paths, choices and three different endings.

## 14. Contributors

- **Cindy**
- **Divine**

Developed as part of the Web Programming 2 course at EPITA.

---

**Project repository:**  
https://github.com/Divine-collab/web-programming-project

**Video link:**
https://drive.google.com/file/d/1fAwXBbRuluf4xxRjetS-UDHOGu7NwidW/view?usp=sharing