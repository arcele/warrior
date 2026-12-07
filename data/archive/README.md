# Historical research dataset — M3.5

This is a local research inventory, not a complete career chronology or a verified
paint archive. It contains **25 events, 26 appearances, and 26 initial looks**.
All reconstructed configurations start as `null`. No historical paint or attire
colors were inferred from the studio defaults, event names, or uninspected imagery.

## Files and boundaries

```text
data/archive/
  README.md
  events/
    1988/1988-01-24-royal-rumble.json
    …
    2014/2014-04-06-wrestlemania-xxx.json
  private/                 # optional owner-provided material; Git-ignored
```

One readable JSON file per event, under its actual event year. A file's basename
must equal its stable event ID. Initial IDs use `YYYY-MM-DD-event-slug`; do not
rename established IDs casually, even if an event's display name changes.
Dates are Gregorian `YYYY-MM-DD` calendar dates, never instants or timezone
conversions. Use `broadcastDate` separately when known. Omit unknown venue,
location, broadcast date, opponent, and participant fields rather than inventing
values. This seed deliberately leaves venues and locations unfilled.

Archive schema **1** is independent of studio schema **2** and template version
**2**. Contracts live in `src/lib/archive/models.ts`; framework-independent
validation lives in `validation.ts`. The Node-only file adapter and CLI are
separate. The M4a workspace loads a sanitized snapshot when its research flag is
enabled. Public builds include only eligible gallery looks and their display
metadata. Raw records and private material never go into `static/`.
CLI commands are local and make no network requests.

## Event, appearance, and look

Each event has `archiveSchemaVersion`, `id`, `name`, `date`, `promotion`,
`eventType`, `references`, and one or more `appearances`. Optional fields are
`broadcastDate`, `venue`, `location`, and `notes` (an array of strings).

- Event types: `ppv`, `television`, `house-show`, `special-event`, `other`.
- Each appearance has its own `id`, `type`, `description`, `broadcastStatus`,
  `researchStatus`, `references`, and nonempty `looks`. Optional `opponents`
  and `participants` are arrays of known names; `notes` records unresolved detail.
- Appearance types: `match`, `interview`, `promo`, `posedown`, `run-in`,
  `ceremonial`, `other`. Broadcast status is `televised`, `dark`, or `unknown`.
- Each look has `id`, nullable `configuration`, `observations`,
  `verificationStatus`, and `references`. Optional `description`, `assumptions`,
  and `notes` describe what it represents and what still needs research.
- Event IDs are unique across the dataset. Appearance IDs are unique within
  their event; look IDs within their appearance; reference IDs within each
  reference array. All IDs use lowercase alphanumeric segments separated by
  hyphens. Reference IDs can repeat at different scopes.

Separate entrance, interview, match, and ceremonial looks when the evidence
shows a distinction. Never assume all appearances at an event share paint.
Survivor Series 1990 already has `elimination-match` and `grand-finale`
appearances, with independent `ring-attire` looks. The candidate SummerSlam 1990
interview is an event-level research lead, not evidence about the cage-match look.

### Unknown is not absent

Historical observations are independent from a complete studio configuration:

```json
{
	"paint": { "outer-border": null, "pink-main": "#FF319F" },
	"outline": null,
	"attire": {
		"trunks": ["#FF319F"],
		"armbands": null,
		"wristbands": [],
		"tassels": [null, "#A4EF20", "#A4EF20"],
		"kneepads": null
	}
}
```

This is an illustrative format example, **not an event observation**. `paint:
null` means paint is wholly unresearched or not mapped to regions; individual
region values can also be `null`. Use region IDs for the template that actually
fits the evidence; do not force an incompatible design into `classic-3`.

For attire, `null` means unknown; `[]` means **confirmed absent**; `[null]` means
one observed swatch with an unknown color. Order and repeated colors matter.
`outline: null` means unknown; an observed outline may use
`{ "enabled": false, "color": null, "size": 0 }`, or independently unknown
settings. Size uses the studio's 0–5 thickness scale as an estimate, not a physical
measurement. Record that estimate in notes. There are no automatic conversions
between observations and studio colors.

### Status meanings

Appearance `researchStatus`:

- `unresearched`: inventory entry only; no completed visual research.
- `in-progress`: evidence gathering or reconstruction underway.
- `partial`: some appearance details are supported; gaps remain.
- `verified`: a researcher has documented the appearance's relevant claims and
  their evidence. This is a manual judgment, never a consequence of import.

Look/reference `verificationStatus`:

- `unverified`: lead, unreviewed reconstruction, or unsupported visual claim.
- `partial`: useful support with known gaps or corroboration outstanding.
- `verified`: the stated claim has been reviewed against identified evidence.

A reference's `scope` distinguishes `event-history` from `appearance-details`.
A verified event-history reference can confirm participation or a date without
verifying a single paint color. These statuses do not establish photo rights,
historical certainty, or the accuracy of every other field in the event.

Before verifying a reconstructed look, reconcile every unknown observation,
identify estimates in `assumptions`, and describe which references support which
claims. A complete configuration can remain useful and unverified indefinitely.

## Add or refine records

1. Copy a nearby event JSON file into `events/YYYY/<new-id>.json`.
2. Set its actual name/date/promotion/type and stable ID. Remove copied reference
   claims and any unsupported metadata.
3. Add one appearance per observed activity. Give each a distinct ID and an
   accurate `broadcastStatus`; dark matches belong to their event but were not
   televised PPV matches. Omit unknown opponents/participants.
4. Add a separately identified look for each configuration you intend to study.
   Start with `configuration: null`, `verificationStatus: "unverified"`,
   `observations.paint: null`, `observations.outline: null`, and all five attire
   fields set to `null`. An unresearched ceremonial appearance does not justify
   setting paint or accessories to “absent.”
5. Add notes and source links at their appropriate scope, then validate.

There is intentionally no command that creates events or looks automatically.
IDs must already exist before an import can target them.

## Import a studio reconstruction

Use Node.js 22.23.2 or compatible tooling after `npm ci` (including development
dependencies). The small runner reuses the already installed Vite TypeScript
resolver. No additional package is required.

Customize a look in the studio and use **Copy link**. Import that full URL:

```sh
npm run archive:import -- \
  --event 1990-04-01-wrestlemania-vi \
  --appearance main-event \
  --look ring-attire \
  --url '<full studio URL containing ?look=...>' \
  --assumption 'Describe any color or outline value estimated for this reconstruction'
```

Or provide only the encoded `look` value with `--payload '<encoded value>'`.
Do not pass both. `--assumption` is optional and repeatable; document all actual
estimates, including any retained studio defaults that lack historical evidence.
Use `--overwrite` explicitly to replace a non-null reconstruction.
`npm run archive:import -- --help` shows the options.

The importer calls the existing M3a decoder and exact template registry. It
stores only the decoded, canonical `StudioConfiguration` JSON, including its
schema/template versions, paint, optional outline, and ordered/empty/repeated
attire arrays. It never fetches the supplied URL or stores a localhost URL or
encoded payload as the reconstruction. Invalid, duplicate, oversized, or
unsupported `look` inputs are errors; defaults are never substituted.

All records are validated before writing. Existing references, observations,
notes, and non-target looks are preserved. Imports append a research caution and
optional assumptions, and always reset the target look's status to `unverified`,
including on overwrite. Appearance research status is not changed automatically.

Writes use the existing Prettier configuration and an atomic temporary-file
replacement. If the source changed since loading, import stops. Invalid input,
missing targets, invalid datasets, or blocked overwrites leave the original
records untouched. Failed writes clean up their temporary files. Do not run
concurrent editors/imports against the same event; the change check is not a
multi-process locking service.

## Research references and private assets

Each reference needs `id`, `type`, `title`, `scope`, and `verificationStatus`.
Optional fields are `url`, `directImageUrl`, `localImagePath`, `videoTimestamp`,
`page`, `credit`, `accessedOn`, and `notes`.

Reference types: `photo`, `screenshot`, `video`, `webpage`, `event-results`,
`magazine`, `other`. Links must be absolute HTTP(S) URLs without credentials.
Timestamps use `MM:SS` or `HH:MM:SS`; page numbers/ranges are strings.
`accessedOn` records a successful text/resource access date, not proof that a
photograph or video was inspected. Failed attempts are described in notes.

Use notes to record attribution uncertainty, the precise claim supported,
frame/page details, estimates, and any differences between visual and documentary
research. Record photographer/publisher/copyright information in `credit` when
established; do not infer a photographer from a hosting site.

External links are stored as research pointers only. Do not download, scrape,
hotlink, embed, or commit third-party photographs/screenshots without explicit
owner approval and appropriate rights. A direct image URL is metadata, not
permission to display it. SVG template artwork is separate from reference media.

For owner-provided private material, manually place authorized files under
`data/archive/private/` and reference them with that repo-relative prefix.
Absolute paths, traversal, and public asset paths are rejected. The directory is
excluded from Git and formatting and is outside SvelteKit's production assets.
Private files need not exist on every collaborator's machine for validation to
pass. No placeholder image files are generated. Do not move private research
material into `static/` or import it into frontend code.

## Initial leads and research limitations

The seed comes from the owner's 25-event list, not an independent complete-career
fact check. It has 11 references across event, appearance, and look scopes.
Text-only link checks were performed on **2026-12-06**:

- WWE's WrestleMania VI article confirms Warrior/Hogan participation; WWE's
  SummerSlam 1992 page supports participation and the event date. Their scoped
  documentary references are marked verified; visual looks remain unverified.
- WCW 1998 secondary results contain both seeded event entries; corroboration
  remains open. The 1992 broadcast-date reference is secondary and unverified.
- The Rick Rude article, Royal Rumble 1990 review, and Dailymotion page text were
  accessible. No associated photograph, screenshot, or video was inspected.
- The WrestleMania ring-gear gallery exposed a shell without an identified image.
- IMDb and the promo screenshot blog were inaccessible through the research
  tool. Their supplied URLs are retained as unverified leads, with failed access
  noted. Availability can change.

No historic paint colors, image attribution, frames, or timestamps were verified
in this milestone. Remaining inventory entries require documentary corroboration
as well as visual research. Empty reference arrays make that gap explicit.

### Shared resources (unreviewed leads)

- [WWE photo gallery](https://www.wwe.com/superstars/ultimatewarrior/the-many-faces-of-ultimate-warrior-photos)
- [Cagematch match inventory](https://www.cagematch.net/?id=2&nr=84&page=4)
- [Online World of Wrestling profile](https://www.onlineworldofwrestling.com/profile/ultimate-warrior/)
- [The History of WWE](https://thehistoryofwwe.com/)
- [Wrestling Figure Database](https://wrestlingfiguredatabase.com/)
- [Wrestling History profile](https://legacyofwrestling.com/UltimateWarrior.html)

Do not assign the general WWE gallery to events without supporting evidence.
Action figure designs are secondary leads, not definitive photographic evidence.
These shared resources were recorded from the supplied prompt, not all accessed.

## Validate and test

```sh
npm run archive:validate   # read-only: all event files, unique IDs and configurations
npm test                  # includes schema, inventory and real temporary-file import tests
npm run check
npm run lint
npm run build
```

The read-only validator checks required/unknown fields, enums, dates, scoped IDs,
references, unknown/absent observations, studio configurations, filenames, and
year directories. It prints counts and exits nonzero on failure. It does not
rewrite files, fetch links, verify historical truth, inspect private images, or
promote research status. Symlinked event entries are rejected. Formatter commands
may intentionally rewrite tracked JSON; they are separate from validation.

## M4a — Collection & research workspace

The existing dataset now drives three static-compatible routes:

- `/`: the existing studio. Without research context it cannot write archive records.
- `/collection`: inventory, search, filters, derived progress, and event workspaces.
- `/gallery`: saved reconstructed looks only, never default/undocumented previews.

Event workspaces use `/collection?event=<id>` with optional `appearance` and
`archiveLook` selections. The research studio uses
`/?researchEvent=<id>&appearance=<id>&archiveLook=<id>`. These query-based views
work with the existing static adapter; there are no production API routes or
server-dependent event URLs. The `look` configuration codec is unchanged.

### Enable research mode

Both flags default off. Copy `.env.example` to `.env.local` and set:

```dotenv
VITE_RESEARCH_MODE=true
WARRIOR_LOCAL_RESEARCH=true
```

Run `npm run dev` and use the printed loopback URL. Restart Vite after changing
flags. Alternatively, on a POSIX shell:

```sh
VITE_RESEARCH_MODE=true WARRIOR_LOCAL_RESEARCH=true npm run dev
```

`VITE_RESEARCH_MODE` is the build-time UI/data flag. It enables navigation,
collection browsing, gallery, and research editing. It is **not authentication**
or an authorization boundary. Anyone who can access an enabled static test
site can read its published snapshot. `flags.ts`/`mode.ts` centralize the flag
handling; `publicEvent()` is the publication boundary, and the middleware has
an independent request/persistence boundary for future authorization integration.

`WARRIOR_LOCAL_RESEARCH` separately enables local persistence and private-image
access. It requires the UI flag, the Vite development server, loopback socket and
Host addresses, and same-origin requests. Build and preview never register the
write middleware, even if both environment variables are true. The UI capability
is compiled from those checks; it is not trusted by the save service. There are
no accounts, roles, authentication flows, or production write APIs.

For a static test deployment, set only `VITE_RESEARCH_MODE=true` in the build
environment, then run `npm run build`. Rebuild to change that flag. Set it to
`false` (or leave it unset) to omit research navigation and all event data from
the generated page payloads. Direct collection/gallery routes then show an
off-mode explanation. No hosting or adapter changes are needed.

### Progress, filters, and reference availability

All statistics come from the loaded event records:

- Events = number of event records; appearances = sum of their appearance lists.
- Reconstructed looks = looks with a non-null, validated StudioConfiguration.
- Verified looks = reconstructed looks whose own verification status is verified.
- Pending looks = all looks minus verified reconstructed looks. This includes
  unverified saved reconstructions as well as looks needing reconstruction.
- Events with images = events with an available local visual reference checked
  by the local service. Missing files and documentary-only images do not count.
- Events with visual leads = events with a local visual reference, external image
  source, or explicitly identified visual research lead. Documentary citations
  alone never qualify. Per-year progress counts saved looks against total looks.

The optional reference field `visualKind` extends archive schema 1 compatibly:
`image-source`, `visual-lead`, or `documentary`. The previously supplied visual
leads have explicit metadata; their links and verification uncertainty are
preserved. Unannotated webpages/videos are not assumed to contain usable visual
evidence. Appearance-scoped photos, screenshots, or direct image URLs identify
an image **source**, not a verified or locally available image. Event-history
scope, event-results type, or documentary classification takes precedence.

Collection filters include available images, visual leads, saved configurations,
missing reconstructions, all-look verification, year, and promotion. Search
covers event names, actual/broadcast dates, descriptions, opponents, and known
participants. Oldest-first is the default; newest-first is available. Gallery
filters independently select saved looks by year, promotion, and verification.
Different looks are never collapsed because their colors happen to match.

### Research and save locally

1. Open an event from the collection. Select its appearance and look.
2. Use **Start reconstructing** or **Edit this reconstruction**. The existing
   PaintMask, color controls, ordered attire arrays, Randomize, Reset All, and
   sharing are reused. A context strip identifies the active record on mobile
   as well as desktop. Unknown looks start from editable studio defaults with
   a warning; those defaults are not evidence.
3. Inspect local reference images beside the editor on wider screens, or below
   it on stacked layouts. Switch images or open the larger view. External
   sources remain descriptive links in a separate tab; they are never embedded
   or fetched by the application.
4. Edit notes/assumptions and research status in the panel. Use **Edit reference
   metadata**, choose a scope/reference, and apply that metadata to the draft
   before saving. The form supports title, type, URL, evidence/visual scope,
   timestamp, page, attribution, notes, and optional local path. References can
   be added or updated; file upload and reference deletion are not implemented.
5. **Save to collection** validates and writes the exact existing event,
   appearance, and look. Replacing a changed existing reconstruction requires
   an explicit checkbox. Other appearances/looks, observations, metadata and
   references remain intact. There is no automatic observation completion or
   historical verification. Changing the configuration resets the proposed
   verification to unverified; selecting a verification status is explicit.
6. Success means the actual local JSON file was atomically replaced. The shared
   page state immediately updates the collection and gallery without a manual
   refresh. Open a saved card in research mode to edit that record, or use its
   ordinary studio link for experimentation without a collection save action.
7. Add another stable look ID from the event workspace as needed. A new look
   starts with null configuration and unknown observations. Existing IDs are
   never renamed by these forms.

Unsaved research drafts trigger internal-navigation and page-unload warnings.
Browser restrictions can suppress native unload prompts. Reference-editor drafts
must be applied before save/export. Historical observations are displayed for
comparison; edit their structured values in the underlying JSON when researching
field-specific evidence. The UI never infers them from a reconstruction.

### Private images

Manually place authorized PNG, JPEG, or WebP files (at most 10 MB) under
`data/archive/private/`, then add their relative path to a reference. There is
no upload API, arbitrary-file API, remote fetcher, screenshot extractor, or video
downloader. File extension, signature, size, real path, and symlink containment
are checked before serving. Only a referenced resource key can request an image.
A missing/unsupported file is not classified as available.

Private files stay Git-ignored, outside `static/` and production assets. Vite
also denies direct HTTP access to `data/archive/**`; local images are served
only by the checked loopback research route, with no-store/nosniff headers.
Reference-image paths are not exposed through public static snapshots.

### Local write boundaries and stale edits

The development middleware exposes only archive snapshot reads, referenced image
reads, and narrowly scoped research edits. POST saves require a matching Origin,
loopback remote/local addresses and Host, JSON content type, and a body no larger
than 256 KB. Event/appearance/look identifiers cannot be filesystem paths. The
complete updated record is validated using the existing archive validator and
configuration importer before the shared atomic writer runs.

Saves include the expected SHA-256 event revision. A newer file causes a conflict
rather than a silent overwrite. The shared writer also uses an exclusive per-file
lock, so CLI imports and local research saves coordinate. Temporary/lock files
are excluded from Git/formatting and skipped by archive reads. After a process
crash, a lock may require manual removal, **only after confirming no writer is
active**. Ordinary validation failures create no event changes.

A conflict leaves the current draft visible. Copy any needed work, then use
**Reload current event data** and reconcile with the newer record. There is no
automatic merge service, browser-storage archive, or conflict-free collaboration.
Changes made to files outside this app are loaded through that reload action or
on a fresh page load, not a background watcher.

### Static export and publication privacy

Enabled static builds contain a validated public projection, not raw event JSON.
All event, appearance, look, and reference notes, all look assumptions, and all
references containing private local image paths are omitted. Local development
loads the complete private record through the loopback service before enabling
research editing. Other public metadata, external source URLs, observations and
saved configurations are published when the research flag is enabled; do not put
confidential material into public title/description/URL fields.

On static hosting the panel says **Export only**. **Prepare event JSON** validates
the updated record, then offers a JSON download, clipboard copy, and selectable
manual-copy text. Exported data contains the complete published event plus the
current edits; no encoded URL replaces the stored configuration. The messages
explicitly state that repository files have not been written. Existing share
links continue to work independently.

Because private metadata is intentionally missing from the static snapshot,
**merge exported edits into the corresponding local record after review** instead
of blindly replacing a private source file. Preserve omitted private notes,
assumptions and image references. Validate the resulting archive before committing.
A static export is not included in saved gallery counts until incorporated into
the repository and rebuilt (or loaded through the local development service).

New looks created on static hosting are explicitly marked in-memory session
drafts so they can be reconstructed and exported without inventing a saved
history. They are not authoritative browser storage and do not enter the saved
gallery. Download/copy exports to keep work before leaving; reloading discards
unpersisted session drafts.
