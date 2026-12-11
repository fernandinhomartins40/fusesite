#!/usr/bin/env bash
# Testa .github/scripts/remote-deploy.sh sem Docker: docker, curl e sleep falsos no PATH.
# O docker falso lê FUSE_IMAGE do ambiente, como o compose faz com ${FUSE_IMAGE}.
set -uo pipefail

RAIZ="$(cd "$(dirname "$0")/../../.." && pwd)"
SCRIPT="${DEPLOY_SCRIPT:-$RAIZ/.github/scripts/remote-deploy.sh}"
FALHAS=0; TOTAL=0

confere() { # descrição, condição
  TOTAL=$((TOTAL + 1))
  if eval "$2"; then echo "  ok  $1"; else echo "  FALHOU  $1"; FALHAS=$((FALHAS + 1)); fi
}

prepara() {
  T="$(mktemp -d)"; mkdir -p "$T/bin" "$T/app"
  cat > "$T/bin/docker" <<'D'
#!/usr/bin/env bash
case "$1" in
  inspect) [ -s "$ESTADO/rodando" ] || exit 1; cat "$ESTADO/rodando"; exit 0 ;;
esac
img="${FUSE_IMAGE:-}"
case " $* " in
  *" pull"*) echo "pull $img" >> "$ESTADO/log"; grep -qxF "$img" "$ESTADO/pull_falha" 2>/dev/null && exit 1; exit 0 ;;
  *" up "*) echo "up $img" >> "$ESTADO/log"; grep -qxF "$img" "$ESTADO/up_falha" 2>/dev/null && exit 1; echo "$img" > "$ESTADO/rodando"; exit 0 ;;
esac
exit 0
D
  cat > "$T/bin/curl" <<'C'
#!/usr/bin/env bash
img="$(cat "$ESTADO/rodando" 2>/dev/null)"
[ -n "$img" ] && ! grep -qxF "$img" "$ESTADO/sem_resposta" 2>/dev/null
C
  printf '#!/bin/sh\nexit 0\n' > "$T/bin/sleep"
  chmod +x "$T/bin/"*
  : > "$T/log"
}

roda() {
  ( export PATH="$T/bin:$PATH" ESTADO="$T" APP_DIR="$T/app" HEALTH_ATTEMPTS=3 HEALTH_SLEEP=0
    FUSE_IMAGE="$1" bash "$SCRIPT" ) > "$T/saida" 2>&1
  echo $? > "$T/codigo"
}

V1=ghcr.io/x/fusesite@sha256:v1
V2=ghcr.io/x/fusesite@sha256:v2

echo "1. versão nova responde"
prepara; echo "$V1" > "$T/rodando"; roda "$V2"
confere "sai com 0" '[ "$(cat $T/codigo)" = 0 ]'
confere "a nova está rodando" '[ "$(cat $T/rodando)" = "$V2" ]'
confere "baixou a nova" 'grep -qx "pull $V2" "$T/log"'

echo "2. versão nova sobe mas não responde"
prepara; echo "$V1" > "$T/rodando"; echo "$V2" > "$T/sem_resposta"; roda "$V2"
confere "sai com 1" '[ "$(cat $T/codigo)" = 1 ]'
confere "a anterior volta a rodar" '[ "$(cat $T/rodando)" = "$V1" ]'
confere "avisa que a anterior voltou" 'grep -q "Versão anterior de volta no ar" "$T/saida"'

echo "3. versão nova nem sobe (up falha)"
prepara; echo "$V1" > "$T/rodando"; echo "$V2" > "$T/up_falha"; roda "$V2"
confere "sai com 1" '[ "$(cat $T/codigo)" = 1 ]'
confere "o compose subiu a anterior" 'grep -qx "up $V1" "$T/log"'
confere "a anterior segue rodando" '[ "$(cat $T/rodando)" = "$V1" ]'

echo "4. pull falha"
prepara; echo "$V1" > "$T/rodando"; echo "$V2" > "$T/pull_falha"; roda "$V2"
confere "sai com erro" '[ "$(cat $T/codigo)" != 0 ]'
confere "nenhum up foi feito" '! grep -q "^up " "$T/log"'

echo "5. primeiro deploy, sem resposta"
prepara; echo "$V2" > "$T/sem_resposta"; roda "$V2"
confere "sai com 1" '[ "$(cat $T/codigo)" = 1 ]'
confere "não tenta voltar" 'grep -q "Sem versão anterior" "$T/saida"'

echo "6. a anterior também não responde"
prepara; echo "$V1" > "$T/rodando"; printf '%s\n%s\n' "$V1" "$V2" > "$T/sem_resposta"; roda "$V2"
confere "sai com 1" '[ "$(cat $T/codigo)" = 1 ]'
confere "avisa que a anterior também falhou" 'grep -q "a versão anterior também não respondeu" "$T/saida"'

echo "7. imagem sem digest"
prepara; roda "ghcr.io/x/fusesite:latest"
confere "recusa" '[ "$(cat $T/codigo)" = 1 ] && grep -q "imagem sem digest" "$T/saida"'
confere "nenhum comando do docker" '[ ! -s "$T/log" ]'

echo "$((TOTAL - FALHAS))/$TOTAL conferências passaram"
[ "$FALHAS" = 0 ]
