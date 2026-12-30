# Zip Photo

A free photo editor for your Mac, with Zip to help. Fix the light, remove a background, work in layers and export. No subscription, account or AI key. From [markadamsaz.com](https://markadamsaz.com).

- **On your Mac.** Your pictures and what you ask Zip stay on it.
- **Ask Zip.** Press Command + Shift + J and describe one change, like "this picture is too dark". Zip suggests a tool and opens a preview, and you decide whether to keep it. Typing your own words needs Apple Intelligence. Without it, pick from the list.
- **A full editor.** Layers, masks, brushes, text, shapes, filters and undo. It opens JPEG, PNG, HEIC, WebP, PDF, camera RAW and Photoshop files.
- **No tracking.** No analytics, ads or accounts, and no automatic updates.

Only edit photos you have permission to use, and keep a copy of the original.

## What you need

A Mac with Apple silicon (M1 or newer) and macOS 26 or newer.

## Install it

Download **ZipPhoto.dmg** from [Releases](https://github.com/markadamsaz/zip-photo/releases/latest), open it and drag Zip Photo to Applications. The app is not notarized by Apple, so your Mac shows a warning the first time.

## Build it

You need Apple's command line tools with Swift 6.3 and the macOS 26 SDK.

```bash
bash build-local.sh
bash package-local.sh
```

The app ends up in `.build/Zip Photo.app`. Delete `.build/pixels.a` after changing any C code. Use these scripts, not the original Xcode scheme, which has not been adapted to this version. The original tests are in `CompositorTests` and have not been run against it.

Test the intro with `node zip-tests/intro.cjs`.

Zip's part of the app is in `Compositor/AskZip.swift`, `Compositor/ZipIntent.swift`, `Compositor/ZipWelcome.swift` and `welcome`. The terms and privacy policy are in `legal`. Change the version in `ZipWelcome.swift` and the app asks people to agree again.

## Credits

Zip Photo is based on [Compositor](https://github.com/robbietilton/Compositor) 2.3.1 by Robbie Tilton and contributors, copyright Wonder Assembly LLC, shared under the [MIT License](LICENSE). This version has a new look, Ask Zip, a guided setup and its own terms and privacy policy. Automatic updates, control by other AI apps and the Volumetric Light filter are turned off. It is not made or endorsed by the Compositor project.

It includes [libwebp](Compositor/ThirdParty/libwebp/libwebp-COPYING.txt) by Google.

- [Terms of Service](legal/terms.md)
- [Privacy Policy](legal/privacy.md)
- [All credits](legal/credits.md)
