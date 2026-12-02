# Manual system tests and screenshots: what to do

Do these steps in order. For each test, write what actually happened in `manual-results.csv`. Use the `actual` column, and put PASS, FAIL or BLOCKED in the `status` column. Save every screenshot in the `screenshots` folder, named after the test ID (examples: `ST-009.png`, `ST-016-iphone.png`). When you finish, run:

```
cd testing-evidence
python build_report.py
```

The script rebuilds the report with your results, the new totals, the new pass rate, and your screenshots in Appendix G.

**Taking a screenshot on Windows:** press **Win + Shift + S**, select the area, then open Paint, press Ctrl+V, and save the file as PNG in `testing-evidence/screenshots`.

**Before you start:** don't show real passwords or real customer data in a screenshot. Hide them, or use test accounts.

---

## 0. Restart the backend (required)

The backend you are running now still uses the OLD code, without the fixes. Stop it (Ctrl+C, or Stop in IntelliJ) and start it again. Then start the frontend with `npm run dev` in `cooling-system/frontend`.

## 1. Evidence of the automated tests (take these screenshots first)

| File name | What to capture |
|---|---|
| `G-01-maven-tests.png` | In a terminal inside `cooling-system`, run `mvnw test`. Wait about 3 minutes, then capture the end of the output: `Tests run: 103, Failures: 2`. |
| `G-02-jacoco-unit.png` | Open `testing-evidence/run1-baseline/jacoco-unit-only/index.html` in Chrome and click the `...service` package. |
| `G-03-jacoco-all.png` | Open `testing-evidence/run2-regression/jacoco-coverage/index.html`. |
| `G-04-baseline-failures.png` | Open `testing-evidence/run1-baseline/run1.log` in VS Code, press Ctrl+F, search for `Tests run: 101`, and capture the list of failures above it. |
| `G-05-test-code.png` | Open `src/test/java/.../functional/AuthFunctionalTest.java` in VS Code and capture a few test methods. |

## 2. Web tests (Chrome, normal desktop window)

| ID | Steps | Expected | Screenshot |
|---|---|---|---|
| ST-008 | Open http://localhost:5173 and click every menu link | Each page opens; Login and Sign-up buttons are visible | `ST-008.png` (landing page) |
| ST-009 | Log in as `admin` / `admin123` | Admin dashboard opens | `ST-009.png` |
| ST-010 | Log out, then log in as `admin` with the wrong password | An error message is shown | `ST-010.png` (the error) |
| ST-011 | Sign up as a new client (example: "Test Client 1"), then log in with that account | Client dashboard opens | `ST-011-signup.png`, `ST-011-dashboard.png` |
| ST-012 | Log in as admin, create an intervention for "Test Client 1", then open Finance / Invoices | The intervention is listed; an ISSUED invoice of 0 appears for that client | `ST-012-intervention.png`, `ST-012-invoice.png` |
| ST-013 | As admin or manager, edit that invoice: amount 350000, status PAID. Log in as "Test Client 1" and open Invoices | The client sees PAID, 350000 | `ST-013.png` (client view) |
| ST-014 | On the login page, click "Forgot password" for an account whose e-mail inbox you can open. Open the e-mail, click the link, set a new password, then log in with it | The e-mail arrives, the reset works, and login works | `ST-014-email.png`, `ST-014-reset.png` |
| ST-015 | Open the reset link again (or request a new one) and type a 5-character password | The form refuses it (6-character minimum) | `ST-015.png` |
| ST-021 | Log out, then type http://localhost:5173/admin in the address bar | The login page appears; no admin data is shown | `ST-021.png` |

## 3. Responsive layout and second browser

| ID | Steps | Expected | Screenshot |
|---|---|---|---|
| ST-016 | In Chrome press F12, then Ctrl+Shift+M. Choose **iPhone SE**, then **iPad**. Check the landing page, the login page, the admin pages (open the ☰ menu) and the client pages | The menu opens and closes; nothing is cut off; tables scroll sideways | `ST-016-iphone-menu.png`, `ST-016-iphone-table.png`, `ST-016-ipad.png` |
| ST-017 | Open http://localhost:5173 in **Microsoft Edge** and repeat ST-009, then open 2 more pages | Same as in Chrome | `ST-017-edge.png` |

## 4. Android emulator

In `cooling-system/frontend`, run:

```
npm run build
npx cap sync android
npx cap open android
```

In Android Studio, choose an emulator (for example Pixel 6 with API 34) and press Run ▶. Write the emulator name and API level in the report, in section 2.3 (it is highlighted yellow there).

| ID | Steps | Expected | Screenshot |
|---|---|---|---|
| ST-018 | Launch the app | The landing/login screen appears (not a white screen) | `ST-018.png` |
| ST-019 | Log in as admin, open the ☰ menu, then open Clients | The menu works and clients are listed | `ST-019-menu.png`, `ST-019-clients.png` |
| ST-020 | Rotate the emulator (the rotate button on its side toolbar), then press Back | The layout adapts; Back returns to the previous screen | `ST-020.png` |

If ST-018 or ST-019 shows a network error, the backend is probably not running, or the emulator cannot reach it. Write that in `actual`, set the status to FAIL or BLOCKED, and tell me. A failed test, reported honestly, is valid in this report.

## 5. If a manual test fails

Write exactly what happened in `actual` and set the status to `FAIL`. Then tell me, and I'll add the new defect (D-12, ...) to Chapter 8.

## 6. Finally, edit the report in Word

Open `Software_Testing_Report_Gali_Abdias_Ndaga_25972.docx`. Fill in every **yellow highlighted** `[TO COMPLETE]` item (faculty, programme, lecturer, date, emulator, references) and remove the yellow highlighting. Then right-click the table of contents and choose **Update Field → Update entire table**. Save as PDF with the name `_25972.pdf`, as the guide requires.
