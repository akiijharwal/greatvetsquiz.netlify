# GreatVets Quiz admin setup

Before enabling the admin dashboard, add these Netlify environment variables:
- `ADMIN_PASSWORD`: a new, strong password (do not reuse the old frontend password).
- `ADMIN_SESSION_SECRET`: a long random secret used to sign 12-hour HttpOnly admin sessions.

Never put either value in frontend code or commit them to Git.

Event settings support free or paid registration per event. Paid events store the fee, UPI ID, QR image URL and payment instructions. A submitted UPI reference must not be treated as proof of payment until an admin verifies it.

Migration `20261209000100_add_event_settings_and_question_bank` adds event settings and a reusable question bank without modifying existing participant records.
