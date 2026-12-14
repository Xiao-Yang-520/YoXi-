#!/usr/bin/env bash
# 在 macOS 上构建未签名 IPA（不做任何签名，签名交给用户自己处理）
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
APP_NAME="ToolBox"
BUILD="$ROOT/build"
BUNDLE="$BUILD/Payload/$APP_NAME.app"

rm -rf "$BUILD"
mkdir -p "$BUNDLE" "$ROOT/dist"

SDK="$(xcrun --sdk iphoneos --show-sdk-path)"
echo "SDK: $SDK"
xcodebuild -version || true

# 1. 编译 arm64 可执行文件
xcrun --sdk iphoneos swiftc \
  -sdk "$SDK" \
  -target arm64-apple-ios14.0 \
  -O \
  -parse-as-library \
  -module-name "$APP_NAME" \
  -o "$BUNDLE/$APP_NAME" \
  "$ROOT/ios/Sources/App.swift"

# 2. 编译图标与启动色
xcrun actool "$ROOT/ios/Assets.xcassets" \
  --compile "$BUNDLE" \
  --platform iphoneos \
  --minimum-deployment-target 14.0 \
  --target-device iphone \
  --app-icon AppIcon \
  --output-partial-info-plist "$BUILD/asset-info.plist"

# 3. Info.plist 与图标信息合并
cp "$ROOT/ios/Info.plist" "$BUNDLE/Info.plist"
cp "$ROOT/ios/Resources/splash-icon.png" "$BUNDLE/splash-icon.png"
python3 - "$BUNDLE/Info.plist" "$BUILD/asset-info.plist" <<'PY'
import plistlib, sys
info_path, asset_path = sys.argv[1], sys.argv[2]
with open(info_path, "rb") as f:
    info = plistlib.load(f)
with open(asset_path, "rb") as f:
    asset = plistlib.load(f)
for key in ("CFBundleIcons", "CFBundleIcons~ipad", "CFBundleIconName"):
    if key in asset:
        info[key] = asset[key]
info["CFBundleSupportedPlatforms"] = ["iPhoneOS"]
info["DTPlatformName"] = "iphoneos"
with open(info_path, "wb") as f:
    plistlib.dump(info, f)
print("asset keys:", list(asset.keys()))
PY

chmod +x "$BUNDLE/$APP_NAME"
printf 'APPL????' > "$BUNDLE/PkgInfo"

# 4. 打包成 ipa
cd "$BUILD"
rm -f "$ROOT/dist/ToolBox-unsigned.ipa"
zip -qry "$ROOT/dist/ToolBox-unsigned.ipa" Payload
cd "$ROOT"
ls -lh dist/ToolBox-unsigned.ipa
echo "done"
