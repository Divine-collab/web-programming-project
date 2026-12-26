
# Interactive Fiction — The Story Atelier

Web Programming 2 — Assessed Project

## About

The Story Atelier is a full-stack web application for creating and playing interactive fiction. Authors create stories, write scenes and connect them through choices. Players explore branching narratives and discover different endings.

## Technologies

- HTML, CSS and Vanilla JavaScript
- Node.js and Express
- SQLite and Prisma 7
- Git and GitHub
- Node.js built-in test runner

## Installation

The project was tested with Node.js v26.13.1.

Clone the repository:

```bash
git clone https://github.com/Divine-collab/web-programming-project.git
cd web-programming-project
npm install
```

Create a `.env` file in the project root:

```env
DATABASE_URL="file:./dev.db"
PORT=3000
```

Generate the Prisma client and apply the database migrations:

```bash
npm run setup
```

Start the application:

```bash
npm start
```

Open http://localhost:3000 in your browser.

If port 3000 is already occupied, change PORT in the `.env` file and use the corresponding address.

### Sample Story

To populate the database with the sample story, run:

```bash
npm run seed
```

The sample story, *Cinderella: The Slipper Was a Lie*, contains branching choices and three different endings.

**Warning:** Running the seed script again replaces the existing story with the same title and deletes its associated playthroughs.

## Team Contributions

### Cindy — Stories, Scenes and Publishing

- Story and Scene database models
- Story and scene CRUD operations
- Story list, story editor and scene editor
- Choice editor interface
- Publishing and graph validation (Rule 3)
- Pagination and filtering
- Central Prisma error handling
- Scene deletion safeguards
- Publication and deletion tests
- Sample story and visual design

### Divine — Choices and Player

- Choice and Playthrough database models
- Choice CRUD API
- Playthrough API
- Interactive player interface
- Cross-story choice validation (Rule 1)
- Player move validation (Rule 2)
- Unit and HTTP integration tests for Rules 1 and 2
- Frontend and backend integration

### Shared Work

- Project setup
- Database design and relations
- Integration and application testing
- Documentation and submission preparation

## Architecture

```mermaid
flowchart TD
    A[Frontend - HTML CSS JS]
    B[REST API - Express]
    C[Prisma]
    D[(SQLite)]

    A <-->|fetch / JSON| B
    B <--> C
    C <--> D
```

The frontend communicates with the Express REST API using fetch. Prisma manages database operations through the SQLite adapter.

The server is responsible for validation and maintaining the consistency of stories and playthroughs.

## Database Models

- **Story:** Title, summary, publication status and starting scene.
- **Scene:** Title, narrative content, ending status and parent story.
- **Choice:** A labelled connection between a source scene and a destination scene.
- **Playthrough:** A player's story and current scene, stored persistently in the database.

## Main Features

- Create, read, update and delete stories and scenes.
- Create, edit and delete choices.
- Designate a starting scene.
- Validate and publish stories.
- Search, filter and paginate stories.
- Play published stories.
- Resume a playthrough after refreshing the page.
- Display ending scenes and readable error messages.

## Server-Side Rules

### Rule 1 — Choices Stay Within a Story

A choice must connect two scenes belonging to the same story.

The server checks both scenes before creating or updating a choice. Cross-story choices are rejected with HTTP 400 Bad Request.

### Rule 2 — Legal Player Moves

A player can only select a choice leaving their current scene.

The server retrieves the current scene from the stored playthrough instead of trusting a position supplied by the browser.

An illegal move returns HTTP 409 Conflict and leaves the playthrough unchanged.

### Rule 3 — Story Publication

A story can only be published when:

- It has a valid starting scene.
- Every scene is reachable from the starting scene.
- Every scene has an outgoing choice or is marked as an ending.

Invalid publication requests return HTTP 409 with structured details identifying unreachable scenes and dead ends.

## Technical Decisions

### Starting Scene

We chose an optional startSceneId field on Story.

This allows a draft story to exist before its scenes have been created. A story can designate only one starting scene.

The server checks that the selected scene belongs to the story. Publication is refused if the starting scene is missing or invalid.

### Named Relations

Prisma requires named relations to distinguish multiple relationships between the same models.

StoryScenes represents the scenes belonging to a story, while StoryStartScene identifies its starting scene.

OutgoingChoices and IncomingChoices distinguish the source and destination relationships between Choice and Scene.

Without these names, Prisma would not know which relationships correspond to each other.

### Deletion Strategy

| Relation                     | onDelete | Reason                                       |
| ---------------------------- | -------- | -------------------------------------------- |
| Story to starting scene      | SetNull  | Prevent a dangling starting scene reference. |
| Scene to story               | Cascade  | Scenes belong to their parent story.         |
| Choice to source scene       | Cascade  | A choice cannot exist without its source.    |
| Choice to destination scene  | Cascade  | A choice cannot point to a deleted scene.    |
| Playthrough to story         | Cascade  | A playthrough depends on its story.          |
| Playthrough to current scene | Restrict | Protect the player's saved position.         |

The scene deletion service also deliberately rejects deletion of starting scenes and scenes referenced by choices, returning HTTP 409 rather than silently breaking the story.

### Why 409 Instead of 400 for Illegal Moves?

HTTP 400 indicates invalid request input.

An illegal player move can contain a valid choice ID, but that choice conflicts with the current state of the playthrough.

HTTP 409 Conflict therefore describes the problem more accurately.

### Graph Traversal

Story publication uses an iterative depth-first search (DFS).

An adjacency list is built using a Map. A stack stores scenes to visit, and a Set records visited scenes to prevent repeated traversal and infinite loops.

After traversal, scenes absent from the visited set are identified as unreachable.

The DFS itself has O(V + E) time complexity, where V is the number of scenes and E is the number of choices.

The separate dead-end check currently searches the choices for each scene, giving that check a worst-case complexity of O(V × E).

### Pagination

The story list supports the following query parameters:

- page
- perPage
- published
- q

The default page size is 10 stories, with a maximum of 50. Invalid pagination parameters return HTTP 400.

### Central Error Handling

The Express application includes a final 404 handler followed by centralized error-handling middleware.

Prisma errors are mapped as follows:

- P2002 → HTTP 409 Conflict
- P2025 → HTTP 404 Not Found

Unexpected server errors return HTTP 500.

## Testing

Run the automated tests:

```bash
npm test
```

The project contains 20 passing unit and HTTP integration tests covering:

- Cross-story choice creation and updates.
- Legal and illegal player moves.
- Preservation of the player's position after an illegal move.
- Scene deletion restrictions.
- Successful and refused publication.
- Missing starting scenes.
- Unreachable scenes.
- Non-ending scenes without outgoing choices.

Integration tests use a temporary SQLite database to avoid modifying the development database.

## Assessment Level

We are targeting Level 18.

The application implements the three server-side rules, persistent playthroughs, graph validation, pagination, centralized error handling and automated tests.

All 20 automated tests passed during final integration.

## Known Limitations

- Authentication and user accounts are intentionally excluded according to the project specification.
- Running the seed script again replaces the existing sample story and its playthroughs.
- npm audit reports five high-severity dependency findings involving Prisma's dependency tree. No fix was reported as available during the final dependency review. The application uses SQLite rather than MySQL.

## Demonstration Video

Video link to be added before submission.
