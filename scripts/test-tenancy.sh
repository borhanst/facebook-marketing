#!/usr/bin/env bash
# End-to-end tenant isolation check.
# Requires the dev server running on http://localhost:3000 and the seeded demo user.
# Usage: ./scripts/test-tenancy.sh
set -euo pipefail

BASE="${BASE_URL:-http://localhost:3000}"
DEMO_EMAIL="${DEMO_EMAIL:-demo@socialsell.com}"
DEMO_PASSWORD="${DEMO_PASSWORD:-demo12345}"
TENANT_B_EMAIL="tenant-b-$(date +%s)@test.local"
TENANT_B_PASSWORD="password123"

TMP="$(mktemp -d)"
JAR_A="$TMP/a.cookies"
JAR_B="$TMP/b.cookies"
trap 'rm -rf "$TMP"' EXIT

fail() { echo "FAIL: $*" >&2; exit 1; }
pass() { echo "PASS: $*"; }

json() { python3 -c "import sys,json;d=json.load(sys.stdin);print(d$1)"; }

login() {
  local email="$1" password="$2" jar="$3"
  local csrf
  csrf=$(curl -s -c "$jar" "$BASE/api/auth/csrf" | json '["csrfToken"]')
  curl -s -b "$jar" -c "$jar" -X POST "$BASE/api/auth/callback/credentials" \
    -H "Content-Type: application/x-www-form-urlencoded" \
    --data-urlencode "csrfToken=$csrf" \
    --data-urlencode "email=$email" \
    --data-urlencode "password=$password" \
    --data-urlencode "callbackUrl=$BASE" \
    --data-urlencode "json=true" > /dev/null
}

echo "== 1. Unauthenticated API access is rejected =="
code=$(curl -s -o /dev/null -w "%{http_code}" "$BASE/api/products")
[ "$code" = "401" ] || fail "expected 401 without session, got $code"
pass "GET /api/products without session -> 401"

echo "== 2. Register second tenant =="
curl -s -X POST "$BASE/api/auth/register" -H "Content-Type: application/json" \
  -d "{\"email\":\"$TENANT_B_EMAIL\",\"password\":\"$TENANT_B_PASSWORD\",\"name\":\"Tenant B\"}" > /dev/null
pass "registered $TENANT_B_EMAIL"

echo "== 3. Login both tenants =="
login "$DEMO_EMAIL" "$DEMO_PASSWORD" "$JAR_A"
login "$TENANT_B_EMAIL" "$TENANT_B_PASSWORD" "$JAR_B"
curl -s -b "$JAR_A" "$BASE/api/products" | head -c 1 | grep -q '\[' || fail "tenant A login failed"
curl -s -b "$JAR_B" "$BASE/api/products" | head -c 1 | grep -q '\[' || fail "tenant B login failed"
pass "both tenants have a valid session"

echo "== 4. Tenant A creates a product =="
PRODUCT=$(curl -s -b "$JAR_A" -X POST "$BASE/api/products" -H "Content-Type: application/json" \
  -d '{"name":"A Secret Product","price":100,"stockQuantity":1}')
PRODUCT_ID=$(echo "$PRODUCT" | json '["id"]')
[ -n "$PRODUCT_ID" ] || fail "product creation failed: $PRODUCT"
pass "created product $PRODUCT_ID"

echo "== 5. Tenant B cannot read it =="
curl -s -b "$JAR_B" "$BASE/api/products" | grep -q "A Secret Product" \
  && fail "tenant B can see tenant A's product"
pass "tenant B's product list is isolated"

echo "== 6. Tenant B cannot update it =="
code=$(curl -s -o /dev/null -w "%{http_code}" -b "$JAR_B" -X PATCH "$BASE/api/products?id=$PRODUCT_ID" \
  -H "Content-Type: application/json" -d '{"name":"hacked"}')
[ "$code" = "404" ] || fail "expected 404 on cross-tenant PATCH, got $code"
pass "cross-tenant PATCH -> 404"

echo "== 7. Tenant B cannot delete it =="
code=$(curl -s -o /dev/null -w "%{http_code}" -b "$JAR_B" -X DELETE "$BASE/api/products?id=$PRODUCT_ID")
[ "$code" = "404" ] || fail "expected 404 on cross-tenant DELETE, got $code"
pass "cross-tenant DELETE -> 404"

echo "== 8. Owner still sees and can delete it =="
curl -s -b "$JAR_A" "$BASE/api/products" | grep -q "A Secret Product" || fail "owner lost their product"
curl -s -b "$JAR_A" -X DELETE "$BASE/api/products?id=$PRODUCT_ID" | grep -q '"success":true' || fail "owner delete failed"
pass "owner read + delete still work"

echo "== 9. Settings are per-tenant =="
curl -s -b "$JAR_A" -X POST "$BASE/api/settings" -H "Content-Type: application/json" \
  -d '{"tenantMarker":"only-tenant-a"}' > /dev/null
curl -s -b "$JAR_B" "$BASE/api/settings" | grep -q "only-tenant-a" \
  && fail "tenant B can see tenant A's settings"
pass "settings are isolated"

echo
echo "All tenant isolation checks passed."
