#!/bin/sh
# Installs a pre-push hook that refuses to push private content.
[ -d .git ] || exit 0
cat > .git/hooks/pre-push <<'HOOK'
#!/bin/sh
DEFAULT_TERMS="$HOME/Documents/Kalin's Personal/side-projects/ai-ops-portfolio/private-terms.txt"
PRIVATE_TERMS_FILE="${PRIVATE_TERMS_FILE:-$DEFAULT_TERMS}"
export PRIVATE_TERMS_FILE
exec npx tsx scripts/check-private.ts
HOOK
chmod +x .git/hooks/pre-push
