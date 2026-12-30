#!/bin/bash
set -eu
dir=".build/Zip Photo.app/Contents"
mkdir -p "$dir"/{Resources,MacOS}
cp .build/ZipPhoto "$dir/MacOS/ZipPhoto"
cp -R welcome legal art/icon/AppIcon.icns Compositor/Resources/*.bin LICENSE "$dir/Resources/"
python3 - "$dir" <<'PY'
import plistlib,sys
p=plistlib.loads(open('Config/Info.plist','rb').read().replace(b'Compositor',b'Zip Photo'))
p={k:v for k,v in p.items() if not k.startswith('SU')}
p.update(CFBundleName='Zip Photo',CFBundleDisplayName='Zip Photo',CFBundleIdentifier='com.markadamsaz.zipphoto',CFBundleExecutable='ZipPhoto',CFBundleIconFile='AppIcon.icns',CFBundlePackageType='APPL',CFBundleVersion='1',CFBundleShortVersionString='1.0.0',LSMinimumSystemVersion='26.0',NSHighResolutionCapable=True,NSHumanReadableCopyright='Zip Photo • Mark Adams • Based on Compositor © 2026 Wonder Assembly LLC')
plistlib.dump(p,open(sys.argv[1]+'/Info.plist','wb'))
PY
codesign --force --sign - ".build/Zip Photo.app"
