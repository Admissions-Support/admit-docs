---
title: Reports
description: What each of Admit's reports shows, the options it takes and how to read its figures.
audience: staff
appRoutes:
  - /reporting
  - /reporting/allocation
  - /reporting/nursery-applications-export
  - /reporting/capacity-planning
  - /reporting/demand-summary
  - /reporting/funded-hours
  - /reporting/applications-by-location
  - /reporting/capacity-by-pattern
  - /reporting/summary
  - /reporting/matrix
  - /reporting/matrix-demand
  - /reporting/performance
  - /reporting/applications-by-school
  - /reporting/decision-analysis
  - /reporting/extra-question-answers
sidebar:
  order: 65
lastVerified: 2026-11-30
---

**Reporting** has ready-made reports on applications, places and funded hours, for nurseries and for schools. For a list of your own design, use the [Query Builder](/staff/query-builder/).

You need a role that can run reports, such as **Admin** (see [Platform users](/staff/platform-users/)).

![The Reporting page with query builder templates at the top and the list of reports below](./img/reports-list.png)

## Run a report

1. Open **Reporting** and select **Run** on the report.
2. Under **Report details**, choose the report's options.
3. Select **Run report**.

Every report works the same way:

- **Output** shows the options the figures were run with, and the time they were run.
- A report opens on the current school year. It keeps the year you pick as you move between reports.
- A sentence under **Output** says what stands out, such as how many children got their first choice. Admit works it out from the figures on screen.
- Change an option and **Refresh required** appears. The figures stay as they were until you run the report again.
- **Export to CSV** downloads the figures, once the report has run. The file is named after the report and its options. The Nursery Applications Export downloads as a zip: open it to get the CSV file.
- Some reports compare each figure with the school year before, such as **+12 on 2025-26**. The badge is green or red only where up or down is clearly good or bad.
- If a report fails, it says **The report didn't run** and why. **Run again** tries again. **Report this problem** sends it to Admit's support team.

## Nursery reports

### Allocation Report

How one nursery's applications were placed, by choice and intake.

**Options:** **Location** (a nursery) and **School year**.

**What it shows:** for each cohort, and for **All eligible**, where the applications that chose the nursery were placed. The columns are **First choice**, **Second choice**, **Third choice**, **Prescribed** and **None**, as numbers and percentages. Prescribed is a place the council offered that the parent didn't choose.

**How to read it:** it counts every application in the school year that chose the nursery, whatever its status. Each counts once, by the choice that was placed (placed, granted or reserved). An application placed at another nursery isn't counted. **None** means nothing has been placed yet.

### Nursery Applications Export

Every application to one nursery for a school year, a row per child.

**Options:** **Location** and **School year**.

**What it shows:** a wide table. It has the child's details, address, cohort and start date, and where they were before. It also has where they are placed and their sessions each weekday. Then any split, the first parent's email and mobile, and their catchment schools. Where the council uses wards, it also shows the **Ward**.

**How to read it:** it lists the children with a granted or reserved place at the nursery, including split places and additional sessions there. Staff limited to some locations can only export those.

### Capacity Planning

Places and spaces left at each council nursery, now or after matching.

**Options:**

- **Current** or **Future**.
- **School year** and **Ratio** (the age group).
- For **Future**: the **Matching date** and the **Choice** round to match.
- **Locations**, where the council uses wards: pick a ward to choose every nursery in it.

**What it shows:** for each council nursery, its **Physical capacity**. For each resource group, the **Resource range** (the fewest and most places on any day) and the **Availability summary** (places left). Expand a row to see the places used and left each weekday, and the children by cohort and session type.

**How to read it:** places come from the nursery's [resource groups](/staff/locations/#resource) in force on the matching date, or today. Places left are places minus children allocated. Amber means full, red means over.

If your role can run matching, such as **Admin**, you can try out changes to a nursery's places in the expanded row. The row shows **Unpublished changes** until you select **Publish changes** or **Reset changes**. Publishing changes the nursery's places.

Other roles see the same figures but can't change them, and **Run report** is their only button to run it.

:::caution[Run matching runs matching for real]
With **Future**, **Run matching** runs matching for the school year and saves the result, as **Run matching** on the applications list does. It is not a preview. To see the figures without matching, select **Run without matching**. You can't select **Run matching** while you have **Unpublished changes**: publish or reset them first.
:::

Only an Admin can try out or publish fewer places than are already used. Publishing warns first. See [Go over capacity](/staff/matching-and-placing/#go-over-capacity).

### Demand Summary

First-choice demand for each nursery on a chosen date.

**Options:** **School year**, **Ratio**, **Matching date** and **Provider type** (**Council**, **Childminder** or **Partner provider**).

**What it shows:** the same layout as Capacity Planning, with each cell as demand against places. Children who chose any day show as a count of their own.

**How to read it:** it counts first choices only, in the ratio, from applications that aren't drafts, whatever has happened to the choice since. Demand is counted for each session asked for, additional sessions included.

### Funded Hours Report

Each child's funded hours at a partner provider, by term. You need a role that can change applications as well as run reports.

**Options:** **Location** (a partner provider) and **School year**.

**What it shows:** totals for **All children**, then a row per child: **Eligible from**, **Start date**, **End date**, **Funding pattern**, **Status**, **Total hours** and the hours in each term (**T1**, **T2**, **T3**). Select a child to see the hours term by term, week by week, and their history.

**How to read it:** each term is one of the school year's [intakes](/staff/settings/school-years/). Closed days don't count towards the hours.

### Nursery Applications by Location

Applications and places at every nursery, partner provider and childminder. Built from a council's nursery workbook, and available to every council.

**Options:** **School year**.

![The Nursery Applications by Location report for one school year, with how places were granted and where applications stand](./img/reports-applications-by-location.png)

**What it shows:**

- **How places were granted**: how many were granted a place at their first, second or third choice, a prescribed place, or **Not granted yet**. Select one to show only the locations that granted places at it.
- **Where applications stand**: **Submitted**, **After close date**, **Not allocated**, **Refused first choice**, **Draft** and **Withdrawn**.
- A table for each kind of provider (council nurseries, partner providers and childminders), grouped by area. Its tabs show **Applications**, **Places**, **Granted by choice**, **Cohorts** and **Granted by cohort**.

**How to read it:** each application is counted at its first choice.

- **First choices** leaves out drafts and withdrawn applications.
- **After close date** means submitted after the school year's application deadline.
- **Refused first choice** means the first choice was refused or put on the waiting list.
- **Not allocated** means the application isn't a draft, submitted or withdrawn, and no choice is matched, placed, granted or reserved.
- The place columns count every choice of the location by its status.

### Nursery Capacity by Pattern

Children at each nursery by session pattern, against the places it has today. Built from a council's capacity workbook, and available to every council.

**Options:** **School year** and **Ratio**.

**What it shows:** **Children with a place** in each pattern: **AM**, **PM**, **2FD** (two full days) and **4FD** (four). It also counts the locations over capacity. Below is a table for each kind of provider, grouped by area. Its tabs are **Patterns**, **Part week**, **By day**, **Places**, **Places left** and **Places left by day**.

**How to read it:** each child counts once, at the first choice that is granted or placed. Their pattern comes from their session's name. Places are those in force today. Places left are red when the nursery is over.

## School reports

### Summary Report

Demand at each school for a year stage, against its intake limit.

**Options:** **Year stage** (such as Primary 1) and **School year**.

**What it shows:** for each school, **Demand**, **Catchment applications**, **Non-catchment applications**, **Intake limit** and **Surplus or deficit**. Schools over their limit are shaded. Expand a row to split the applications by baptism and siblings.

**How to read it:** it counts first choices only, from applications that aren't drafts or withdrawn. The intake limit is the school's places for that stage, set on the school's [Stages](/staff/locations/#schools) tab. Where staff have changed a child's catchment or sibling answer, the report uses the staff answer.

### Matrix Report

Every request each school received for a year stage, by catchment.

**Options:** **Year stage**, **Denomination** (**Denominational** or **Non-denominational**) and **School year**.

**What it shows:** for each school, **Catchment pupils**, **Non-catchment pupils** and **Total**. Expand a row to see which catchment schools the requests came from. **Show as** switches between a table and a heatmap.

**How to read it:** it counts choices that are granted and that the parent made, at schools of the chosen denomination.

### Matrix Demand Report

First-choice requests each school received for a year stage, by catchment.

**Options and layout:** as the Matrix Report.

**How to read it:** it counts every first choice, whatever has happened to it since. Compare it with the Matrix Report to see demand against places granted.

### Performance Report

How many children got their first, second or third choice school.

**Options:** **Year stage**, **Denomination** and **School year**.

**What it shows:** a summary of outcomes: first, second and third choice, other and none. Then a row per school, with its catchment and non-catchment pupils and each outcome.

**How to read it:** it counts choices, not applications: an application with three choices counts three times. **Other** is a place the council offered that the parent didn't choose. **None** is any choice not granted.

### Applications by School

Applications and places at every school for a stage, from draft to granted. Built from a council's Primary 1 and S1 intake sheets, and available to every council.

**Options:** **Stage** (one year stage, or all primary or all secondary stages) and **School year**.

**What it shows:** **How places were granted** and **Where applications stand**, which adds **Capacity** and **Places left**. Below is a table of schools, with tabs for **Applications**, **Places** and **Granted by choice**.

**How to read it:**

- **First choices** includes drafts and withdrawn applications.
- **Not allocated** includes submitted applications not yet matched. This differs from the nursery report.
- **Capacity** is the school's places for the stage. **Places left** is capacity minus the places in use.

### Decision Analysis Report

One school's granted and refused requests, by catchment and siblings.

**Options:** **Location** (a school), **Year stage** and **School year**.

**What it shows:** **Accepted** and **Refused**, each split by catchment and by siblings at the school. For a secondary school, also by baptism and by attending an associated primary school.

**How to read it:** accepted means the application is granted. Refused means the placement was rejected.

## Reports for every stage

### Extra Question Answers

The answers families gave to the council's own questions on one application form.

**Options:** **Application form**, **School year** and **Application status**. Every status except draft and withdrawn is chosen to start with.

**What it shows:** a row for each application, and a column for each of the form's extra questions.

**How to read it:** draft and withdrawn applications are left out unless you add them. If a question was taken off the form after families answered it, its answers show as **Removed question 1**, and so on. Staff limited to some locations see only the applications there.
