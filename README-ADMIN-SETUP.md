# GreatVets Quiz admin setup

Before enabling the admin dashboard, add these Netlify environment variables:
- `ADMIN_PASSWORD`: a new, strong password (do not reuse the old frontend password).
- `ADMIN_SESSION_SECRET`: a long random secret used to sign 12-hour HttpOnly admin sessions.

Never put either value in frontend code or commit them to Git.

Event settings support free or paid registration per event. Paid events store the fee, UPI ID, QR image URL and payment instructions. A submitted UPI reference must not be treated as proof of payment until an admin verifies it.

Migration `20261209000100_add_event_settings_and_question_bank` adds event settings and a reusable question bank without modifying existing participant records.

## Gemini question generation

Add these Netlify environment variables (Production and Deploy Previews if you want to test previews):
- `GEMINI_API_KEY`: a Gemini API key created in Google AI Studio. Keep it server-side; never add it to frontend code or commit it.
- `GEMINI_MODEL` (optional): model ID to use. Defaults to `gemini-3.8-flash` in the current implementation.

The admin dashboard's Gemini generator accepts a subject/topic, difficulty and batch size (5, 10, 15 or 20). Generated questions are saved to the active event's question bank with status `draft`. Gemini never publishes questions automatically.

Before publishing, an administrator must independently verify the clinical/scientific correctness, species, units, option quality, answer key and explanation. Structured JSON guarantees the response shape, not factual accuracy. The API validates that each item has four options, a valid zero-based correct-answer index, a non-empty explanation, and no duplicate question text.

The generator uses the Gemini Developer API server-side. It does not expose the API key to the browser. If the model is unavailable for the key/project, set `GEMINI_MODEL` to a model ID enabled for that project.
