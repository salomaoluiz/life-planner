# Changelog

All notable changes to this project are documented here, newest first.
Format: [Keep a Changelog](https://keepachangelog.com).

## [5.58.0] - 2027-01-04

### Added

- Habits with a daily quantity goal: a task of a personal routine can count a goal per day in glasses, ml, pages, minutes, hours, km, steps, times or a unit of your own, with a button step (spec 191).
- On Today, a habit shows "5 of 8 glasses" with a progress bar and the buttons "Undo", "Other value" and "+step"; reaching the goal marks the day done by itself, and a deleted entry takes the mark back (spec 191).
- A quantity dialog (a sheet on the phone) with the last 7 days, quick chips and the entries of the day with "Delete"; the Week shows "3/8" on its chips and the Home card has a "+step" button that lingers with "Undo" for 4 seconds when it reaches the goal (spec 191).
- The task history shows the quantity of each day (green at the goal, amber below it) and a 30 day bar chart with the goal line and the average; the reminder of an exact-time habit says "Read: 12 of 20 pages" and is skipped once the goal is met, and the daily summary has a "Habits" line (spec 191).

## [5.57.0] - 2027-01-03

### Added

- Comments on a routine occurrence: open "Comments" from the row menu or the badge to talk about a task on a given day, with an "@" mention of the family members, edit and delete of your own comments and the note of whoever marked it at the top (spec 190).
- A comment badge on Today, Overdue, the Week chips and the task history calendar, filled when someone else wrote after you last looked; the mentioned people and the owner of the occurrence get a push (spec 190).
- "Comment (optional)" in the Skip and "Mark by..." sheets: the text is saved with the mark as the first comment (spec 190).
- The delete confirmations of a routine and a task say how many comments will be deleted, and moving a routine to a family says its comments become visible to it (spec 190).

## [5.56.0] - 2027-01-02

### Added

- A new "Points" section in Routines: each family can turn on points and rewards; while on, every family task done earns points by its weight (5, 10, 20, 35 or 50), with a "+N" chip on Today after the mark and "N pts" on the rows of Today and Overdue (spec 189).
- Balances of every member (you first, then alphabetical, never a ranking), the monthly family goal with its bar, the rewards of the family, reward requests that another member confirms or refuses, and your own statement by month (spec 189).
- New sheets: redeem a reward, new or edit reward, family goal and points settings; the Home card shows the family goal line, the reached state and the requests to answer (spec 189).
- A new "Points and rewards" notification type (on by default) for requests, answers and the goal reached, with a badge on the Points menu item for the requests you can answer (spec 189).

## [5.55.0] - 2027-01-01

### Added

- A routine task that repeats every N days, weeks, months or years can carry a "Recurring expense": value, category and account or card, with a preview of the next forecast (spec 188).
- The planned value shows as a chip on the task rows of Today, Week, Overdue and the routine; marking the task done adds an unpaid expense and says so in the toast (spec 188).
- Undoing a mark whose expense is already paid is refused with a dialog that opens the expense (spec 188).
- In Finances, a series a routine task drives is edited only for "Only this one", with "Edit in the routine" and "Skip in the routine" (spec 188).

## [5.54.3] - 2026-12-31

### Fixed

- A matured calculated fixed income title takes contributions and statement adjustments up to its maturity: the date picker starts there and a notice says so, instead of opening the generic error screen (fix 18).
- Refused fixed income actions (contribution after the maturity, adjustment or redemption out of range, terms, duplicate rate) show a specific text in the form, with the dates (fix 18).
- Any refused action (422) the app has no text for stays in the form with a neutral message and is reported, instead of the generic error screen (fix 18).

## [5.54.2] - 2026-12-31

### Fixed

- The round check of a routine row is centered, with a circular hover and focus ring, on Today and Week (fix 17).

## [5.54.1] - 2026-12-31

### Fixed

- The "Next 12 months" dialog opens centered with spacing and scrolls down to the last month (fix 16).
- The 12-month charts in the dialog and in the sidebar now draw their bars (fix 16).
- The inbox summary counts goal items in Outflows (fix 16).

## [5.54.0] - 2026-12-31

### Fixed

- The language you choose is saved on your account and kept after logout and on every device (fix 14).
- A fresh install opens in the device language (Portuguese or English) instead of always English (fix 14).
- The theme is kept on the device after logout (fix 14).

## [5.53.0] - 2026-12-31

### Added

- A routine has an Expenses tab: the month total, what is planned until the end of the month, the last 12 months, per task and per month (spec 187).
- "Link expenses" picks finance expenses, installments, series and splits for a routine, with suggestions and an optional task (spec 187).
- Finance rows linked to a routine show a "Routine: <name>" chip and line; unlinking never deletes the transaction (spec 187).
- Deleting a routine or a task says how many linked expenses stay in Finances (spec 187).

## [5.52.0] - 2026-12-31

### Added

- Routine tasks can take items out of the stock when they are done, automatically or asking first; the task form picks the items and the quantities (spec 186).
- Stock chips and "Low stock" or "Out of stock" badges on the tasks of Today, Week, Overdue, Maintenance and the routine, and on the Home card (spec 186).
- The toast says what was taken out of the stock, and Undo puts it back (spec 186).
- The stock item lists the routines that use it and the movements they made, with a link to the task (spec 186).
- Deleting a stock item or moving it to another owner tells how many routine tasks stop using it (spec 186).

## [5.51.0] - 2026-12-30

### Added

- Routines › Rooms: every owner has an editable list of rooms (7 suggestions to start), and a task can belong to one room; Today can be grouped "By room" (spec 185).
- Routines › Maintenance (`/routines/maintenance`): tasks that repeat every month or more are listed with the last time, the next time and a one-tap "Mark done" with an optional note (spec 185).
- Task form: "Count from the last time done" starts the next date from the day you actually did it, and the maintenance choice can be edited (spec 185).
- Routine history shows the note of a mark and how late it was done; a new "Home maintenance" template joins the ready-made ones (12 templates) (spec 185).

## [5.50.0] - 2026-12-30

### Added

- Routines › Templates (`/routines/templates`): 11 ready-made templates in 5 groups (House, Pet, Workout, Health, Study) and your own, with use, rename and delete (spec 184).
- "New routine" starts from scratch or from a template: untick tasks, change the name, owner, color, icon and each task's frequency and time, and create everything in one tap (spec 184).
- Routine menu: "Add tasks from a template" (repeated names are skipped) and "Save as template" (new or replace, personal or family) (spec 184).
- The empty routines list offers the five groups as shortcuts (spec 184).

## [5.49.0] - 2026-12-30

### Added

- Routines › Summary (`/routines/summary`): a Week or Month report (up to 12 months back) with the completion rate and its change from the previous period, a done × missed chart, one card per person (you first, then alphabetical, no ranking) with done, skipped, missed, the rate on their own turns, the load against the fair share and who covered for whom, a "No fixed owner" line, a row per routine and highlights (longest streaks, most missed, turn alerts) (spec 183).
- The occurrences of a person (a two-column dialog on the web, a sheet on the phone): the counted occurrences of the period grouped by day with the All, Missed, Skipped and In someone's place filters; each row opens the task history on that month (spec 183).
- Settings › Notifications › Routines: the "Weekly and monthly report" switch (Monday and day 1, at the summary time), off by default; the push opens the Summary on that period (spec 183).

## [5.48.0] - 2026-12-30

### Added

- The history of a task (`/routines/tasks/<id>/history`): a month calendar up to 12 months back with each due date done, done ahead, skipped, missed, overdue or planned, and what happened on a day (who did it, in place of whom, when it was marked, the skip reason), with Undo, Mark done and Skip inside the 7-day window (spec 182).
- The current streak, the record and the completion rate over 30 days, 90 days or 12 months with the done, skipped and missed counts; "Who did it" with a bar per person and how many times someone covered for another (family routines) (spec 182).
- A streak chip (from 2 in a row) and a 30-day completion chip on every task of the routine detail, a task menu with "View history", and "streak frozen at N" on archived tasks with their own history (spec 182).
- "View task history" in the menu of Today, Week and Overdue; a hint in the task form that changing the frequency restarts the streak and the % (spec 182).

### Changed

- A schedule change notice on the history: the numbers count from the change and older marks show as "off schedule" (spec 182).

## [5.47.0] - 2026-12-30

### Added

- A "Routines" card on the Home, right above Finance: today's progress ("4 of 9 done"), the next 3 tasks that are yours with a one-tap check, "Undo" for 4 seconds and "+N on Today" (spec 181).
- Week goal ("Week: Gym 2 of 3"), "N overdue from earlier days" and "N swap requests for you" lines that open Week, Overdue and Today (spec 181).
- Compact cards for "Nothing for today" (with tomorrow's count) and "All done today"; no card at all without routines (spec 181).

## [5.46.0] - 2026-12-30

### Added

- Routine push notices in Settings > Notifications: a "Routines" card with on-time reminder, today's tasks and overdue and missed turns, and a "You would receive today" preview that follows the switches (spec 180).
- The bell on the routine detail opens "Routine notices": mute one routine just for you, see which types are on and the next timed reminders, greyed out when a swap or the quiet hours skip them (spec 180).
- Routine cards in the notice center (reminder, overdue, "did not do the last 3 times" and the daily summary lines); a reminder opens Today on the task, highlighted, and a turn alert opens Overdue on the person (spec 180).

## [5.45.0] - 2026-12-30

### Added

- The new "Overdue" screen of Routines (opened from "See all" on Today): everything that was due and is not done or skipped, grouped by person, with "Do it now", "Skip" and the task menu, and the missed of the last 7 days (spec 179).
- An unmarked repeating occurrence becomes "Missed" when the task's next time arrives, or after 7 days; the Week and the past days show "Missed" (it replaces "Not done") and it can still be marked done or skipped inside the mark window (spec 179).
- "Skip all of this task": skip every open and missed date of the last 7 days at once, with the same reason (spec 179).
- The alert "did not do the last 3 times" on Overdue, Week and the routine detail, and a count of your own overdue on "From previous days" (at most 5 rows) and on the "Today" item of the menu (spec 179).

## [5.44.0] - 2026-12-30

### Added

- The new "Week" section of Routines: the whole week as a person x day grid (a list by day with a day selector on the phone), with each task's state, day and week totals and a "This week" band for "X times a week" tasks (spec 178).
- Mark, skip, undo, hand over or swap a task straight from the week, with the same menu and windows as Today (spec 178).
- Step through the weeks (26 weeks back and ahead); a past week shows what was left undone as "Not done" and explains the 7-day mark window (spec 178).
- Filter the week by owner and by routine (spec 178).

## [5.43.0] - 2026-12-30

### Added

- Ask someone to take a routine task or propose a swap: a "Requests for you" block on Today with Accept and Refuse, and a push for the other person (spec 177).
- Change whose turn it is for one date, with no acceptance and with the week load before and after; it shows in the history (spec 177).
- A "Next 14 days" list per rotation or single-assignee task, with the same request menu as Today (spec 177).
- The Today item of the Routines menu shows the number of open requests (spec 177).

## [5.42.1] - 2026-12-29

### Fixed

- The production web container sends its logs to Loki through its own stack configuration; the stack now requires the `LOKI_URL` variable.

## [5.42.0] - 2026-12-23

### Added

- A weight from 1 (very light) to 5 (very heavy) on family tasks, with a live "Task load" box in the task form that shows the points a week and who keeps the task (spec 176).
- The new "Split" section of Routines: each member's planned and done load for a week, a balanced or uneven status and up to three one-tap suggestions to move a task to a lighter member, with Undo (spec 176).
- Step through the weeks of Split (26 weeks back and ahead): past weeks show what was done, future weeks what is planned (spec 176).
- The routine detail shows the weight of each family task, and the activity history shows its changes (spec 176).

## [5.41.0] - 2026-12-23

### Added

- Rotation as a way to assign a family task: an ordered list of 2 to 20 members whose turn passes each occurrence, each week or each month, with who starts it (spec 175).
- The task form shows the "Next turns" (the next 6 due dates with their person) and reorders members by dragging or with the arrow buttons (spec 175).
- The turn on the routine detail ("Today: Marina · Fri: Pedro", "This week: Marina") and on Today ("Your turn", "Marina's turn", "In place of Marina") (spec 175).
- "Only mine" and "By person" follow the turn, and a task done by someone else's turn reads "Done by You in place of Marina" (spec 175).

## [5.40.0] - 2026-12-23

### Added

- "Today" screen of Routines, now the module's landing: the occurrences of the day grouped by period or by person, "Only mine", owner filters and a day navigator for 7 days back and 7 ahead (spec 174).
- Tick a task with one tap (with a 5 s "Undo" toast), skip it with a reason, mark it as done by another member, and undo from the circle or the row menu (spec 174).
- Previous days leftovers, "Next days" with "Do it now" (done ahead), the week goal of "X times a week" tasks and the progress of the day (spec 174).
- Deleting a routine or a task now says how many marks go with it, and the history lists the marks (spec 174).

## [5.39.0] - 2026-12-23

### Added

- New "Routines" module: routines of a person or a family with a color and an icon, listed with owner filters and an archived list (spec 173).
- Tasks with a frequency (every day, days of the week, every N days, months or years, X times a week, once), a time of day and assignees, with a live summary and the next dates in the form (spec 173).
- Archive, reactivate, move to the family and delete a routine or a task, with the confirmation that counts the tasks (spec 173).
- "Routines" in the navigation rail, the bottom bar and the history filter (spec 173).

## [5.38.0] - 2026-12-23

### Added

- "Para lançar" shows each financing, goal and reinvestment with a "+N próximas" line and a "Próximos 12 meses" modal (spec 172).
- Next installments, goal months and estimated reinvestment count as projected values in future months of the list, daily balances and the dashboard (spec 172).
- The Home group and the financing and goal details show the same "+N próximas" line (spec 172).

## [5.37.0] - 2026-12-23

### Added

- Financings by a fixed installment: a new "Valor da parcela" option in the financing form, with a live preview (months, last installment, interest until the end and the comparison with SAC) and the minimum amount explained before saving (spec 171).
- The monthly item and the card show the fixed amount; recording more or less than it explains the effect, "Amortizar" offers reduce term (keeps the amount) or reduce installment (new amount, same end), and "Mudar parcela" changes the amount or goes back to SAC, with undo in "Pagamentos feitos" (spec 171).

### Changed

- The financing form picks its category with the standard category picker (tree, most used, create in place) instead of a flat list (spec 171).

## [5.36.0] - 2026-12-22

### Added

- Investment review: the matrix score now starts at 50 and each Yes or No moves it by the same amount; every question must be answered ("Don't know" counts) to mark the asset as reviewed, with complete and incomplete groups and a "next blank" shortcut (spec 170).
- A "Data to answer" panel in the review (three columns on wide screens, a "Data" sheet on the phone): the asset's share of the portfolio and of its class against your limits, its sector with the largest positions, class versus target, price, result and income (spec 170).
- Optional limits for the share of one asset in the portfolio and in each class (Allocation targets) and a sector per asset, filled automatically for Brazilian stocks and REITs and editable by hand (spec 170).

## [5.35.0] - 2026-12-22

### Changed

- The card of an income series that is over and has nothing left to receive no longer shows in the asset detail; its incomes stay in the list (spec 169).
- An ended series card prints one reason line instead of two equal sentences, with its own text for end date and split (spec 169).

## [5.34.0] - 2026-12-22

### Added

- Goals under Finance (menu "Objetivos"): the amount, the deadline month and where the money is kept (accounts and investments, with a mode and an optional cap); the app computes how much to save each month and shows the state (on track, ahead, behind, done, deadline passed) (spec 168).
- A goal detail with the month item, where the money is kept (with the overlap warning), the month-by-month history and the plan to the deadline; trip savings goals show in the same list, read-only (spec 168).
- The monthly amount of each goal is a "To record" item: record it as a transfer or an investment purchase from a prefilled form with the goal panel and a "Save in" toggle, or skip the month with undo (spec 168).

## [5.33.0] - 2026-12-21

### Added

- Financings (SAC) under Finance: list with the balance, the installment of the month and the interest paid, a detail with the projected schedule, a simulator of extra payments and the payments made (spec 167).
- Create and edit a financing with a live SAC preview; amortize (reduce installment or term), adjust the balance to the bank statement and change the remaining installments, with undo (spec 167).
- The monthly installment shows up in To record; its record form shows what the installment is made of and what an extra payment turns into (spec 167).
- Payment rows carry a financing chip and can be unlinked from the financing (spec 167).

## [5.32.0] - 2026-12-21

### Added

- "To record" items now count as projected values: rows on their day in the Transactions list (Record / Discard menu), inside the projected balances, the month summary, the dashboard, the card invoices and the card limit, each with an "includes … To record" line that opens the inbox (spec 166).
- "Include To record" switch in the filters (list and dashboard), with a "Without To record" chip while it is off (spec 166).
- Card invoices list their To record items and the payment sheet says they are not part of the payment, without blocking it (spec 166).
- Dashboard categories show a "To record without category" bucket; the Home balance card notes items without an account (spec 166).
- Integrations: choose a default account or card for the items whose name matches nothing (spec 166).

## [5.31.0] - 2026-12-17

### Added

- "To record" inbox: pending items appear in the Home upcoming card and in a new Finance section, open the prefilled transaction form and can be discarded with undo (spec 165).
- Monthly reinvestment: a per-owner setting on Investments › Settings rounds the month's received income up to R$ 50 into a To record item (spec 165).
- Integrations: create and revoke scoped API tokens in Settings › Integrations and send card expenses to the To record inbox from iPhone Shortcuts (spec 165).

## [5.30.0] - 2026-12-17

### Added

- Trip ideas: save trips without dates, with an estimated cost, and plan them later (spec 164).
- An Ideas tab with the wishlist cards ordered by forecast, "+ New idea" in the header (FAB on the phone), an empty state, and "Plan this trip" with the dates suggested from the idea's when and duration (spec 164).
- "Back to idea" on a planned trip (with a blockers dialog when the trip already has dated data), the "From the idea" reference card on the planned trip, and the idea estimate shown next to the budget total and the savings goal target (spec 164).

## [5.29.0] - 2026-12-16

### Added

- Close a trip: a closing screen lists what is still open after the trip (estimated expenses by card invoice, bookings with an amount left to pay, pending settlements, wallet leftover, unpaid expenses) with a short summary, and "Complete trip" goes through it; a finished trip with nothing pending shows "Closed on" (spec 163).
- Check invoice: confirm all the estimates of one card invoice together, typing the invoice values or one bank rate, with the IOF added to each expense and shown apart (spec 163).
- "Keep for the next trip" for the cash left in a wallet, "IOF paid" and "Closed on" in the trip report, a "Closing" line on the Home card of a finished trip and a summary notice when a card invoice with estimated trip expenses closes or is about to be due (spec 163).

## [5.28.0] - 2026-12-16

### Added

- Exchange and wallets on a trip with a destination currency: buy currency into cash or global-account wallets, the average cost of each wallet against today's rate, a plan with what is left to buy and the amount per month, and a rate alert (spec 162).
- Spending paid from a wallet counts at the wallet's average cost in the trip total, budget, day panel and report (spec 162).
- Count the cash in hand during the trip and record the difference as an expense, and exchange the leftover back to reais with its result in the report (spec 162).
- The Home card of a trip still to come shows how much currency is left to buy; the expense form lists the trip wallets first (spec 162).

## [5.27.0] - 2026-12-15

### Added

- Savings goal for a trip: a target (by default the budget total), a deadline, the accounts and investments where the money is, the amount to save per month and an "on track / behind / done" state (spec 161).
- Create the monthly transfer from the goal in one tap, with a warning and "Adjust" when it is below what is needed (spec 161).
- The Home card of a trip still to come shows how much to save this month; after departure the goal shows its result (spec 161).
- Moving a personal trip to a family tells which accounts of the goal will be removed (spec 161).

## [5.26.0] - 2026-12-15

### Added

- Settle up a trip: a "Settlements" tab in the split with the shortest list of payments, recording a payment between two groups (in or out of Finances) and the balance after each one (spec 160).
- "Settled ✓" per group, "All settled" for the whole trip and "Waive" for small leftovers (spec 160).
- Settlement entries in Finances are read only ("Edit in the trip") and the Home card of a finished trip shows what is left to settle (spec 160).

## [5.25.0] - 2026-12-15

### Added

- "Split" section on the trip detail and a split screen: balances per group ("to receive" / "owes", in R$), the expenses with their state and bulk actions, for trips with people outside the household (spec 159).
- Share an expense equally, by weights or by amounts (or mark it as ours), group guests, and record expenses paid by someone else with the rate of the day (spec 159).
- Removing a traveler who is in the split asks to redistribute their parts first (spec 159).

## [5.24.0] - 2026-12-14

### Added

- "Weather" section on the trip detail: the real forecast for the next 16 days and, further away, the typical climate of the same dates (10-year average), day by day and in the right city, with a day modal (spec 158).
- Weather city of each destination in the trip form, with a chooser for names shared by several cities (spec 158).
- Weather on the Home trip card before the trip, in the day panel during the trip, in the itinerary day headers and as a discreet hint on the packing list (spec 158).

## [5.23.0] - 2026-12-14

### Added

- "Trips" card in Settings › Notifications with the five travel notice types (bookings, preparation, start and complete trip, daily expenses, budget) (spec 157).
- Bell on the trip detail opens "Trip notices": mute the trip for yourself and see the next timed reminders with the time zone in use (spec 157).
- Notice center: reminders with the "Reminder · time" badge, trip lines and the booking code; opening a notice goes to the trip, its bookings or the expense form (spec 157).

## [5.22.0] - 2026-12-14

### Added

- Packing list on each trip: items in free categories with a fixed or per-day quantity that follows the trip dates, shared or for one traveler, a "to buy" flag, a packed tick and "Repack for the return", plus a "Packing" section on the trip detail and a packing screen with Missing / All / Packed (spec 156).
- "Basic bag" and your own packing templates: apply them for yourself or for a traveler without repeating items, save a trip's packing list as a template and manage templates on their own screen (spec 156).

## [5.21.0] - 2026-12-14

### Added

- Preparation checklist on each trip: items in fixed groups with a deadline counted back from the departure, a responsible traveler and who ticked each one, a "Preparation" section on the trip detail and a checklist screen with Pending / All / Done (spec 155).
- Ready templates (international, domestic, leave the house ready) and your own templates: "Start with a template" previews what is created and skips repeated items; "Save as template" and a templates screen (spec 155).
- The Home card before the trip gets a "Checklist" line first (5 of 12 · 2 late, or "Create checklist"), and shows at most four lines (spec 155).

## [5.20.0] - 2026-12-14

### Added

- The Home shows a "Trip" section: a countdown and what is still missing before the trip, today's money, itinerary and "+ Expense" during it, and the total spent with "Complete trip" and the report after it (spec 154).
- The section sits at the top of the Home while a trip is in progress, and below Investments otherwise; a finished trip's card can be dismissed (spec 154).

## [5.19.0] - 2026-12-13

### Added

- Add a trip to your phone calendar: a private link that updates by itself (Apple Calendar, ICSx⁵ and others), or a one-off `.ics` download (spec 153).
- Choose whether the itinerary and the trip itself go in; copy, regenerate or stop the link at any time (spec 153).
- "Add to calendar" on a booking adds only that booking (spec 153).

## [5.18.0] - 2026-12-12

### Added

- Attach PDFs and photos to a booking (camera, gallery, files, drag and drop): thumbnails, open, rename, reorder, download, share and delete (spec 152).
- Photos are reduced and lose their location; limits and the space used are shown, with a warning near the quota (spec 152).
- A paperclip with the count on booking cards and "Open attachment" next to "Copy code" in "Itinerary today" (spec 152).
- Files picked in the new booking form are sent right after it is saved (spec 152).

## [5.17.0] - 2026-12-11

### Added

- Bookings of a trip: flights, lodging, car, transport, tickets and insurance with code, local times, address, link, phone, covered travelers and total; a "Bookings" screen with filters and a "To book" block, and a "Bookings" section in the trip (spec 151).
- Payments link to a booking ("Record payment", "Link existing") and show Paid, Scheduled and Left to pay; the form of a new expense can be opened from a booking (spec 151).
- Bookings show up in the itinerary by themselves on their days, with "Copy code", and "Next booking" in the day panel (spec 151).

## [5.16.0] - 2026-12-10

### Added

- Day-by-day itinerary of a trip: a screen with every day, the places and free items of each day in order with an optional time, the city and title of the day, a "Route of the day" link to Google Maps and "To schedule" for the places without a day (spec 150).
- An "Itinerary" section in the trip, "Itinerary today" in the day panel, and "Schedule" plus the "Day N" line on the places screen (spec 150).
- Changing the dates of a trip asks whether to move the itinerary together (spec 150).

## [5.15.0] - 2026-12-08

### Added

- Places of a trip: a Places section in the trip with the first five, and a Places screen with the estimate per person, tabs (all, not visited, visited), category and priority filters, search and the places grouped by destination (spec 149).
- A new place: paste a Google Maps link and the name fills in; pick a suggested or your own category, the destination, the priority, an estimated cost per person, hours and a note; "Open in Maps" works with or without a link (spec 149).
- Mark a place as visited with the date, 1 to 5 stars and "recommend", undo it, and see every visited place of your trips grouped by country and city in the new "Places visited" section (spec 149).
- Place categories per user or family with suggested ones, color and icon, archive and delete (spec 149).

## [5.14.0] - 2026-12-08

### Added

- Trip report: a "See report" button on a finished trip (and "Report" on the others) opens the total, the cost per day and per person, planned × actual per budget line, spending by category, by day, before/during/after, by currency and who paid, all in ≈ R$ (spec 148).
- Compare trips: a new Trips section puts 2 to 4 trips side by side (total, cost per day and per person, budget used and the root categories) with the lowest and the highest value of each row marked (spec 148).
- Tapping a day bar or "Before" / "After" in the report opens the trip expenses filtered by that day or phase, with a chip that clears it (spec 148).

## [5.13.0] - 2026-12-08

### Added

- Day panel on a trip in progress: how much you can still spend today (from the budget lines marked "In daily"), what was spent today, today's expenses and the pace of each day; tap a day to filter the expenses by it (spec 147).
- Budget dialog: an "In daily" switch per line and on Others, with a card that explains it and shows the daily amount per day; while planning, the budget shows the amount per day (spec 147).
- The travel mode banner in Finances ends with "Today: R$ X left" (or "over") when one trip is active and has a daily allowance (spec 147).

## [5.12.0] - 2026-12-07

### Added

- Trip budget: each trip gets a "Budget" section above its expenses with the budgeted, spent (estimated included), planned and remaining amounts and one row per category with its progress, a warning from 80% and "over" past 100% (spec 146).
- Tapping a budget line shows only the expenses of that category (and its subcategories) with a chip to clear the filter (spec 146).
- Build the budget in a two-column dialog: add categories from the picker or from suggestions (used in the trip, most used in past trips), type the planned amount, order the lines and set an optional amount for Others (spec 146).
- Moving a personal trip to a family tells how many budget lines use personal categories and will be removed (spec 146).

## [5.11.0] - 2026-12-06

### Added

- Travel mode: while a trip is in progress, the new transaction forms come with the trip (clearable, with a picker when two trips are active), Finances shows a banner with "Open trip" and "Turn off", and the trip has a "Travel mode" switch for each traveler (spec 145).
- Local currency on a trip expense: type the amount in the trip currency on a BRL account or card, see the BRL value at the day's rate (editable) and save it as an estimate with a badge and "€ 38,50 × 6,1234" in the list (spec 145).
- "Confirm real amount": the trip lists the estimated expenses to confirm with the invoice amount, shows the difference and the effective rate, and keeps the original amount (spec 145).
- The trip shows "Total ≈ R$" with the other currencies at each day's rate, and how much of the BRL total is still estimated (spec 145).
- Accounts, cards and trips accept GBP, ARS, CLP, UYU, MXN, CAD, CHF and JPY (spec 145).

## [5.10.0] - 2026-12-05

### Added

- Trip expenses: the trip detail lists its expenses with totals per currency, a "Planned" figure and read-only rows of other members; add an expense from inside the trip (the finance forms open with the trip locked) or bring transactions you already entered, and remove them from the trip without touching Finances (spec 144).
- Transactions show a trip chip that opens the trip, and a "Trip" filter in the Filters modal; the CSV export gets a "Trip" column (spec 144).
- Deleting a trip says how many transactions stay without a trip, and moving a personal trip to a family says its personal expenses become visible to the members (spec 144).

## [5.9.1] - 2026-12-04

### Fixed

- Review modal: with a Fundamental matrix the sheet is wider and the questions get most of the width, so they no longer break one word per line (spec 142).
- Matrix group modal: wider, the questions read on one line, and move up/down/remove are icon-only buttons beside each question (spec 142).
- Fundamental matrix screen: removed the floating add button; "New group" stays in the header (spec 142).
- Matrix group cards: one per row, split in two (details and icon-only actions on the left, at least five questions on the right) (spec 142).
- Trip form: the country of the last destination is kept as the default of the next one, and can still be changed (spec 143).

## [5.9.0] - 2026-12-04

### Added

- Trips module (spec 143): "My trips" with In progress, Upcoming and a Past timeline by year, a trip detail with its status, countdown and travelers, and a trip form with destinations, dates, cover, destination currency and travelers (family members or guests by name).
- The app suggests "Started?" / "Finished?" from the dates but never changes the status by itself; cancel, reopen, move a personal trip to a family and delete are in the trip menu (spec 143).
- Trip writes appear in the activity history under "Trips" (spec 143).

## [5.8.0] - 2026-12-04

### Added

- Fundamental matrix section (spec 142): groups of yes/no questions per owner (weighted or eliminatory, by asset class, default per class), a suggested template and "Copy groups from…".
- Reviews carry the matrix: Yes / No / Don't know per question, pre-filled from the previous review, a live 0-100 score (Failed when an eliminatory answer is No) that suggests the asset score (spec 142).
- Asset detail "Analysis" block and a question by review history screen that marks the answers that changed (spec 142).

## [5.7.2] - 2026-12-03

### Fixed

- Stock screen on narrow windows and phones (fix-9): the title no longer collapses into a one-letter column, the header keeps barcode, "More actions" (group items, categories and locations) and add on screen, sort sits beside the search, filter chips bleed to the edge and category/location buttons truncate to one line.
- Page headers move their actions to the next row instead of squeezing the title when they do not fit.

## [5.7.1] - 2026-12-03

### Changed

- Income suggestions (fix-8): only incomes with a confirmed payment date from today on are listed and counted, nearest payment first; the card shows the payment date first and drops the "payment passed" and "payment to be defined" lines, and the empty state says no upcoming income is announced.
- Data sources screen lists the new US payment-date source (Nasdaq public page).

## [5.7.0] - 2026-12-03

### Added

- Investments > Reviews (spec 141): choose a window (3, 6, 12 months or 1-24) and the app spreads the review of every asset across it, one per day, with the asset reviewed longest ago in detail.
- "Mark as reviewed" saves a snapshot of the asset with a note and a new score, and draws the next date; "Postpone 7 days" can be undone for 10 minutes.
- A "Reviews" block on the asset detail, a "Review" chip on due assets in the list, an overview card and a reminder in the daily summary (preference "Investment reviews").

## [5.6.0] - 2026-12-03

### Changed

- Investments > Assets reorganized (spec 140): a summary card with the total, result and an allocation bar that filters by class, a single "Pending" strip, and one collapsible colored block per class with its value, share and result.
- Leaner rows: four columns with a main value and a lighter detail, class-specific columns (fixed income shows invested, maturity and net), value-descending order with a sort menu, and a badge only when a quote is old, manual or missing.
- The open blocks and the sort are remembered on the device; the phone shows the same hierarchy.

## [5.5.0] - 2026-12-03

### Added

- New Allocation section in Investments: set a target percentage per asset class, see the distance to it and which classes are furthest away (spec 139).
- Asset score from 0 to 100 (0 = no new money goes to the asset, marked on the card), edited in the asset form and with steppers in the Allocation section, that sets how much of a class an asset should hold (spec 139).
- "Where to invest": type an amount and get at most 2 or 3 large contributions with the reason, a table of how the portfolio looks afterwards and a "Record purchase" shortcut (spec 139).

## [5.4.0] - 2026-12-02

### Added

- A purchase closing can be resumed: leaving the closing wizard no longer blocks the purchase, and "Continue closing" reopens it at the saved step with the receipt total and prices already filled (spec 138).
- The closing continues on another device: the first one turns read-only with "Continue here" (spec 138).
- Another family member can take over a closing in progress after a confirmation; the purchase, the list and the Home show who is closing and at which step (spec 138).
- The closing wizard says when the cart changed since the last step and offers "Start the closing over" (spec 138).

## [5.3.0] - 2026-12-02

### Added

- Shopping mode: the "Marcar item" sheet has a Unit, Kg or Liter selector; a new item starts in unit, an existing one with its own unit (spec 137).
- An item with stock shows the selector locked with the reason; an empty item can change unit and the change is applied when the purchase closes (spec 137).
- Closing step 1 warns when stock entered meanwhile and offers "Use unit" to bring the row back (spec 137).
- The sheet opened by a scan now puts the focus on the price, ready to type (spec 136).
- Price per kg or per liter is labeled as such and never compared with a price per unit (spec 137).

## [5.2.1] - 2026-12-02

### Fixed

- Transactions, "Balance of {{month}}": the favorite's Projected in a future month no longer adds the two months before it, skips the legs of projected transfers and counts projected card purchases of the cards it pays (fix-7).
- On the phone the balance card no longer cuts amounts: a compact table with the currency named once and signs on Projected (fix-7).
- The result of a month now includes the projected items, with a "with projected" caption (fix-7).

## [5.2.0] - 2026-12-02

### Added

- In shopping mode, scanning a code opens the "Marcar item" sheet over the reader (quantity, price, expiration and, for an unknown code, the product name); "Salvar e ler o próximo" saves and keeps scanning (spec 136).
- Scanning the same code again adds +1 to the same cart row and says so in the sheet (spec 136).
- On web and tablet the reader and the sheet share the modal in two columns (spec 136).

## [5.1.2] - 2026-12-02

### Fixed

- In shopping mode the cart lists the newest item first, in the purchase screen and in the closing steps; editing a row keeps its position (spec 135).
- The notice center shows the real item count of a notice even when the API sends only its first 50 items.

## [5.1.1] - 2026-12-02

### Fixed

- Approving an income suggestion with an edited account or category works again instead of "Something went wrong" (fix-6, needs API 8.1.1).
- A refused request names the field to check ("Check the field: Account"), or asks to update the app when the app sent data the server does not accept (fix-6).

## [5.1.0] - 2026-12-02

### Added

- The home investments card shows the month's income as received + to receive, with a progress bar and "N late to confirm" (spec 134, needs API 8.1.0).
- Tapping the card opens "Income of the month": the late, to-receive and received incomes in one column, the asset ticker in full, each planned one with a Confirm action (spec 134).
- A new single income dated today or earlier starts as Received, a future one as Planned, until you pick the status by hand (spec 134).

## [5.0.0] - 2026-12-01

### Changed

- Stock items now group brands: one item ("Leite") holds the stock rules and the total, each brand ("Italac · Integral 1 L") holds its own barcodes, prices and lots (spec 133, needs API 8.0.0).
- The item detail shows lots with their brand, "use primeiro" for the lot to consume first and a "Marcas" section with prices per market, the cheapest brand and a price chart (spec 133).
- Entries ask for the brand and the price; shopping mode and the purchase closing choose the brand of each item, and the shopping list shows the price of each brand (spec 133).

### Added

- "Agrupar itens" suggests grouping items with similar names, and "Juntar com outro item" and "Separar esta marca" merge and split by hand; a scanned code of an unknown product offers "É uma nova marca de …?" (spec 133).

## [4.7.2] - 2026-12-01

### Fixed

- Paying a recurring bill or a stock purchase posting with the ✓ works again, and a refused write no longer says "account archived" when the real reason is another one (fix-5).

## [4.7.1] - 2026-12-01

### Fixed

- Web tooltips (transaction notes, balances, truncated texts) open next to their icon, flip above near the bottom of the window, stay inside it, point to the icon with an arrow and hide on scroll or resize (fix-4).

## [4.7.0] - 2026-12-01

### Added

- Investments has a "Fontes de dados" section: one card per market data source with its status, monthly quota (brapi) and last success or error, a "Testar agora" button and the order of the sources for each kind of data (spec 132).
- The asset detail shows where the price came from ("Fonte: Yahoo · 13:05") with a link to the new section (spec 132).
- Notification settings have a switch for data source warnings (brapi quota almost used up or used up, closing quotes not updated) (spec 132).

### Changed

- The asset detail no longer says quotes update every hour: B3 quotes refresh at 11:05, 13:05, 15:05 and 18:30 (spec 132).

## [4.6.0] - 2026-11-30

### Added

- The web app now confirms every push it receives (offline confirmations are kept and sent on the next push or when the app opens), so an unconfirmed notice can be sent again later the same day (spec 131).
- Home shows a "Resumo de hoje" card while today's summary is unread, with "Ver resumo" and a dismiss that lasts until tomorrow (spec 131).
- Notification settings show, for each web device, the last confirmed notice or since when notices go unconfirmed, and explain how the delivery works (spec 131).

### Changed

- Opening the app now reports the device every 5 minutes instead of every hour, which also stops that day's resends (spec 131).

## [4.5.0] - 2026-11-30

### Changed

- A split on a card invoice now reads as one purchase with its total (like the bank statement), collapsed, and expands to its parts with their categories; the invoice counts it once in "N compras" (spec 130).
- A filtered invoice shows the matching amount of a split "of the total" and the parts of other categories as one grey line.
- The focus and hover border of a split line is now the outline of its card, and "Edit" on a split reads "Edit split".

## [4.4.0] - 2026-11-30

### Added

- The Description of a new transaction now suggests from a dictionary of your last 12 months stored on the device, so it works right after opening the app, from the Home or a shortcut, and offline (spec 129).
- A suggestion shows its account or card on a second line and, when the last 3 uses had the same amount, fills Amount for you ("Same amount the last 3 times"); a small typo in the description still finds it, marked "similar".

### Changed

- A transaction you just saved shows up as a suggestion right away, and the dictionary is deleted when you log out or delete your account.

## [4.3.0] - 2026-11-29

### Added

- The barcode camera reader now works on Safari, Firefox and every browser on iPhone, not only Chromium: the decoder loads only when a reader opens on a browser without native support (spec 128).

### Fixed

- The Investments history screen no longer sits flush against the screen edge: it has the same margins and section header as the Finance history.
- Refusing the camera in the code field of the item form now shows "Permita a câmera nas configurações" instead of an empty area (spec 128).

## [4.2.0] - 2026-11-27

### Added

- **Histórico** in the Finance and Investments menus: a read-only list of everything created, edited or deleted in the last 6 months, with who did it, the amount, the booking date (warned when it is far from the action day), before → after of edits, search and filters by period, action, owner and author; open the affected item from the entry (spec 127).
- Imports, series edits, plans, splits and conversions show as one entry with a detail modal listing the affected items (two columns on web and tablet, a bottom sheet on mobile). Needs API 7.1.0.

## [4.1.0] - 2026-11-26

### Changed

- One tree picker for every category and location choice: colors, icons, sub-levels, most used chips and a search that keeps the parent, siblings and children of each match, in transactions, installments, splits, import, investment income, stock items, catalog, purchase closing and the filters (spec 126).

## [4.0.0] - 2026-11-26

### Changed

- **Breaking:** Estoque › Categorias e locais is now a screen (tabs Categorias | Locais, owner chips, tap a row to edit) instead of a button that opened a sheet; it needs API 7.0.0 (spec 125).

### Added

- Color and icon on stock categories and locations (icon catalog with search, shades of the parent for subcategories, "Aplicar às subcategorias"); locations nest one level (Cozinha › Geladeira) and the stock filter, item pickers and owner change follow the tree (spec 125).
- Delete with items: choose where they go (or leave them without a category/location) in one step; "Ver itens" opens the stock list filtered by the category or location (spec 125).
- Print the QR codes of all locations on one page; suggestions of an empty owner come with color and icon and can be unchecked before creating (spec 125).

## [3.7.0] - 2026-11-25

### Added

- Notifications (spec 124): a bell with the unread count in the app headers opens the notice center (the last 30 days, a daily summary and urgent notices, filters by stock and finances, "Marcar todos como lidos").
- Push for what expires and what is due: one summary a day at the time you choose, plus a push on the day for what becomes urgent later, on iOS, Android and the web; the app asks for the permission in context, with a card that explains why first.
- Configurações › Notificações: notice types, days before for bills and invoices, summary time, quiet hours, families and devices (turn off, remove, send a test).

## [3.6.0] - 2026-11-25

### Added

- Stock forecast (spec 123): the item detail shows how fast you use it and when it reaches the minimum and runs out, with a 12-week chart; items that will not last until the next trip enter the shopping list as "Previsto" and show "Acaba em ~N dias".
- "Compro a cada N dias" on the shopping list (Editar lista), with the next trip and the interval your closed purchases suggest.
- A warning when a lot will expire before it runs out ("Vai vencer antes de acabar", "Dispensar aviso") and the price paid per unit on each lot.
- Descartar shows the value of the waste; the new Estoque › Desperdício section shows the month by reason, category and item, and the list hints when you discard 30% or more of an item.

## [3.5.0] - 2026-11-23

### Added

- Stock barcode reader (spec 121): scan or type a code in the Stock tab, the quick add or the Home card; an item you already have opens a quick sheet (Entrou +, Saiu −, Abri), a code in two stocks asks which one, and a location QR opens the location.
- A code nobody has opens the new item form filled by Open Food Facts and AI (name, brand, unit, category, location, days after opening), each field marked with its source, within a daily AI limit; "Preencher com IA" and "Criar com IA" fill the form from a typed name.
- Shopping mode: "Ler código" adds the scanned item, a row named by Open Food Facts or a "Sugerido" placeholder to the cart.
- The new item form opens on the owner of the last item you created (stored on the device); an owner passed by the screen still wins.
- The item form reads a code with the camera, offers to link the code to an item with the same name and opens the item that already has it.

## [3.4.0] - 2026-11-23

### Added

- Stock shopping mode (spec 120): "Ir às compras" on a list starts or joins a purchase at a market; tick rows into the cart with a unit price or a line total and an expiration, "Não tinha", search to add items outside the list, totals for the cart, what is left and the forecast, price-change badges, and the writes wait offline and follow other people's ticks live.
- Closing wizard: receipt total, missing prices and weights, new items, suggested expirations and payment; it puts the lots in stock, posts one split (or one transaction) in finance and keeps the price history. Purchases left open (12 h) or waiting to be closed remind you on the Home.
- A finance split created by a purchase shows "Ver itens da compra" instead of the editor.

## [3.3.1] - 2026-11-21

### Fixed

- The open invoice's projected ("Prevista") purchases now appear inside the expanded invoice line of the transactions list, with an "Efetivar" action on the row (fix-2).
- Tapping a stored projected purchase — in the list or in the invoice — opens its edit form.

## [3.3.0] - 2026-11-19

### Added

- Split transactions: one purchase in several categories, shown as one expandable line like a card invoice; "Dividir" in the transaction form, "Total pago" with the remaining banner and the Desconto/ajuste part, undo split, delete group (needs API 6.3.0, spec 119).
- A filtered list shows the matching share of a split ("R$ 50 de R$ 280") and the Home next items show a split as one item.
- CSV export/import carry the new Split group column.

## [3.2.0] - 2026-11-18

### Added

- Stock shopping lists: Estoque now has Itens, Listas and Categorias e locais; each owner (you or a family) has lists with an estimated total, a default list and archive/reactivate (needs API 6.2.0, spec 118).
- Items below their minimum appear by themselves on their list (Automático); editing the quantity makes the row yours, removing it can be undone, and you can add stock items or text-only rows by hand (spec 118).
- "Adicionar à lista" on the item and a "Lista de compras" choice in the item form (spec 118).
- Home shows the "Lista de compras" card with what the stock asked for (spec 118).

## [3.1.0] - 2026-11-18

### Added

- Quick stock movement: − and + on every row (one request per series of taps, 2 s idle), per-item step, hold to type an exact quantity, "Abri" on the row and an expired-lot question before taking stock (needs API 6.1.0, spec 117).
- Undo notice ("Desfazer") and "Validade" after adding stock, and a queue that keeps movements made without connection and sends them later (spec 117).
- Quick add searches the stock and lists the most moved items (spec 117).
- QR code per location (share or print an A6 page) and a route that opens the stock filtered by that location (spec 117).

## [3.0.0] - 2026-11-17

### Changed

- **Breaking (needs API 6.0.0):** stock items keep their quantity in lots with their own dates; kg and L take decimals and show in g and ml below 1 (spec 116).

### Added

- Stock item detail with lots, history and the actions Add, Used, Opened, Discard and Adjust (spec 116).
- Minimum and ideal quantity with the "Restock" badge, per-lot expiration warnings, stock-only items and a name-similarity hint while typing (spec 116).
- Categories and locations per owner with finance mapping, archive and default suggestions; filters by category and location on the stock list (spec 116).

## [2.1.0] - 2026-11-17

### Added

- Recurring investment income: one form creates a series of incomes (every N days, weeks, months or years), with the past ones received, this month planned and the next ones projected (spec 115).
- An income can live only in investments ("Add to Finance" off): no account or category, and receiving it asks for the amount and the date only (spec 115).
- Edit or delete an income of a series for this one, this and the next ones or all; the asset shows a card per series and warns that a sale of every unit ends it (spec 115).
- Projected incomes of a series appear in Finance upcoming and open the asset (spec 115).

## [2.0.0] - 2026-11-17

### Changed

- **Breaking:** repeated transactions and transfers can repeat every N days, weeks, months or years (spec 114): the repeat block has a number stepper and Days / Weeks / Months / Years chips, a preview of the next dates and a range error. It needs the matching API release, so update the app and the API together.
- The list and the series screens say "Every 2 months" or "Monthly" instead of the old fixed frequencies ("Every 2 weeks" replaces "Biweekly").
- Editing "this and the next" shows the change of interval, for example "Every 2 months → Every 3 months".

## [1.26.0] - 2026-11-16

### Added

- Investments > Settings: the CDI, Selic and IPCA come from the Central Bank every business day and are shown with the date of the last update, the FX pairs, the titles that follow each index and a history of their changes; "Refresh now" fetches the stale ones (spec 113).
- The title detail warns while the indexes are not stored yet and when a redemption must be reviewed after the new CDI history (spec 113).

### Changed

- "% of CDI" and "IPCA + x" titles no longer ask for the index: they follow the real daily CDI and the real IPCA, so the value of existing indexed titles changes to the index of each day (spec 113).

## [1.25.0] - 2026-11-16

### Added

- Convert an asset into another of the same class (merger or ticker change): pick the destination (or create it), the record date and the ratio, and the whole position and cost move over with no realized result; the fraction left waits for its auction sale (spec 112).
- An optional cash part of the conversion becomes a redemption in finance, and the origin is archived with a link to the destination (spec 112).
- Edit or delete a conversion from its row; the middle of a chain stays locked until the later conversion is deleted (spec 112).

## [1.24.1] - 2026-11-16

### Fixed

- Picking a FII in the new asset form now moves the class to FIIs (and a stock to Ações), with a notice and a class badge on each search result (spec 111).
- Stocks and FIIs can be swapped on an asset that already has operations, after a confirmation (spec 111).

## [1.24.0] - 2026-11-16

### Added

- Investments Overview (spec 110): value, invested, open and realized result and income of a period, the evolution of invested vs market value, allocation by class, ranking by asset and income by month, with the same period selector as the finance Overview (without future periods).
- Investments now has two sections in the side menu and the section picker, like Finances: Overview (opened first) and Assets.
- New donut chart and colour dots in the component kit.

## [1.23.0] - 2026-11-11

### Added

- Investments on the home (spec 109): a new section between Finance and Stock shows the portfolio value, the cost and the result in R$ and %, the income received this month and the next fixed income maturity.
- The section follows the home owner filter, links to the suggestions to confirm and to the asset of the next maturity, warns when the quotes are old and offers "Add asset" when there is nothing yet.
- Two columns on web and tablet, one compact card on the phone.

## [1.22.0] - 2026-11-11

### Added

- Corporate events (spec 108): record a split, reverse split or bonus on an asset from the new "Event" tab of the operation form, with the position and average price after it previewed before you save.
- Announced events appear in the suggestions inbox (new All / Income / Events tabs) and on the asset, with a warning while one is pending; approve, edit or reject them.
- The fraction a reverse split or bonus leaves is shown on the asset and can be sold ("Sell fraction"), recording the auction cash and the realized result without changing the position.
- Deleting an event also deletes its fraction sale and that sale's finance entry; a dialog lists what goes with it.

## [1.21.0] - 2026-11-11

### Added

- Investment income (spec 107): record dividends, JCP, yields and interest per asset, planned or received, with the account and category already filled from what you used before; the income lands in your finances.
- Suggestions inbox: announced incomes for the assets you hold can be approved, edited or rejected, with the estimated net amount and the withheld tax estimate.
- Confirm a planned income with the amount that really landed in the account, from the asset or from the transactions list, where income rows now carry an "Income" tag.

## [1.20.0] - 2026-11-10

### Added

- Readable error reports (spec 106): unexpected web errors are sent with the original file and line, release, environment, the signed-in user id and the owner in view, so they can be fixed quickly.
- API failures are grouped by route (`HTTP 500 GET /v1/finance/transactions/:id`) and linked to the API error behind them; expected errors (4xx, offline) are never sent.
- No personal or financial data leaves the device: search text, form values, emails and names are stripped from every report.

## [1.19.0] - 2026-11-10

### Added

- Fixed income calculated from the rate (spec 105): register a CDB, LCI, LCA, Tesouro or debenture with its rate (prefixed, % of the CDI or IPCA + x), maturity and liquidity, and see its gross, estimated income tax, estimated IOF and net today without typing the value.
- Every contribution is a lot with its own date; redemptions record the amount that really landed, use the oldest lots first and estimate the withheld IR and IOF.
- "Update rate" keeps the past with the old rate, "Adjust by statement" corrects the computed value, and a matured title shows up first in the list asking to confirm the redemption.

## [1.18.0] - 2026-11-10

### Added

- Investments: B3 and foreign assets show an automatic quote (updated every hour while the market trades), the day's change and when it was updated; "Refresh now" updates them on demand, once per minute (spec 104).
- Asset detail: price block, quote panel, price history chart (1M, 6M, 1Y, All) with a dashed line before the first stored close, and, for USD assets, the result in USD and in BRL split into the asset's move and the dollar's move (spec 104).
- New asset form: ticker search with suggestions and a quote preview; only a ticker found by the market search can be saved for quoted classes (spec 104).
- Operations of USD assets take an exchange rate (BRL per USD), filled from the operation date when left empty (spec 104).
- A manual value holds over the automatic quote until a newer quote arrives; "Back to automatic quote" removes it (spec 104).

## [1.17.0] - 2026-11-10

### Added

- Create accounts in BRL, USD or EUR: the new currency field of the account form is chosen once and can't change afterwards (spec 103).
- The account list total is now "Total in BRL"; accounts in other currencies appear apart under "Other currencies" with one subtotal per currency (spec 103).
- Transactions and Home get a currency dropdown, shown only when you have active accounts in more than one currency, so a month, daily balance or lowest balance is never summed across currencies (spec 103).

## [1.16.0] - 2026-11-09

### Added

- Investments tab: register stocks, FIIs, foreign stocks, fixed income and private holdings as yours or your family's, and see quantity, average price with fees, cost, current value and open and realized result for each (spec 102).
- Record buys and sells with detailed fees; each one can add one entry to a finance account that moves the balance but stays out of income and expense (spec 102).
- Update an asset's value per unit by date, archive an asset, or delete it together with its operations and finance entries (spec 102).
- Investment entries in the Transactions list open their operation instead of the transaction form (spec 102).

## [1.15.0] - 2026-11-09

### Added

- Accounts have a type (Checking, Savings, Brokerage, Cash, Other): pick it when creating or editing an account, and the account list is grouped by type with a subtotal per group (spec 101).
- Choosing a type suggests its icon until you pick one yourself (spec 101).

## [1.14.2] - 2026-11-09

### Changed

- Internal: every screen and modal uses the adaptive layout container (spec 100).

## [1.14.1] - 2026-11-09

### Changed

- Internal: adaptive layout container for separate phone layouts (spec 099).

## [1.14.0] - 2026-11-09

### Added

- Transfers between accounts: a third type, "Transferência", in the new transaction modal moves money from one account to another (any currency, personal or family), with the amount received or the exchange rate, a date of entry, an optional fee and an optional series (spec 098).
- The transactions list shows the out and the in side of a transfer ("fora dos totais", the rate, "Entrada a informar"); tapping a transfer opens it to edit or delete both sides at once (spec 098).
- "Efetivar transferência" confirms a transfer from the list, asking for the amount received when it is still unknown (spec 098).
- The filters have a "Transferências" kind, and the CSV import recognizes the transfer rows and the Transfer ID column (spec 098).

## [1.13.0] - 2026-11-09

### Added

- The web app can be installed from the browser ("Add to Home Screen" on iPhone): it opens full screen with its own icon, without the browser's address bar.

## [1.12.0] - 2026-11-05

### Changed

- The check button on an unpaid transaction now opens a confirmation ("Efetivar" / "Receber") with the real value and a date (the transaction's own date, Today, Yesterday or another day) instead of paying with today's date (spec 097).

## [1.11.0] - 2026-11-05

### Added

- Card purchases can be created as projected ("Prevista"): not charged yet, one-off or as a monthly series. The invoice shows the effective amount, the projected total and a "Previstas" section (spec 096).
- Confirm ("Efetivar") a projected purchase with the real value and date; an invoice with projected purchases can't be paid until each one is confirmed, moved to the next invoice or discarded (spec 096).
- The card limit separates consumed, projected and available; Home and the invoice line say how much of an invoice is projected (spec 096).

## [1.10.1] - 2026-11-05

### Fixed

- The total line in the Finance overview "Balance over time" chart is easier to see: it now has its own color, shown in the legend, and is no longer almost transparent.

## [1.10.0] - 2026-11-05

### Added

- You can choose the invoice of a card purchase or of the first installment (the previous, the one of the date or the next), for example when the bank closed the invoice earlier than the card's closing day. Paid invoices cannot be picked (spec 095).
- Installments can be moved to another invoice from the installment sheet, for one installment or from it on (spec 095).

## [1.9.1] - 2026-11-05

### Fixed

- Opening a transaction (or any screen) after a new deploy no longer shows an error when a script file was replaced: the page reloads once on its own, and the browser always checks for the newest script files.

## [1.9.0] - 2026-11-05

### Added

- The favorite account is pinned first in the accounts list with a star and a "Favorite" tag (on the phone, "Favorite · owner"), and the month summary in Transactions becomes a table with the favorite account highlighted next to the total (spec 094.2).

## [1.8.0] - 2026-11-05

### Added

- Mark one account as your favorite in the account form. The Overview balance chart draws it as its own line over the total, the daily balance in Transactions shows its balance first (and the total when you open the day), and the Home balance card follows it, with the total of accounts still shown (spec 094).

## [1.7.7] - 2026-11-04

### Changed

- The web app loads faster: each screen and modal downloads only when opened, and the first load is about 20% smaller (spec 089).

## [1.7.6] - 2026-11-04

### Changed

- The transactions list scrolls and updates more smoothly: rows only render again when what they show changes (spec 087).
- After a short pause on a month, the previous and next month load in the background, so switching months shows their rows at once (spec 087).

## [1.7.5] - 2026-11-04

### Changed

- The transactions screen loads a month with one request (rows, card invoices, daily balances, projections and the month totals together) instead of five (spec 080).

## [1.7.4] - 2026-11-04

### Changed

- Transaction lists load smaller responses: each page lists the categories and tags once instead of repeating them in every row (spec 079).

## [1.7.3] - 2026-11-03

### Changed

- Opening a transaction from Home or an invoice reads that one transaction instead of a long period, so it opens faster (spec 077).
- Installment edit, refund and category forms stop loading the recent transactions: the first reads its row by id, the refund only the opened card's purchases, the category form only checks whether it has any (spec 077).

## [1.7.2] - 2026-11-03

### Changed

- Saving, editing or deleting a transaction updates the month in memory and refreshes only the numbers it changes, so totals settle faster and fewer requests are sent (spec 076).
- Importing a CSV refreshes the finance data only, not the whole app (spec 076).

## [1.7.1] - 2026-11-03

### Changed

- The transactions list is read page by page over a period, and a search without a period looks at the last 2 years (spec 078, needs the API 2.0.0).
- The month switcher is no longer hidden behind the last day's balance when the Transactions screen opens.
- Paying a bill refreshes the other months too, so the paid row shows in its new month at once.

## [1.7.0] - 2026-11-03

### Changed

- The transactions screen loads only the month you are looking at instead of your whole history, so it opens much faster with years of data (spec 075).
- Switching month keeps the previous rows with the loading skeleton until the new month arrives (spec 075).
- Description suggestions come from the months you have seen in the session, and "most used categories" ignores rows more than a year ahead (spec 075).

## [1.6.4] - 2026-11-03

### Changed

- Screens that filter by family or personal data open faster: the owners (you and your families) load in one request and every list on the screen starts loading at the same time instead of one after another (spec 074).

## [1.6.3] - 2026-11-03

### Changed

- Faster screens: data seen less than 30 seconds ago is reused when you return to a screen, and identical requests are sent once (spec 073).
- Errors show sooner: failed requests are retried once instead of three times, and reads time out after 10 seconds (spec 073).

## [1.6.2] - 2026-11-02

### Changed

- Internal: request budgets per screen (tests and `yarn perf`) guard against extra or duplicate API calls (spec 067). No change for users.

## [1.6.1] - 2026-11-02

### Fixed

- Privacy: a failed local cache write no longer sends any of your data to the monitoring service (spec 063).
- The app no longer goes blank while your profile refreshes in the background (spec 063).
- Performance tracing now uses the configured sample rate, and the web app loads fewer bytes (smaller bundle, compressed icon font) (spec 063).

## [1.6.0] - 2026-10-31

### Added

- The home has a Finance section: the balance expected at the end of the month (current balance plus what is left to receive and to pay), the day of lowest balance this month and next month with the balance by account, and a list of everything overdue plus the next 7 days (spec 062).
- A card invoice shows as one item in that list, with a "See transactions" button that opens the transactions of that card and month (spec 062).
- The Stock section on the home has a summary card and the list of items that need attention (spec 062).

### Changed

- "Latest transactions" and the month result card are gone from the home (spec 062).

### Fixed

- Deleting a recurring series with "All" shows the paid-occurrences warning on the first try, instead of failing first and asking only on "Try again": recurring deletes keep the form open with a "Saving" button until the server answers (spec 061).
- Creating or deleting two transactions in a row no longer drops the first one's "Saving"/"Deleting" state before the list refreshed (spec 061).

## [1.5.0] - 2026-10-31

### Added

- Creating, editing and deleting a transaction now closes the form at once; the list shows the row as "Saving" or "Deleting" while the server answers, and the totals dim with a spinner (spec 061).
- If a change fails it is undone and a toast offers "Try again", which reopens the form with what you typed (spec 061).
- Installments and recurrences keep the form open with a "Saving" button and blocked fields until the server answers (spec 061).

## [1.4.0] - 2026-10-30

### Added

- While creating a transaction, typing 2+ characters in Description suggests past transactions (one per description, the most recent); picking one fills type, owner, account or card, category and tags (spec 060).

### Fixed

- On the Transactions list, an expanded card invoice no longer stops the scroll at "Open invoice" and its buttons are clickable again; the note tooltip is drawn above the list (specs 059, 060).

## [1.3.1] - 2026-10-30

### Fixed

- The web app no longer re-reads `version.json` in a loop after opening, which made it extremely slow (spec 056).

## [1.3.0] - 2026-10-30

### Added

- Transactions, installment plans and recurring series have an optional Notes field (up to 1000 characters) in the form and in the installment sheet (spec 059).
- Lists show a small note icon on rows that have a note; on the web, hovering it shows the note in up to 2 lines (spec 059).
- The search also finds transactions by notes, category name and amount (spec 059).
- The transactions CSV import maps a Notes column, and the export has one (spec 059).

## [1.2.0] - 2026-10-30

### Added

- Editing a category with subcategories can apply its new color (in tones) and/or icon to all of them, archived included, in one save (spec 058).
- The icon picker searches a catalog of about 250 icons grouped by theme, in Portuguese and English, without accents and with typo tolerance (spec 058).

## [1.1.1] - 2026-10-30

### Fixed

- Pressing F5 (or opening a link) with a form open now keeps the screen it was opened from behind it, and closing it lands on that screen (spec 057).
- Transactions moved to `/financial/transaction`; `/financial` still redirects there (spec 057).
- The "reload" banner on the web app no longer reappears after reloading on the newest version (spec 057).

## [1.1.0] - 2026-10-30

### Added

- Settings shows the app and API versions and warns when an update is available (spec 056).
- A banner asks to reload the web app when a new version is live, and flags an outdated Android APK (spec 056).
