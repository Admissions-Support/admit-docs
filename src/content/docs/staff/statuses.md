---
title: Statuses
description: Every application and choice status in plain words, what parents see for each, and what moves an application from one to the next.
audience: staff
appRoutes: ["/applications", "/applications-primary", "/applications-secondary", "/children"]
sidebar:
  order: 7
---

An application has a status, and so does each of its choices (each nursery or school the parent picked). The application's status mostly follows its choices. This page explains every status, and what changes it.

## The usual path

1. The parent, or staff, starts an application: **Draft**.
2. It is submitted and scored: **Submitted**. Each choice is **Scored**.
3. Matching runs. Each choice it reaches becomes **Matched**, **Waiting list** or **Not matched**. If none of the application's choices gets a place, the application becomes **Not placed**.
4. Staff check the matched child and place them: the choice and the application become **Placed**. Parents aren't told yet.
5. Staff grant the place: **Granted**. The parent is emailed, unless staff untick the email.

[Matching and placing](/staff/matching-and-placing/) explains steps 3 to 5.

## Application statuses

| Status | What it means | What the parent sees |
| --- | --- | --- |
| **Draft** | Started but not submitted. | Draft |
| **Submitted** | Submitted and scored, and no decision yet. Also where an application goes back to if its place is taken away. | Application processing |
| **Not placed** | Matching found no place for any of the choices it reached. | Application processing |
| **Placed** | A choice has a place, but the parent hasn't been told. | Application processing |
| **Granted** | The council has confirmed the place, and the parent can be told. | Granted |
| **Placement rejected** | The council refused the place. | Not placed |
| **Marked as rejected** | Staff have decided to refuse, but the family hasn't been told through Admit. Use it when refusal letters go out another way. | Application processing |
| **Withdrawn** | The parent or staff withdrew the application. Any place it held is free again. | Withdrawn |
| **Reallocated** | The child moved into a new application during the year. This one is kept as a record and can't be changed. | Reallocated |

## Choice statuses

The status menu on a choice (in the [quick view](/staff/the-application-quick-view/)) groups them by whether they take up a place.

![A choice's status menu, split into Doesn't take up a space and Takes up a space](./img/statuses-choice-menu.png)

### Doesn't take up a space

| Status | What it means |
| --- | --- |
| **Scored** | Scored, and not matched yet. |
| **Not matched** | Matching didn't match it. Withdrawing an application also sets its choices to this, except a **Transferred** one. |
| **Waiting list** | No room this round. If your council uses ordered [waiting lists](/staff/waiting-lists/), the child has a position on that location's list. If not, the list is a pool, not a queue. |
| **Marked as rejected** | Refused, but the parent hasn't been told through Admit. |
| **Placement rejected** | Refused. The parent can see any reasons given. See [Refusing a choice](/staff/refusing-a-choice/). |
| **Reallocated** | Moved to another application. Can't be changed. |
| **Transferred** | The child had a place here, then moved to another nursery during the year. Kept as a record: it can't be changed or removed. See [Transfer a child to another nursery](/staff/the-application-quick-view/#transfer-a-child-to-another-nursery). |

### Takes up a space

| Status | What it means |
| --- | --- |
| **Matched** | Matching has held a place for the child. Staff still have to check and place them. |
| **Placed** | The child has the place. The parent hasn't been told. |
| **Reserved** | Like Placed, but other choices' changes never move it. Set with **Reserve place** on the choice; the application shows as **Placed**. |
| **Granted** | The place is confirmed. |

A prescribed placement is a place the council offers that the parent didn't choose. It skips scoring and matching, so it can't be **Scored**, **Waiting list** or **Matched**.

## What moves an application

- **Submitting**: only a **Draft** or **Withdrawn** application can be submitted. It is then scored.
- **Matching**: sets choices to **Matched**, **Waiting list** or **Not matched**. It sets the application to **Not placed** when its last choice is reached and nothing was matched, placed or granted. Matching never places a child.
- **A choice's status changes**: the application takes the same status when a choice becomes **Placed**, **Granted**, **Placement rejected**, **Marked as rejected** or **Reallocated**. If another choice still holds a place, that place wins.
- **Placing a choice**: the parent's earlier choices go to **Waiting list**, and later ones go back to **Scored**. Any place they held is freed. With ordered [waiting lists](/staff/waiting-lists/), your council can keep only the first choice waiting.
- **A waiting list offer**: the choice stays **Waiting list** while you contact the family. It becomes **Placed** if you accept for them, or **Not matched** if they decline.
- **Taking a place away**: the application goes back to **Submitted** when a **Placed** or **Granted** choice moves to **Matched** or to a status that doesn't take up a space.
- **Trying a choice again**: a **Not placed** application goes back to **Submitted** when staff set one of its choices to **Scored**.
- **Transferring** a child to another nursery: the new nursery is **Reserved** from the day the child moves. When staff complete the transfer, it becomes **Granted** and the old one **Transferred**.
- **Withdrawing**: every choice becomes **Not matched** and the application **Withdrawn**. A **Transferred** choice stays as it is, and a transfer that hasn't happened yet is dropped. An application that is **Reallocated**, or has a **Reallocated** choice, can't be withdrawn.
- **Progressing** a child to the next school year: the new application starts as **Submitted**, with its first choice **Placed**. See [Acting on several applications](/staff/acting-on-several-applications/).

## Who is emailed

- Only granting emails the parent about a status, and only when the email box is ticked (it is by default).
- Matching, placing, refusing, marking as rejected and withdrawing send no email. To tell parents about a refusal, use **Message applicants** in [Apply an action](/staff/acting-on-several-applications/).

## Rules

- A child can have only one live application for each school year. Drafts and withdrawn applications don't count.
- Placing or refusing a choice makes a draft or withdrawn application live again. Admit refuses it while the child has another application for that school year. Withdraw that one first.
- Parents can withdraw until the school year's application deadline. After it, they have to ask the council.
- Admit checks there is still room before a choice can take up a space, for nurseries and for schools.
- If there is no room, only an Admin can [go over capacity](/staff/matching-and-placing/#go-over-capacity).
