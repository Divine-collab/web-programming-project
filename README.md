
# Interactive Fiction

Web Programming 2 - Assessed Project

## About

A web application where users can create and play interactive stories.
Each story contains scenes connected by choices, allowing the player
to follow different paths and reach different endings.

## Technologies

- HTML, CSS, Vanilla JavaScript
- Node.js and Express
- SQLite and Prisma 7
- Git and GitHub

## Team

### Cindy - Stories and Scenes

- Story and Scene models
- Story and scene CRUD
- Story list and editor
- Scene editor
- Publishing and graph validation (Rule 3)
- Pagination

### Divine - Choices and Player

- Choice and Playthrough models
- Choice management
- Choice editor
- Player interface
- Cross-story choice validation (Rule 1)
- Player move validation (Rule 2)

### Together

- Project setup
- Database relations
- Testing
- Documentation
- Video and presentation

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

## Database

- Story: title, summary, starting scene and publication status
- Scene: title, content and ending status
- Choice: connection between two scenes
- Playthrough: story and current scene of the player

## Main Rules

1. A choice must connect scenes from the same story.
2. A player can only select choices from their current scene.
3. A story can only be published if:
   - It has a starting scene.
   - All scenes are reachable.
   - Every scene has a choice or is marked as an ending.

## Checklist

### Setup

- [X] Read the subject and divide the work
- [X] Create project checklist
- [ ] Set up Node.js and Express
- [ ] Configure Prisma 7 and SQLite
- [ ] Decide how to store the starting scene
- [ ] Create models and migrations

### Level 10

- [ ] Working installation and setup
- [ ] Story list API
- [ ] Story list page
- [ ] Create story form

### Level 13

- [ ] Story and scene CRUD
- [ ] Choice creation and deletion
- [ ] Story and scene editors
- [ ] Basic player
- [ ] Input validation
- [ ] HTTP status codes and error handling
- [ ] Loading, success and error states

### Level 16

- [ ] Playthrough stored in the database
- [ ] Cross-story choice validation
- [ ] Illegal move validation
- [ ] Handle scene deletion
- [ ] Prisma error handling
- [ ] Unit and integration tests

### Level 18

- [ ] Graph validation before publishing
- [ ] Display unreachable scenes and dead ends
- [ ] Tests for all three rules
- [ ] Pagination or filtering
- [ ] Document technical decisions

## Planning

| Dates          | Tasks                        |
| -------------- | ---------------------------- |
| 29 Nov - 1 Dec | Setup and database           |
| 2 - 4 Dec      | CRUD and frontend            |
| 5 - 7 Dec      | Player and server validation |
| 8 - 9 Dec      | Publishing and tests         |
| 10 - 11 Dec    | Documentation and submission |

## Technical Decisions

To be completed during development.

- Starting scene:
- Named relations:
- Deletion strategy:
- Graph traversal algorithm:

## Installation

To be completed after project setup.

## Submission

- [ ] Public GitHub repository
- [ ] Final README
- [ ] 3-5 minute demonstration video
- [ ] 5-minute presentation

Deadline: 11 December 2026.
