#!/bin/bash
set -eu
mkdir -p .build
export CLANG_MODULE_CACHE_PATH="$PWD/.build/cache"
if [[ ! -f .build/pixels.a ]]; then
find Compositor -name '*.c' | while read f; do clang -target arm64-apple-macos26 -O2 -ICompositor/ThirdParty/libwebp -c "$f" -o ".build/${f//\//_}.o"; done
ar rcs .build/pixels.a .build/*.o
fi
find Compositor -name '*.swift' ! -name UpdateDriver.swift > .build/files
swiftc -whole-module-optimization -Onone -target arm64-apple-macos26 -swift-version 5 -default-isolation MainActor -enable-upcoming-feature NonisolatedNonsendingByDefault -module-name Compositor -import-objc-header Compositor/Compositor-Bridging-Header.h @.build/files .build/pixels.a -o .build/ZipPhoto
