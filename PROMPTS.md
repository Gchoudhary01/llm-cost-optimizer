
# AI Prompts and Workload Extraction

## AI Integration

The application integrates Google Gemini to convert natural-language workload descriptions into structured workload information.

## Workload Extraction

Users can describe their expected LLM usage in natural language.

Example input:

"We process 50,000 customer support requests monthly. Each request uses approximately 1,000 input tokens and generates 300 output tokens. We need balanced quality."

The extraction system is expected to identify:

- Task type.
- Quality preference.
- Monthly request volume.
- Average input tokens.
- Average output tokens.

## Structured Output

The extracted information is validated against the application's workload schema before being returned to the frontend.

## Validation and Error Handling

- Empty descriptions are rejected.
- Descriptions exceeding 8,000 characters are rejected.
- Invalid JSON requests return a 400 response.
- AI service configuration errors return a 503 response.
- Extraction failures return a 502 response.
- Requests are subject to server-side usage limits.

## Manual Fallback

Users can enter workload details manually if AI extraction is unavailable or produces unsuitable results.

## Prompt Engineering Improvements

Future improvements include:
- More explicit extraction instructions.
- Better handling of missing information.
- Consistent structured JSON output.
- Validation of extracted numerical values.
- Evaluation against a collection of representative workload descriptions.

Note: The production Gemini prompt should be documented verbatim from `src/lib/ai/gemini.ts` before treating this document as a complete prompt specification.
