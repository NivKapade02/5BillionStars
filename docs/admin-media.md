# Admin images and videos

The **Images & Videos** sidebar link opens `/admin/media`. Files upload directly
from Angular to ImageKit. The separate Express service authorizes uploads and
reads the media library; it does not proxy file bytes or change public content.
Firebase Authentication and Firestore remain on Spark.

## Local setup

1. Install dependencies with `npm install`.
2. Add `IMAGEKIT_PRIVATE_KEY` and `IMAGEKIT_PUBLIC_KEY` to your existing ignored
   `.env` file. Obtain these from the ImageKit account whose delivery endpoint is
   `https://ik.imagekit.io/5billionstars`. Never put the private key in Angular,
   `public/`, browser storage or a committed file.
3. Configure Firebase Admin application-default credentials for project
   `billionstars-5077e`. For local development, obtain the project's Admin SDK
   service-account JSON from Firebase project settings, store it outside this
   checkout, and set `GOOGLE_APPLICATION_CREDENTIALS` to its absolute path in
   `.env`. A production Google host can use an appropriately authorized service
   identity instead. The backend verifies ID tokens and revocation status.
4. Set `MEDIA_ALLOWED_ORIGINS=http://localhost:4200` and `MEDIA_PORT=3000`.
5. In separate terminals, run:

```powershell
npm run start:media
npm start
```

The existing Angular development proxy forwards `/api` requests to port 3000.
This media service is separate from the legacy booking server; do not run both
on port 3000 simultaneously. Current bookings use Firebase directly and do not
require the legacy server.

Sign in to `/admin/login` using the designated Firebase admin account and choose
**Images & Videos**. The service accepts Firebase ID tokens, not the legacy
server's email/password session. It exposes:

- `GET /api/media/auth`: short-lived, one-time ImageKit upload authorization.
- `GET /api/media?type=all|image|video&page=1`: paginated public media metadata.

Both require `Authorization: Bearer <Firebase ID token>`. Neither returns the
ImageKit private key. The auth endpoint allows 20 requests per admin per minute;
listing allows 120. Limits are process-local; use shared limiting if deploying
multiple instances. Only configured browser origins receive CORS permission.

## Uploading and using media

Choose a JPEG, PNG, WebP or AVIF image up to 10 MB, or MP4/WebM video up to 100 MB,
then select **Upload file**. The page shows a local preview, progress, cancellation
and retry. These are application browser limits; ImageKit also enforces account
and provider limits. Fresh upload authorization and a fresh abort controller are
created for each retry. Uploads use unique filenames in `/website`, avoiding
overwrites. Cancelling near completion may leave an already-uploaded file in
ImageKit; refresh the library before retrying if uncertain.

The library includes existing public ImageKit files, not just files uploaded
through this page. Private and unpublished assets and non-media files are
excluded. Library pagination follows ImageKit's raw asset pages; an unusual page
containing only excluded files can appear empty while Next page remains enabled.

In **Website Content**, use **Choose from library** beside image fields. For a
gallery, choose **Add photo or video from library**; video entries include their
ImageKit-generated poster and thumbnail. Other image fields accept images only.
Manual URL entry and Copy URL remain available. Add meaningful alt text and
captions, Save draft, Preview and Publish as before. Selecting media never
publishes it. Removing a reference does not delete its hosted file; deletion and
overwrites are intentionally not offered here.

## Production deployment

Deploy `server/media.mjs` with its production npm dependencies to a Node 24+
host, configure the server secrets and `MEDIA_ALLOWED_ORIGINS` with your exact
HTTPS website origins, and expose `MEDIA_PORT` through the host's HTTPS ingress.
There is no need to enable Firebase Blaze or Firebase Functions.

Before building/deploying the Angular site, change the public, non-secret
`apiBaseUrl` in `public/media-config.json` to your actual endpoint, for example
`https://media.example.com/api/media`. Alternatively, keep `/api/media` when a
production reverse proxy forwards that path to the service. Static Firebase
Hosting by itself does not run this Express service or use the local dev proxy.

Then build and deploy the frontend and existing content Firestore rules using
the commands in [the content guide](admin-content.md). This feature adds no
Firestore collection or rules requirement beyond the existing content manager.

## Verification

```powershell
npm run test:media
npm test -- --watch=false --browsers=ChromeHeadless --include=src/app/media-library.component.spec.ts
npm run build
```

After configuring real credentials, upload one image and one short video, test
Cancel then Retry, confirm both appear in the library, add them to a gallery
draft, and verify private preview and published playback. Verify a signed-out
request is denied. Automated tests use provider doubles and do not consume your
ImageKit quota or upload real media.
