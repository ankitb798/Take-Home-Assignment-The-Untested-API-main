# Submission Notes

## What I'd test next

If I had more time, I would add more validation for the assign endpoint, such as checking for an empty `assignee` value and testing task reassignment.

## What surprised me

The pagination bug was the biggest surprise because it was easier to find through testing than by reading the code.

## Questions before production

Before shipping, I would clarify whether empty assignee names are allowed and whether a task can be reassigned after it has already been assigned.