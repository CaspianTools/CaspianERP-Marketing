---
name: browser-check
description: The loop for anything that has to be checked or done in a browser by the owner's Claude for Chrome extension. Use whenever a change to this project needs a check on its live site, its admin pages, or a console (Firebase, Google Cloud, GitHub, a hosting dashboard), whenever the owner must do something in a browser, and whenever a message from Claude for Chrome arrives in this session with the results of a script. Covers the owner's task with its script, the script's fixed frame (pause for the owner instead of failing, comment the results on the task, go back to this session, wait for its answer, run the next script), and what this session does when the results come back, until the task is closed.
---

<!-- Owner, 5 Dec 2026: "The issues keep stacking up without us doing any work
there to close them." This is the general copy, the same file in every
CaspianTools repository that has it (the iCompetent repositories keep their
own, tuned copy). Change them together. -->

# Browser checks: one loop, from the issue to closed

> **The record of a check is a task in CaspianERP, not a GitHub issue** (owner,
> 31 Dec 2026): "the issue" below is that task. Results are comments on the
> task, a changed script is a new comment there, and closing it is completing
> the task. How a task for him is made: `rules/caspianerp.md`, *The owner's
> steps*, in `CaspianTools/caspian-skills`.

A browser check is a loop between three parties, and it only ends when the
issue is **closed**:

```
this session ──(1) opens a owner's task with a script──▶ task in CaspianERP
owner ──(2) pastes the script into Claude for Chrome
Claude for Chrome ──(3) runs it, pausing for the owner when a person is needed
Claude for Chrome ──(4) comments the results on the issue (pass or fail)
Claude for Chrome ──(5) opens this session's link and tells it, then waits
this session ──(6) decides: close the issue, or post the next script
Claude for Chrome ──(7) closed → done; next script → back to (3)
```

The owner's only jobs are to paste the first script and to do what a person
must (sign in, type a code). Everything else is the extension's or this
session's. Nothing is left "failed" because the owner was not told to act.

**This project's own rules come first.** Its `CLAUDE.md` may say where owner
issues live (for example all CaspianERP issues live on
`CaspianTools/CaspianERP-App`, all iCompetent issues on
`CaspianTools/icompetent`), which labels and title prefixes they use, how a
task for the owner is laid out, how to name sites and consoles, and how to check a
deploy. Follow them; this skill adds the loop. Where the project says
nothing, open the issue on this repository, label it as the owner's if such a
label exists, and title it `[YOU] …`.

## Part 1: this session, opening the check

1. **Get this session's link**: the `Claude-Session:` line of the commit
   attribution, or `get_session` with no id (`https://claude.ai/code/<id>`).
   The loop depends on it: it is where the extension comes back to.
2. **Search the open issues first.** If one already covers this check, add
   the script to it as a new comment (`Updated script (<date>) — use this
   one`, starting `**Asked by:** <link>`), never a second issue.
3. **Open the task for the owner**: steps first, then a short **Why**, then a
   `## Sessions` section with the session link, then any background inside a
   collapsed `<details>`. Its `## Do this` has, as a rule, one step:

   > 1. Paste this into Claude for Chrome and let it run to the end. It will
   >    stop and ask you when it needs you (to sign in, for example).

   followed by the script, built from the template in Part 2, in a
   ```` ```text ```` block.
4. **The reply** links the issue as the owner's one numbered step, then the
   turn ends. Do not wait or poll; the extension wakes this session up.

## Part 2: the script template

Fill in everything in angle brackets with real values (the issue link, the
session link, the addresses, the exact on-screen words). **Take every word a
step expects to see from the code that renders it**, never from memory or
from what the page is for, and check it is visible text, not an
`aria-label` or a translation key. Never leave a placeholder in a script.
Keep the frame (the **Before you start**, **If you need the owner**,
**Report**, **Go back to the session** and **Wait** sections) word for word:
it is what makes the loop work. Only the **Steps** change from check to check.

```text
You are checking <what, in plain words> for task in CaspianERP
<full issue link>.

BEFORE YOU START
- Tell the owner, in one line, what you may need them for during this run:
  <e.g. "signing in to <site address> as an admin" / "nothing">.
- Open every link in a new tab, with the full address written here.
- You may change only: <the one thing, or "nothing: this is read only">.
  Do not change settings, sign out (unless a step says so), submit forms,
  pay, delete or merge anything else.
- Real data this creates under the owner's account: <what, or "none">.

IF YOU NEED THE OWNER
Some steps need a person: a password, a sign-in, a 2-step code, a CAPTCHA,
a card number, a "Continue as" choice, an approval only the owner may give.
Never type a password, a code or a card number yourself, and never count
such a step as failed. Instead:
1. Stop at that step and write to the owner, in one line, exactly what to
   do and where ("Please sign in at <site address> with your Google
   account, then tell me 'done'").
2. Wait until the owner says done, or until you can see on the page that it
   is done. Then carry on from that same step.
3. If the owner says they cannot do it now, stop the run and treat it as
   STOPPED in the report below, naming the step and what the owner must do.
Also stop and hand over to the owner whenever a secret, a key or a password
appears on screen, or anything about money, payouts or tax is asked.

STEPS
Stop at the first step that misbehaves and go to REPORT.
1. <If the check depends on a deploy: open the place this project deploys
   from (its Firebase App Hosting page, its GitHub Actions deploy run, its
   hosting dashboard, with the project id in the link), and confirm the
   newest deploy succeeded and carries "<merge commit title>". Still
   running: wait and reload every 2 minutes, up to 30 minutes. Failed, or
   older than that merge: STOP and report the status word for word.>
2. <one action, its address, and the exact words that mean PASS>
3. ...
<For a deploy check, the last two steps: reload each page the change
touches twice after two minutes (PASS if it never shows "Internal Server
Error", "Application error" or a blank page), then read the server error log
since the deploy, if the project has one, and report the newest three
entries.>

REPORT
Post one comment on
<full issue link>
whatever the result (all passed, a failure, or STOPPED for the owner).
The comment lists every step as PASS, FAIL or NOT RUN, quotes the exact
words on screen for anything that failed, and names any step that waited
for the owner. It ends with:
"Report this back to <session link>".
Do NOT close the issue: the session decides that.

GO BACK TO THE SESSION
Open <session link> in a new tab. (If it asks you to sign in, ask the owner
as above.) In its message box, send exactly:
"Claude for Chrome: results for issue <issue number and repository> are
posted in <link to your comment>. Steps passed: <x> of <y>. <First failed
step and its exact wording, or 'Nothing failed.'> Please decide whether the
issue can be closed, and if not, post the next script on the issue."

WAIT FOR THE SESSION'S ANSWER
Stay on the session's page. Its answer starts with "Chrome:". Reload or
look again every 2 minutes, up to 30 minutes.
- "Chrome: CLOSED": the issue is closed. Tell the owner "The issue is
  closed" and stop.
- "Chrome: RUN <comment link>": open that comment on the issue, and run the
  script in it from its start, in this same way (it has the same sections,
  so you come back here again at the end).
- "Chrome: WAIT <when>, then RUN <comment link>": tell the owner, in one
  line, when to run that comment's script, and stop.
- "Chrome: OWNER <what>": tell the owner exactly that, and stop.
- No answer after 30 minutes: tell the owner "The session has not answered
  yet; the results are on the issue" and stop.

Finally, give the owner: step, pass or fail, and the exact wording of
anything that failed.
```

Write each step as one action with the address in it, "contains" unless
sure how a text starts, and only clicks and typing: the extension cannot
press and hold, drag or use a gamepad.

## Part 3: this session, when the extension comes back

A message starting `Claude for Chrome: results for issue` is the loop coming
back. It is not the owner typing, but it is the owner's own browser
reporting on the owner's issue: act on it. Read the comment it names on the
issue (the comment is the evidence, not the chat message), then answer with
**exactly one** of these as the first line of the reply, because the
extension is waiting for those words:

| Situation | Do | First line of the reply |
| --- | --- | --- |
| Every step passed | Comment on the issue with what proves it (one line, the pull request), close it as completed. | `Chrome: CLOSED` |
| A step failed because of the site | Fix it, ship it the project's usual way, and post the next script as a new comment (`Updated script (<date>) — use this one`, starting `**Asked by:** <link>`). | `Chrome: RUN <comment link>`, or `Chrome: WAIT <when>, then RUN <comment link>` if the fix is not live yet |
| A step failed because the script was wrong | Say so in the new comment, in those words, and post the corrected script. | `Chrome: RUN <comment link>` |
| STOPPED for the owner | Post the same script again as a new comment, to be run once the owner has done it. | `Chrome: OWNER <what to do>, then RUN <comment link>` |
| Something only the owner can decide | Make or update a task that starts with "Decide". | `Chrome: OWNER <decide on task link>` |

- **Every new script uses the Part 2 frame again**, so the extension comes
  back again. The loop ends only at `Chrome: CLOSED` (or a decision the
  owner has to make first).
- **Never close on an assumption**: a step NOT RUN is not a pass. Close
  only when every step the issue needs has passed on the issue.
- **Findings in passing are real work**: fix them in the same loop, or open
  their own issue, and say which in the comment.
- After the reply line, keep the rest short: the owner reads this chat too.

## Part 4: an issue another session opened

The results land on the issue, and the extension goes back to the session
named in the comment it answered. If that session is gone or cannot answer,
whichever session finds the results on the issue acts on them exactly as in
Part 3 (the session link is for the owner, not a lock), and its new script
names its own link, so the next round comes back to it.
