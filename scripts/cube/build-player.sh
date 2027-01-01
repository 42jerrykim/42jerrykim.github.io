#!/usr/bin/env bash
# 3D 재생기(cubing.js)를 몇 개의 파일로 묶어 static/js/vendor/cubing/에 넣는다.
# 버전을 올릴 때만 저장소 루트에서 다시 실행한다: bash scripts/cube/build-player.sh
set -euo pipefail

CUBING=0.66.1
ESBUILD=0.28.2
OUT="$(cd "$(dirname "$0")/../.." && pwd)/static/js/vendor/cubing"
WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"' EXIT

npm install --prefix "$WORK" --ignore-scripts --no-audit --no-fund "cubing@$CUBING" "esbuild@$ESBUILD"

# 받은 폴더 안에서는 아무것도 실행하지 않도록, 빌드는 별도의 빈 폴더에서 돌린다.
mkdir "$WORK/run"
cd "$WORK/run"
rm -rf "$OUT"
# --splitting: 3D 부분은 처음 필요할 때 불러오고, 공유 코드는 한 번만 실행되게 한다.
"$WORK/node_modules/.bin/esbuild" "$WORK/node_modules/cubing/dist/lib/cubing/twisty/index.js" \
  --bundle --splitting --format=esm --minify --target=es2022 --legal-comments=eof \
  --entry-names=twisty --chunk-names='chunk-[name]-[hash]' --outdir="$OUT"

# 묶음에 들어간 패키지의 라이선스를 함께 배포한다.
for pkg in cubing three random-uint-below @cubing/lazy-promise comlink; do
  dir="$WORK/node_modules/$pkg"
  [ -d "$dir" ] || continue
  for f in "$dir"/LICENSE*; do
    [ -f "$f" ] && cp "$f" "$OUT/LICENSE.$(echo "$pkg" | tr '/@' '--').$(basename "$f")"
  done
done
# cubing 패키지에는 라이선스 파일이 없어 출처와 라이선스를 여기에 남긴다.
cat > "$OUT/VERSION.txt" <<NOTICE
cubing $CUBING (bundled with esbuild $ESBUILD)
License: MPL-2.0 OR GPL-3.0-or-later (https://www.mozilla.org/MPL/2.0/)
Source: https://github.com/cubing/cubing.js
NOTICE
ls -l "$OUT"
