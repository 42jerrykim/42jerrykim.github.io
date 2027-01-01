#!/bin/sh
# Linux/macOS 빌드. 사용: ./build.sh [출력 디렉터리]   SANITIZE=1 이면 ASan·UBSan을 켠다.
set -eu
here=$(cd "$(dirname "$0")" && pwd)
out=${1:-"$here/build"}
mkdir -p "$out"
flags="-O1 -g -Wall -Wextra"
if [ "${SANITIZE:-0}" = 1 ]; then
    flags="$flags -fsanitize=address,undefined -fno-omit-frame-pointer -fno-sanitize-recover=undefined"
fi
CC=${CC:-gcc}
CXX=${CXX:-g++}
$CC $flags -std=c11 -c "$here/src/subtitle.c" -o "$out/subtitle.o"
$CC $flags -std=c11 -c "$here/src/vendor_audio.c" -o "$out/vendor_audio.o"
$CXX $flags -std=c++17 -pthread "$here/src/mediad.cpp" "$out/subtitle.o" "$out/vendor_audio.o" -o "$out/legacy-mediad"
$CXX $flags -std=c++17 -c "$here/src/client.cpp" -o "$out/client.o"
$CC $flags -std=c11 -c "$here/src/client_demo.c" -o "$out/client_demo.o"
$CXX $flags "$out/client_demo.o" "$out/client.o" -o "$out/client_demo"
echo "built: $out/legacy-mediad $out/client_demo"
