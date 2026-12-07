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
separate. Nothing imports the archive into the studio, `static/`, or production
bundle. Commands are local and make no network requests.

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
