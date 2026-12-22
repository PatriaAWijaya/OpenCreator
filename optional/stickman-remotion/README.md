# Optional stickman rendering component

This composition is not part of the default BINDER Media Studio build,
workspace install, lockfile, or distribution. It depends on Remotion,
which is distributed under the Remotion License, not an open source
license. Companies above the free tier need a Remotion Company License,
and redistributing or sublicensing Remotion as part of a product needs
written permission from Remotion.

Only build or use this component under your own Remotion license:

1. Install this folder's dependencies separately, outside the root
   workspace: `pnpm install --ignore-workspace` in this directory.
2. Build the component archive with
   `OPENCREATOR_INCLUDE_REMOTION_COMPONENT=1` set for
   `apps/desktop/scripts/prepare-stickman-runtime.mjs`.
3. Point the daemon at your component with
   `OPENCREATOR_REMOTION_COMPONENT_MANIFEST=/path/to/remotion-component.json`
   and, if the archive is local,
   `OPENCREATOR_REMOTION_COMPONENT_ARCHIVE=/path/to/Remotion-....tar.gz`.

Without that configuration the product reports stickman rendering as
unavailable and blocks stickman jobs before any model spend.
