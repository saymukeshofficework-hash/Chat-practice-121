# Bridge Contact Class library
Shiksha.buzz route: `/bridge-course/`. Sign-in uses the original TETTESTHUB account. There is no checkout, account sharing, or AutoPay in this release.
Use the TETTESTHUB Supabase project. Verify payment and the exact account before granting access. Use this in an authorized SQL session; replace the example identity with the buyer's login email. For a mobile login, use the digits with 91 followed by @students.tettesthub.app. The buyer must already have a TETTESTHUB account.

```sql
insert into public.bridge_contact_passes as p (user_id, granted_at, expires_at, revoked_at)
select id, now(), now() + interval '720 hours', null
from auth.users where lower(email)=lower('learner@example.com') and is_anonymous is false
on conflict (user_id) do update
set granted_at=now(),
    expires_at=(case when p.revoked_at is null then greatest(p.expires_at,now()) else now() end)+interval '720 hours',
    revoked_at=null
returning user_id,expires_at;
```

Run once per verified payment; do not repeat if a previous run succeeded. Zero rows means the account was not found. No passwords are required for granting access.
To revoke a verified account update its pass's `revoked_at`. Leave existing tests, products and checkout unchanged.
Do not commit or publish the actual PDFs or the Drive index in this public repository. The 40 PDF objects are in a private bucket; the function authenticates every request, and browser-side links point only to device-local Blob URLs.

## Read-only reader

The browser receives one authenticated WebP page at a time, never an original PDF. Source PDFs remain in the private keynotes bucket for staff maintenance. Reader pages are in the separate private `bridge-contact-pages` bucket with paths `00/01.webp` (index) and `01/01.webp` through document 40; the class counts are stored in the catalogue. The image hotspots in `index-links.json` match the two index pages. Every image request re-checks both the user and the pass. Browser controls do not offer PDF downloads or printing; screenshots and previously saved files cannot be revoked.
