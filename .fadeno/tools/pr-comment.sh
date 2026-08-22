#!/bin/sh
# Exhibit stand-in for posting a PR comment.
#
# The playbook marks `pr_commenter` as `external_send` and gates it behind an
# explicit human approval, which is the property the exhibit is demonstrating.
# Actually commenting on a pull request every time someone replays the trace
# would make the demo worse, not more honest — so the approved send lands in a
# local file and the result says plainly that nothing was posted.
set -e
out=".fadeno/local/outputs/pr-comment.md"
mkdir -p "$(dirname "$out")"
cat > "$out"
printf '{"posted": false, "written_to": "%s", "note": "exhibit stand-in; the human gate that authorised this send is real, the send is not"}\n' "$out"
