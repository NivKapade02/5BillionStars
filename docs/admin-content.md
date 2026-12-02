# Website content management

Sign in through `/admin/login`, then choose **Website Content** in the dashboard,
or open `/admin/content`. The existing designated Firebase administrator is the
only account allowed to save or publish content.

## Images

Direct uploads are now available through **Images & Videos** and the **Choose
from library** buttons. See [media server setup](admin-media.md). The ImageKit
dashboard/manual URL steps below remain an alternative.

1. Open **ImageKit** beside an image field and sign in to your ImageKit account.
2. Upload your image to the ImageKit media library. Prefer compressed images
   sized appropriately for their location; avoid uploading full camera originals.
3. Copy the file's delivery URL, for example
   `https://ik.imagekit.io/5billionstars/banner/sunset.jpg`.
4. Paste it in the section's image field and check the preview. The account
   endpoint alone, or `/path/to/`, is not a real image file.
5. Enter descriptive alternative text where offered. Banner backgrounds remain
   decorative and have a descriptive slide label for navigation.

Existing bundled image paths remain supported. New image references must use
the `https://ik.imagekit.io/5billionstars/` account. The ImageKit private key is
configured only on the media server and must never be added to the Angular
application. Direct uploads obtain short-lived authorization from that server.

Changing a gallery photo's main source also updates its thumbnail and small
image URL; these can subsequently be edited individually. Existing video URLs
remain available. New media URLs must also use the configured ImageKit account.
Removing an item removes only the website reference. Delete unused hosted files
manually in ImageKit, after checking they are not used in another section.

## Drafts, preview and publication

Select a section to edit its headings, descriptions, image references, alt text,
and lists. Expand an item to edit it; use Add, Remove, Move up and Move down for
repeatable marketing items. The two stay offerings and their booking prices and
identifiers remain controlled by the booking implementation.

**Save draft** persists private changes. **Preview** opens the actual home or
events components in a modal with only that section's unsaved edits applied.
Nothing is stored in public URLs or browser storage, and closing the preview
clears the override. **Publish section** atomically saves the draft, published
section and an admin activity entry. Other sections keep their published values.
The screen warns before discarding unsaved edits or leaving the page.

If another session changed the draft or published section since loading it,
saving is rejected. Copy edits you want to retain, reload the section and reapply
them. A failed save leaves the editor's content in place. Reloading requires an
online Firestore response, so an old cached document is not silently overwritten.

## Storage and deployment

`siteContentDrafts/{section}` stores private drafts; `siteContent/{section}`
stores publicly readable published content. Each has `content`, `revision`,
`actor` and `updatedAt`; published records also identify their `adminActivity`
entry through `activityId`. There is no migration or seeding requirement:
the editor starts from bundled defaults when documents do not exist.

Deploy both the application and the Firestore rules:

```powershell
npm run build
npx firebase deploy --only firestore:rules,hosting --project billionstars-5077e
```

Firebase stays on Spark; ImageKit hosts uploaded media. Publication updates
open public pages through a Firestore listener. Prerendered HTML retains the
bundled default copy; changing published content does not regenerate that HTML.
Updating the bundled defaults and rebuilding is required when search engines
must receive updated prerendered copy or structured data. Existing FAQ JSON-LD
also remains based on bundled FAQ defaults.

The initial page retains its default content if Firestore is unavailable; after
a successful load it retains its last valid content on a later connection error.
One public listener reads up to one document per published section; these reads
count toward Spark quotas. Monitor Firebase and ImageKit usage separately.

## Checks

```powershell
npm test -- --watch=false --browsers=ChromeHeadless
npm run test:firestore
npm run build
```

Manually verify an ImageKit image, Save draft, reload persistence, private preview,
Publish, and the public page in a separate signed-out tab. Open a section in two
admin tabs to verify stale saves fail. Check the editor on a narrow viewport and
with keyboard navigation. Confirm invalid URLs and broken image previews show
errors, and empty filtered galleries do not break the page.
