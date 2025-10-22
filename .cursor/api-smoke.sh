#!/usr/bin/env bash
set -euo pipefail
BASE_URL=${BASE_URL:-http://localhost:3000/api}
JQ=${JQ:-jq}

log() { echo "[+] $*"; }

login() {
  local email="$1" password="$2"
  curl -sS -X POST "$BASE_URL/auth/login" \
    -H 'Content-Type: application/json' \
    -d "$(echo "{\"email\":\"$email\",\"password\":\"$password\"}" | $JQ -c '.')"
}

auth_header() { echo "Authorization: Bearer $1"; }

log "Login as admin"
ADMIN_LOGIN=$(login admin@test.com admin123)
ACCESS=$(echo "$ADMIN_LOGIN" | $JQ -r .accessToken)
REFRESH=$(echo "$ADMIN_LOGIN" | $JQ -r .refreshToken)

if [[ "$ACCESS" == "null" ]]; then
  echo "$ADMIN_LOGIN"; echo "Login failed" >&2; exit 1
fi

log "Refresh token"
REFRESHED=$(curl -sS -X POST "$BASE_URL/auth/refresh" -H "$(auth_header "$REFRESH")")

log "Create customer"
CUSTOMER=$(curl -sS -X POST "$BASE_URL/customers" -H 'Content-Type: application/json' -H "$(auth_header "$ACCESS")" \
  -d "$(echo '{"name":"Acme Buyer","type":"buyer","location":"ghana","email":"buyer@test.com"}' | $JQ -c '.')")
CUSTOMER_ID=$(echo "$CUSTOMER" | $JQ -r ._id)

log "Create warehouse"
WAREHOUSE=$(curl -sS -X POST "$BASE_URL/warehouses" -H 'Content-Type: application/json' -H "$(auth_header "$ACCESS")" \
  -d "$(echo '{"name":"Tema Warehouse","location":"ghana"}' | $JQ -c '.')")
WAREHOUSE_ID=$(echo "$WAREHOUSE" | $JQ -r ._id)

log "Create shipment"
SHIPMENT=$(curl -sS -X POST "$BASE_URL/shipments" -H 'Content-Type: application/json' -H "$(auth_header "$ACCESS")" \
  -d "$(echo "{\"trackingNumber\":\"TRK-001\",\"customerId\":\"$CUSTOMER_ID\",\"currentWarehouseId\":\"$WAREHOUSE_ID\"}" | $JQ -c '.')")
SHIPMENT_ID=$(echo "$SHIPMENT" | $JQ -r ._id)

log "Create container"
CONTAINER=$(curl -sS -X POST "$BASE_URL/containers" -H 'Content-Type: application/json' -H "$(auth_header "$ACCESS")" \
  -d "$(echo '{"containerNumber":"MSCU1234567","sizeType":"40HC","status":"registered"}' | $JQ -c '.')")
CONTAINER_ID=$(echo "$CONTAINER" | $JQ -r ._id)

log "Load shipment into container"
LOAD=$(curl -sS -X POST "$BASE_URL/containers/$CONTAINER_ID/load" -H 'Content-Type: application/json' -H "$(auth_header "$ACCESS")" \
  -d "$(echo "{\"shipmentIds\":[\"$SHIPMENT_ID\"]}" | $JQ -c '.')")

log "Get container shipments"
C_SHIP=$(curl -sS "$BASE_URL/containers/$CONTAINER_ID/shipments" -H "$(auth_header "$ACCESS")")

log "List customers"
LC=$(curl -sS "$BASE_URL/customers" -H "$(auth_header "$ACCESS")")

log "Customer shipments"
CS=$(curl -sS "$BASE_URL/customers/$CUSTOMER_ID/shipments" -H "$(auth_header "$ACCESS")")

log "Warehouse inventory"
WI=$(curl -sS "$BASE_URL/warehouses/$WAREHOUSE_ID/inventory" -H "$(auth_header "$ACCESS")")

log "Tracking by number"
TRK=$(curl -sS "$BASE_URL/tracking/TRK-001" -H "$(auth_header "$ACCESS")")

log "Reports shipments"
RS=$(curl -sS "$BASE_URL/reports/shipments" -H "$(auth_header "$ACCESS")")

log "Dashboard stats"
DS=$(curl -sS "$BASE_URL/dashboard/stats" -H "$(auth_header "$ACCESS")")

log "Documents create and list"
DOC=$(curl -sS -X POST "$BASE_URL/documents" -H 'Content-Type: application/json' -H "$(auth_header "$ACCESS")" \
  -d "$(echo "{\"name\":\"Invoice\",\"fileUrl\":\"http://example.com/invoice.pdf\",\"shipmentId\":\"$SHIPMENT_ID\"}" | $JQ -c '.')")
DOC_ID=$(echo "$DOC" | $JQ -r ._id)
DL=$(curl -sS "$BASE_URL/documents" -H "$(auth_header "$ACCESS")")
DSL=$(curl -sS "$BASE_URL/documents/shipment/$SHIPMENT_ID" -H "$(auth_header "$ACCESS")")

log "Delete document"
DD=$(curl -sS -X DELETE "$BASE_URL/documents/$DOC_ID" -H "$(auth_header "$ACCESS")")

log "Done"
echo "$ADMIN_LOGIN" | $JQ '.' >/dev/null || true
