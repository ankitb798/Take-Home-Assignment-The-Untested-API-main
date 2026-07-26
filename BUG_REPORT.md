# Bug Report

## Bug 1: Pagination with page=0 returns an empty result

### Expected Behavior

When a client requests:

GET /tasks?page=0&limit=10

the API should return the first page of tasks, or reject the request with a validation error (400 Bad Request). It should not return an empty result when tasks exist.

### Actual Behavior

When the request

GET /tasks?page=0&limit=10

is sent after creating tasks, the API returns an empty array instead of returning the first page of results.

### How I Discovered It

While writing integration tests for the GET /tasks endpoint, I created multiple tasks and requested:

GET /tasks?page=0&limit=10

The test expected the first page of results, but it failed because the API returned an empty array instead.

### Location and Root Cause

The issue originates in the pagination logic used by the `GET /tasks` endpoint. The route reads the `page` query parameter and passes it to the pagination service, where the offset is calculated incorrectly for `page=0`. As a result, the request skips the available tasks and returns an empty array.

### Suggested Fix

Validate the `page` parameter before using it for pagination. The first page should start at offset `0`, and invalid page values should either be treated as the first page or rejected with a `400 Bad Request` response.