
# Project Retrospective

## Project

LLM Cost Optimizer

## What Went Well

- Implemented a structured pricing catalogue for multiple LLM providers.
- Developed a deterministic cost calculation engine.
- Built an optimization engine for comparing model alternatives.
- Integrated Gemini for AI-assisted workload extraction.
- Implemented manual workload input as an alternative.
- Integrated Supabase for persistent analysis and lead storage.
- Added public report sharing.
- Implemented server-side AI usage reservations and rate limiting.
- Added automated tests and GitHub Actions CI.

## Challenges

- Managing dependencies and resolving installation conflicts.
- Integrating Supabase permissions and database functions.
- Handling server-side environment variables during CI builds.
- Debugging TypeScript and production build errors.
- Ensuring AI usage limits are enforced at the database level.

## Lessons Learned

- Validate inputs before processing them.
- Keep pricing and cost calculations separate from UI components.
- Protect server credentials and sensitive operations.
- Test production builds independently of development mode.
- Use automated CI to identify integration problems early.

## Improvements for Future Versions

- Add more provider pricing models.
- Improve pricing update automation.
- Add integration and end-to-end tests.
- Track actual token usage and reconcile reserved AI costs.
- Improve monitoring and error reporting.
- Conduct more user interviews and usability testing.
