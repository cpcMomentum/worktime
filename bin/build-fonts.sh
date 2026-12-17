#!/bin/sh
# SPDX-License-Identifier: AGPL-3.0-or-later
#
# Regenerates lib/Resources/fonts (composer fonts:build); needs php, composer and network.
set -eu

FONT_LIB_VERSION=4.12.1
ROOT=$(cd "$(dirname "$0")/.." && pwd)
WORK=$(mktemp -d)
trap 'rm -rf "$WORK"' EXIT

cd "$WORK"
composer require --no-interaction --no-progress --no-scripts "tecnickcom/tc-lib-pdf-font:$FONT_LIB_VERSION"
COMPOSER_BINARY=$(command -v composer) php vendor/tecnickcom/tc-lib-pdf-font/util/build_fonts.php

SRC="$WORK/vendor/tecnickcom/tc-lib-pdf-font/target/fonts"
DEST="$ROOT/lib/Resources/fonts"
rm -rf "$DEST"
mkdir -p "$DEST/freefont" "$DEST/core"
for f in freesans freesansb; do
    cp "$SRC/freefont/$f.json" "$SRC/freefont/$f.z" "$SRC/freefont/$f.ctg.z" "$DEST/freefont/"
done
cp "$SRC/freefont/LICENSE" "$SRC/freefont/README" "$DEST/freefont/"
cp "$SRC/core/helvetica.json" "$SRC/core/LICENSE" "$DEST/core/"
echo "Fonts written to $DEST (tc-lib-pdf-font $FONT_LIB_VERSION)"
