#!/usr/bin/env bash
# Runs the Eynop APK on real phones of several brands in Firebase Test Lab (free Spark quota: 5 physical-device runs a day).
# Needs: gcloud signed in to a Firebase project, jq. Usage: scripts/device-lab.sh Eynop.apk [brands, space separated]
set -euo pipefail
APK="${1:?usage: device-lab.sh Eynop.apk [brand ...]}"; shift || true
if [ "$#" -gt 0 ]; then BRANDS=("$@"); else BRANDS=(Samsung Motorola Xiaomi Google OnePlus); fi
MAX="${MAX_DEVICES:-5}"   # the free daily quota is 5 physical-device runs

gcloud firebase test android models list --filter="form=PHYSICAL" --format=json > /tmp/models.json
DEVICES=()
for b in "${BRANDS[@]}"; do
  # newest Android version a phone of this brand supports, skipping deprecated models
  spec=$(jq -r --arg b "$b" '
    [ .[] | select((.manufacturer|ascii_downcase) == ($b|ascii_downcase))
          | select(((.tags // [])|index("deprecated")) | not)
          | { id: .id, v: ((.supportedVersionIds // []) | map(tonumber? // 0) | max) } ]
    | sort_by(.v) | reverse | .[0] // empty | "model=\(.id),version=\(.v),locale=en,orientation=portrait"' /tmp/models.json)
  if [ -n "$spec" ]; then echo "Brand $b -> $spec"; DEVICES+=("$spec"); else echo "Brand $b: no physical model offered today, skipped"; fi
  [ "${#DEVICES[@]}" -ge "$MAX" ] && break
done
[ "${#DEVICES[@]}" -gt 0 ] || { echo "No devices found"; exit 1; }

ARGS=(); for d in "${DEVICES[@]}"; do ARGS+=(--device "$d"); done
gcloud firebase test android run --type robo --app "$APK" "${ARGS[@]}" --timeout 5m
