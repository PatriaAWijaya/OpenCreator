# Third Party Notices

BINDER Media Studio is derived from OpenCreator, licensed under the
Apache License 2.0. See LICENSE and NOTICE.

The default package does not include Remotion, any @remotion package,
mediabunny, any @mediabunny encoder, or rvfc-polyfill. Stickman
rendering is an optional component under `optional/stickman-remotion`
that is not part of the default build or distribution and requires the
user's own Remotion license.

## jassub 2.5.23

Used for ASS subtitle preview in the web interface. Declared license
expression: LGPL-2.1-or-later AND (FTL OR GPL-2.0-or-later) AND MIT AND
MIT-Modern-Variant AND ISC AND NTP AND Zlib AND BSL-1.0.

For the FreeType component, this product elects the FreeType License
(FTL), not the GPL option. Portions of this software are copyright
(C) The FreeType Project (www.freetype.org). All rights reserved.

The bundled WebAssembly files are separate files that can be replaced.
They contain libass (ISC), FriBidi (LGPL-2.1-or-later), and FreeType
(FTL as elected above). The LGPL-2.1 text is in
`licenses/LGPL-2.1.txt`. Corresponding source for the LGPL components
is available from the upstream projects (jassub:
https://github.com/ThaUnknown/jassub, FriBidi:
https://github.com/fribidi/fribidi, libass:
https://github.com/libass/libass) and, for three years from
distribution, on written request to the distributor of this package.
Nothing in this product's terms prohibits replacing the WebAssembly
files or reverse engineering for debugging such replacement.

Local modification: `patches/jassub@2.5.23.patch` sets
`desynchronized: false` in the canvas renderers and removes the
side-effect import of rvfc-polyfill (GPL-3.0), which is not bundled.
The host provides native `requestVideoFrameCallback` or the
independent fallback in
`apps/web/src/features/dashboard/video-frame-callback.ts`.

## sharp 0.35.5 and libvips

sharp is licensed under Apache-2.0. The prebuilt libvips binaries
(@img/sharp-libvips-*) are licensed under LGPL-3.0-or-later and are
shipped as separate native library files that can be replaced. The
LGPL-3.0 and GPL-3.0 texts are in `licenses/LGPL-3.0.txt` and
`licenses/GPL-3.0.txt`. Corresponding source is available from
https://github.com/libvips/libvips and
https://github.com/lovell/sharp-libvips and, for three years from
distribution, on written request to the distributor of this package.
Nothing in this product's terms prohibits replacing the libvips
library or reverse engineering for debugging such replacement.

## caniuse-lite

Build-time data from caniuse.com, licensed under CC-BY-4.0.
Attribution: Can I use... (https://caniuse.com), data by Alexis Deveria
and contributors.

## Other components

All other bundled JavaScript dependencies are under permissive
licenses (MIT, ISC, Apache-2.0, BSD, BlueOak-1.0.0, and similar) as
recorded in `pnpm-lock.yaml`. Their license texts ship inside their
package directories in the distributed dependency tree.
