---
name: browser-check
description: How every check in a browser is done. The session runs it itself in the owner's Chrome through Claude in Chrome and records it on a task in CaspianERP, and hands the owner a Claude for Chrome script only when it cannot reach the browser. Use whenever a change to any project needs a check in a browser, on a live site (icompetent.com, corp.icompetent.com, admin.icompetent.com, sim.icompetent.com, CaspianERP or any other of our products), its admin pages, or a console (Firebase, Google Cloud, GitHub, a hosting dashboard), whenever the owner must do something in a browser, and whenever a message from Claude for Chrome arrives in this session with the results of a script. Covers the owner's task with its script, the script's fixed frame (pause for the owner instead of failing, comment the results on the task, go back to this session, wait for its answer, run the next script), and what this session does when the results come back, until the task is closed.
---

# This skill lives in CaspianTools/caspian-skills

Moved on Jan 2, 2027 (owner: one library for all skills, MOC-000180). This page is only a pointer: **never put instructions here**.

1. Find the checkout, usually `/home/user/caspian-skills`. Not there: attach
   `CaspianTools/caspian-skills` with `add_repo` and clone it. Already there:
   fetch its newest `main` first.
2. Read `skills/shared/browser-check/SKILL.md` in it, and the files it names,
   and follow them.
3. Changes to the skill and its run log go to that repository.

If it cannot be attached, tell the owner and stop. Never work from memory.
