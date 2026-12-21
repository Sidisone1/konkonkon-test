#!/usr/bin/env bash
# Génère assets/asr/quartz-bm-w8.onnx et quartz-bm.json depuis le modèle RobotsMali QuartzNet v1 (CC BY 4.0).
# Python : torch (CPU), numpy, PyYAML, onnx. Gratuit, aucune clé.
set -euo pipefail
temp=$(mktemp -d)
trap 'rm -rf "$temp"' EXIT
curl -fLsS 'https://huggingface.co/RobotsMali/stt-bm-quartznet15x5-v1/resolve/f3538d59834a0258ec69c2aa1f73a63520d5d42c/stt-bm-quartznet15x5-v1.nemo' -o "$temp/model.nemo"
(cd "$temp"; echo '48e358e196590bcf11e09929bc3488b8955a54a283e568f2db771d9a34617d0f  model.nemo' | sha256sum -c -)
tar xf "$temp/model.nemo" -C "$temp" ./model_config.yaml ./model_weights.ckpt
python scripts/exporter-quartz-bambara.py "$temp" assets/asr
ls -la assets/asr
