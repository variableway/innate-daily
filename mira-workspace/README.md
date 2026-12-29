# Mira Workspace

Standalone Next.js prototype for task-centered Agent / Team collaboration. Domain contracts and the deterministic runtime live in `packages/mira-core` (`@mira/core`); this product contains only standalone UI, adapters, routes and tests.

## Run and verify

`@mira/core` is not an npm dependency. `tsconfig.json` maps it to the local `packages/mira-core/src/index.ts` through `paths`, so the project is self-contained.

```bash
pnpm install
pnpm dev
pnpm typecheck
pnpm lint
pnpm build
```

When a preview server already uses `.next`, create an isolated production build without stopping it:

```bash
MIRA_NEXT_DIST_DIR=.next-build pnpm build
```

## Module structure

- `app/`: App Router entries and CSS token composition only.
- `modules/messages/`: conversation directory, home, message thread and model-aware Composer.
- `modules/browser/`: browser chrome, same-origin DOM selection, annotations and Agent / Team forwarding.
- `modules/tasks/`: work list, filters, status summaries and new-work dialog.
- `modules/work/`: Focused Work with resumable WorkSessions and continued conversation.
- `modules/members/`: unified Agent / Team directory and target selectors.
- `modules/files/`, `modules/automations/`, `modules/activity/`: their respective business pages.
- `modules/tools/`: independent right-side tool panels.
- `modules/workspace/`: navigation, shell and shared workspace presentation.
- `components/ui/`: shared basic Radix / shadcn controls.
- `runtime/adapters/standalone/`: the single `MockMiraRuntime` instance and React provider.
- `packages/mira-core/`: `@mira/core` — domain contracts, agent profiles and the mock runtime; has its own `tsconfig.json` and tests in `tests/`.

Every business module keeps page containers under `pages/`, presentational components under `components/`, and private logic under `lib/` where needed. Next.js-specific code is restricted to `app/` and configuration.

## Runtime behavior

- All targets come from shared `agentProfiles`; people, the coordinator and teams use the same directory in Messages, Members, Browser and Work.
- Browser **保存并发送** calls `forwardAnnotation`, creates or resumes the selected target session, sends the structured annotation envelope, and returns an immediate mock reply.
- Composer model options are constrained by the target `modelPolicy`. Runtime messages retain the selected target, model, Work and annotation context.
- Clicking a work item calls `openWork(workId, agentId)` and enters Focused Work. Returning to the list and reopening restores the same `runtimeSessionId` and history. Switching the executor creates an independent `(workId, agentId)` session.
- New work remains available from **新建事项**, including target Agent / Team selection.

## In-browser annotations

Open `?view=browser` or click the globe in the left Dock. The default `/browser-demo` page is same-origin, so the parent workspace can inspect its DOM. Choose **标注页面**, click an element, then save locally or choose a target and send. Records are stored in `localStorage` under `mira-browser-annotations-v1`.

External HTTP(S) URLs can be loaded when the target site permits iframe embedding. Cross-origin DOM inspection is intentionally blocked by browser security; production annotation for arbitrary sites requires a browser extension or a controlled proxy/rendering service.

With the development server running, execute the browser suite using installed system Chrome:

```bash
pnpm test:browser
```

The suite verifies annotation persistence, Person and Team forwarding, model-aware multi-turn chat, Focused Work status / resume / executor switching, and new-work creation. Screenshots are written to `test-results/`. Set `CHROME_PATH` or `MIRA_TEST_URL` to override the defaults.

## Design tokens

- `app/tokens.css`: light / dark semantic colors and shadows only.
- `app/fonts.css`: font families, sizes, line heights and weights.
- `app/radii.css`: control / card / panel / dock / popover / pill radii and Dock spacing.
- `app/globals.css`: Tailwind mappings and base rules only.

Components consume semantic utilities such as `bg-card`, `text-muted-foreground`, `rounded-panel`, `rounded-dock`, and `shadow-dock`; they do not own raw palette values.
