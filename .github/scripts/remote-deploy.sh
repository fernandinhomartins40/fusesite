#!/usr/bin/env bash
# Deploy do FUSE MCP na VPS. Roda só pelo workflow "Build and deploy FUSE MCP", via ssh,
# depois do docker login. Nunca à mão.
#
# Entrada: FUSE_IMAGE (imagem por digest) e FUSE_ADMIN_KEY (opcional, lida pelo compose).
# Sobe a imagem nova e confere /health. Se a nova não subir ou não responder, volta para a
# imagem que estava rodando antes e sai com erro. O serviço não guarda dados, então a volta
# é só de imagem.
set -Eeuo pipefail

APP_DIR="${APP_DIR:-/opt/fuse-mcp-platform}"
HEALTH_ATTEMPTS="${HEALTH_ATTEMPTS:-30}"
HEALTH_SLEEP="${HEALTH_SLEEP:-2}"
CTR=fuse-criativos

: "${FUSE_IMAGE:?FUSE_IMAGE ausente}"
case "$FUSE_IMAGE" in
  *@sha256:*) ;;
  *) echo "ERRO: imagem sem digest: $FUSE_IMAGE" >&2; exit 1 ;;
esac
nova="$FUSE_IMAGE"
# Cada chamada do compose recebe a imagem de forma explícita; nada fica no ambiente.
unset FUSE_IMAGE

cd "$APP_DIR"

compose() {
  local imagem="$1"
  shift
  FUSE_IMAGE="$imagem" docker compose -f compose.production.yaml "$@"
}

responde() {
  local _
  for _ in $(seq 1 "$HEALTH_ATTEMPTS"); do
    if curl --fail --silent --show-error -o /dev/null http://127.0.0.1:3100/health; then
      return 0
    fi
    sleep "$HEALTH_SLEEP"
  done
  return 1
}

anterior="$(docker inspect -f '{{.Config.Image}}' "$CTR" 2>/dev/null || true)"

compose "$nova" pull
if compose "$nova" up -d --no-build --remove-orphans && responde; then
  echo "Deploy OK: $nova"
  exit 0
fi

echo "ERRO: a versão nova não ficou de pé." >&2
compose "$nova" ps || true
compose "$nova" logs --tail=100 || true

if [ -n "$anterior" ] && [ "$anterior" != "$nova" ]; then
  echo "Voltando para a versão anterior: $anterior" >&2
  if compose "$anterior" up -d --no-build --remove-orphans && responde; then
    echo "Versão anterior de volta no ar. O deploy falhou." >&2
  else
    echo "ERRO GRAVE: a versão anterior também não respondeu." >&2
  fi
else
  echo "Sem versão anterior para voltar." >&2
fi
exit 1
