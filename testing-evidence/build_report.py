"""
Builds the Software Testing Report from the course template.

Inputs (all in this folder):
  results.json         automated results parsed from the Surefire XML reports (run 1 + run 2)
  manual-results.csv   manual system tests: fill in 'actual' and 'status' (PASS / FAIL / BLOCKED / NOT RUN)
  screenshots/         optional PNG/JPG files named by test ID, e.g. ST-009.png, ST-016-iphone.png, G-01-maven.png
Output:
  Software_Testing_Report_Gali_Abdias_Ndaga_25972.docx

Run:  python build_report.py
"""
import copy, csv, json, os, re, glob
from docx import Document
from docx.enum.text import WD_COLOR_INDEX
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Pt, Cm
from docx.enum.text import WD_ALIGN_PARAGRAPH

HERE = os.path.dirname(os.path.abspath(__file__))
TEMPLATE = os.path.join(HERE, "..", "..", "Software Testing Report Template.docx")
OUT = os.path.join(HERE, "Software_Testing_Report_Gali_Abdias_Ndaga_25972.docx")

R = json.load(open(os.path.join(HERE, "results.json"), encoding="utf8"))
RUN1, RUN2 = R["run1"], R["run2"]
MANUAL = list(csv.DictReader(open(os.path.join(HERE, "manual-results.csv"), encoding="utf8")))
ANDROID_RETEST_OK = next(m for m in MANUAL if m["id"] == "ST-019").get("retest") == "PASS"
for m in MANUAL:
    m["status"] = (m["status"] or "NOT RUN").strip().upper()
    m["actual"] = (m["actual"] or "").strip()

# --------------------------------------------------------------------------------------
# helpers
# --------------------------------------------------------------------------------------
doc = Document(TEMPLATE)
TODO = "[TO COMPLETE]"


def _clear(p):
    for r in list(p.runs):
        r._element.getparent().remove(r._element)
    for h in p._element.findall(qn("w:hyperlink")):
        p._element.remove(h)


def add_text(p, text, bold=False, size=None):
    """Adds text; anything inside [TO COMPLETE...] is highlighted yellow for the student."""
    for part in re.split(r"(\[TO COMPLETE[^\]]*\])", text):
        if not part:
            continue
        r = p.add_run(part)
        r.bold = bold or None
        if size:
            r.font.size = Pt(size)
        if part.startswith("[TO COMPLETE"):
            r.font.highlight_color = WD_COLOR_INDEX.YELLOW
    return p


def set_para(p, text, bold=False):
    _clear(p)
    return add_text(p, text, bold)


def insert_after(p, text="", style=None, bold=False):
    new = OxmlElement("w:p")
    p._element.addnext(new)
    from docx.text.paragraph import Paragraph
    np_ = Paragraph(new, p._parent)
    if style:
        np_.style = doc.styles[style]
    if text:
        add_text(np_, text, bold)
    return np_


def remove(p):
    p._element.getparent().remove(p._element)


def find(prefix):
    for p in doc.paragraphs:
        if p.text.strip().startswith(prefix):
            return p
    raise KeyError(prefix)


def replace_block(prefix, items):
    """Replace the guidance paragraph starting with `prefix` by a list of paragraphs.
    items: str -> Normal paragraph, ("b", str) -> bullet, ("h", str) -> bold lead-in paragraph."""
    anchor = find(prefix)
    first = True
    last = anchor
    for it in items:
        kind, txt = ("p", it) if isinstance(it, str) else it
        style = "List Bullet" if kind == "b" else None
        if first:
            set_para(anchor, txt, bold=(kind == "h"))
            if style:
                anchor.style = doc.styles[style]
            first = False
            last = anchor
        else:
            last = insert_after(last, txt, style, bold=(kind == "h"))
    return last


def cell_set(cell, text, bold=False, size=8):
    p = cell.paragraphs[0]
    _clear(p)
    for extra in cell.paragraphs[1:]:
        remove(extra)
    add_text(p, str(text), bold, size)


def fill_table(t, rows, size=8, header_rows=1):
    """Fills a template table, cloning its last row as needed."""
    template_tr = copy.deepcopy(t.rows[-1]._tr)
    while len(t.rows) > header_rows:
        t._tbl.remove(t.rows[-1]._tr)
    for row in rows:
        tr = copy.deepcopy(template_tr)
        t._tbl.append(tr)
        cells = t.rows[-1].cells
        for i, val in enumerate(row):
            if i < len(cells):
                cell_set(cells[i], val, size=size)


def set_widths(t, cms):
    tbl = t._tbl
    tblPr = tbl.tblPr
    lay = tblPr.find(qn("w:tblLayout"))
    if lay is None:
        lay = OxmlElement("w:tblLayout"); tblPr.append(lay)
    lay.set(qn("w:type"), "fixed")
    tw = tblPr.find(qn("w:tblW"))
    if tw is None:
        tw = OxmlElement("w:tblW"); tblPr.append(tw)
    tw.set(qn("w:w"), str(int(sum(cms) * 567))); tw.set(qn("w:type"), "dxa")
    grid = tbl.tblGrid
    for i, gc in enumerate(grid.findall(qn("w:gridCol"))):
        if i < len(cms):
            gc.set(qn("w:w"), str(int(cms[i] * 567)))
    for row in t.rows:
        for i, c in enumerate(row.cells):
            if i < len(cms):
                c.width = Cm(cms[i])


def new_table_after(p, header, rows, widths_cm=None, size=8):
    t = doc.add_table(rows=1, cols=len(header))
    t.style = doc.tables[1].style  # reuse the template's table style
    for i, h in enumerate(header):
        cell_set(t.rows[0].cells[i], h, bold=True, size=size)
    for row in rows:
        cells = t.add_row().cells
        for i, v in enumerate(row):
            cell_set(cells[i], v, size=size)
    if widths_cm:
        for row in t.rows:
            for i, w in enumerate(widths_cm):
                row.cells[i].width = Cm(w)
    p._element.addnext(t._tbl)
    return t


def para_after_table(t):
    from docx.text.paragraph import Paragraph
    new = OxmlElement("w:p")
    t._tbl.addnext(new)
    return Paragraph(new, t._parent)


def actual(res):
    if res["status"] == "PASS":
        return "As expected (assertion passed)"
    msg = re.sub(r'\$2a\$10\$[^"\s,]+', '$2a$10$… (hash masked)', res["msg"]).split(" ==> ")
    return msg[0] + (" — " + msg[1] if len(msg) > 1 else "")


def ev(tid, res=None):
    cls = (res or RUN1[tid])["name"]
    return "Surefire report, run 1"


# --------------------------------------------------------------------------------------
# test catalogue (descriptions written before execution; results come from results.json)
# --------------------------------------------------------------------------------------
UT = {
 "UT-001": ("UserService.createUser", "Password hashing before save", "Stored password equals encoder output, raw password never saved"),
 "UT-002": ("UserService.createUser", "Branch role = CLIENT: client profile created from full name", "Client profile created with name, e-mail, phone, RESIDENTIAL; no welcome e-mail"),
 "UT-003": ("UserService.createUser", "Branch role = CLIENT and empty full name", "Client name falls back to username"),
 "UT-004": ("UserService.createUser", "Branch staff role with e-mail", "Welcome e-mail sent with username, raw password and role"),
 "UT-005": ("UserService.createUser", "Branch staff role without e-mail", "No e-mail sent"),
 "UT-006": ("UserService.createUser", "Exception path: e-mail service throws", "Exception caught; user still created"),
 "UT-007": ("UserService.login", "User found and password matches", "Optional contains the user"),
 "UT-008": ("UserService.login", "User found, password mismatch", "Empty result"),
 "UT-009": ("UserService.login", "User not found", "Empty result; password check never called"),
 "UT-010": ("UserService.updateUser", "Exception path: unknown id", "RuntimeException 'User not found'"),
 "UT-011": ("UserService.updateUser", "Branch blank password", "Existing hash kept; encoder not called"),
 "UT-012": ("UserService.updateUser", "Branch new password", "New password hashed and stored"),
 "UT-013": ("UserService.updateUser", "Branch user has client profile", "Phone and address copied to client profile"),
 "UT-014": ("PasswordResetService.processForgotPassword", "Exception path: e-mail not registered", "RuntimeException 'not registered'; no e-mail"),
 "UT-015": ("PasswordResetService.processForgotPassword", "Registered e-mail, no previous token", "New token saved, expiry = now + 24 h, e-mail contains reset link"),
 "UT-016": ("PasswordResetService.processForgotPassword", "Branch existing token", "Same row reused, new token value and renewed expiry"),
 "UT-017": ("PasswordResetService.processForgotPassword", "Exception path: e-mail not sent", "RuntimeException 'unable to send'"),
 "UT-018": ("PasswordResetService.updatePassword", "Unknown token", "Returns false; no save"),
 "UT-019": ("PasswordResetService.updatePassword", "Expired token", "Returns false; password unchanged"),
 "UT-020": ("PasswordResetService.updatePassword", "Valid token", "Password hashed and saved; token deleted"),
 "UT-021": ("PasswordResetService.validatePasswordResetToken", "Valid / expired / unknown token", "true / false / false"),
 "UT-022": ("PasswordResetToken.isExpired", "Boundary: expiry 1 s before and 1 s after now", "true / false"),
 "UT-023": ("InterventionService.createIntervention", "Invoice auto-generation", "Invoice ISSUED, amount 0, due in 30 days, linked to intervention and client"),
 "UT-024": ("InterventionService.createIntervention", "Exception path: invoice save fails", "Intervention still returned"),
 "UT-025": ("InterventionService.updateIntervention", "Branch status CANCELLED with invoice", "Invoice set to CANCELLED and saved"),
 "UT-026": ("InterventionService.updateIntervention", "Branch CANCELLED, no invoice", "No invoice save"),
 "UT-027": ("InterventionService.updateIntervention", "Branch status COMPLETED", "Fields updated; invoice repository not used"),
 "UT-028": ("InterventionService.updateIntervention", "Exception path: unknown id", "RuntimeException"),
 "UT-029": ("BillingService.generateMissingInvoices", "Loop: 3 interventions, 1 already invoiced", "Returns 2; 2 invoices saved"),
 "UT-030": ("BillingService.generateMissingInvoices", "Loop executed zero times", "Returns 0; nothing saved"),
 "UT-031": ("BillingService.updateInvoice", "Invoice found", "Status, amount and notes copied"),
 "UT-032": ("BillingService.updateInvoice", "Exception path: unknown id", "RuntimeException"),
 "UT-033": ("ClientService.updateClient", "Exception path: unknown id", "RuntimeException 'Client not found'"),
 "UT-034": ("ClientService.updateClient", "Client found", "Name, type and e-mail copied"),
 "UT-035": ("EmailService.sendHtmlEmail", "Branch: no mail sender configured", "Returns false"),
 "UT-036": ("EmailService.sendHtmlEmail", "Exception path: SMTP failure", "Returns false (no exception)"),
 "UT-037": ("EmailService.sendWelcomeEmail", "Normal path", "Returns true; message sent to recipient"),
}

FT = {
 "FT-001": ("REQ-01", "Login with valid username and password (EP valid)", "HTTP 200, user ADMIN returned"),
 "FT-002": ("REQ-01", "Login with e-mail instead of username (EP valid)", "HTTP 200"),
 "FT-003": ("REQ-01", "Wrong password (EP invalid)", "HTTP 401"),
 "FT-004": ("REQ-01", "Unknown username (EP invalid)", "HTTP 401"),
 "FT-005": ("REQ-01", "Empty username and password (BVA: length 0)", "HTTP 401"),
 "FT-006": ("REQ-01", "Password field missing (error guessing)", "HTTP 401, not a server error"),
 "FT-007": ("REQ-09", "Login response content", "No 'password' field in the JSON response"),
 "FT-008": ("REQ-02", "Valid client sign-up", "HTTP 201; client profile created; new user can log in"),
 "FT-009": ("REQ-02", "Sign-up with duplicate username", "HTTP 400"),
 "FT-010": ("REQ-02", "Sign-up without password", "HTTP 400"),
 "FT-011": ("REQ-09", "Anonymous sign-up with role ADMIN (error guessing)", "HTTP 400 or 403, account not created"),
 "FT-012": ("REQ-03", "Forgot password with empty e-mail", "HTTP 400"),
 "FT-013": ("REQ-03", "Forgot password with unregistered e-mail", "HTTP 404"),
 "FT-014": ("REQ-03", "Forgot password with registered e-mail", "HTTP 200; reset e-mail sent to that address"),
 "FT-015": ("REQ-03", "Reset with invalid token", "HTTP 400"),
 "FT-016": ("REQ-03", "Reset with valid token, 6-character password (BVA: minimum)", "HTTP 200; new password works; old password refused"),
 "FT-017": ("REQ-03", "Reset with 5-character password (BVA: minimum - 1)", "HTTP 400"),
 "FT-018": ("REQ-03", "Reset with empty password (BVA: length 0)", "HTTP 400"),
 "FT-019": ("REQ-03", "Same token used twice (state transition: used token)", "1st HTTP 200, 2nd HTTP 400"),
 "FT-020": ("REQ-04", "Create client with valid data", "HTTP 200 with generated id"),
 "FT-021": ("REQ-04", "Create client without mandatory name", "HTTP 400 validation error"),
 "FT-022": ("REQ-04", "Get client with non-existent id", "HTTP 404"),
 "FT-023": ("REQ-04", "Update client with non-existent id", "HTTP 404"),
 "FT-024": ("REQ-04", "Search with partial name in different case", "Exactly one match"),
 "FT-025": ("REQ-04", "Search with no match", "Empty list"),
 "FT-026": ("REQ-05", "Create intervention", "Invoice ISSUED, amount 0 created for the client"),
 "FT-027": ("REQ-05", "Intervention whose end is before its start", "HTTP 400"),
 "FT-028": ("REQ-05", "Change status to CANCELLED (state transition)", "HTTP 200; invoice becomes CANCELLED"),
 "FT-029": ("REQ-05", "Update non-existent intervention", "HTTP 404"),
 "FT-030": ("REQ-05", "Batch delete two interventions", "HTTP 200; both return 404 afterwards"),
 "FT-031": ("REQ-06", "Set invoice to PAID, amount 150000", "HTTP 200 with new status and amount"),
 "FT-032": ("REQ-06", "Invoice amount -1 (BVA: below 0)", "HTTP 400"),
 "FT-033": ("REQ-06", "Invoice amount 0 (BVA: lower limit)", "HTTP 200"),
 "FT-034": ("REQ-06", "Get non-existent invoice", "HTTP 404"),
 "FT-035": ("REQ-06", "Generate missing invoices when none missing", "'Generated 0 invoice(s)…'"),
 "FT-036": ("REQ-06", "Record a FUEL expense", "HTTP 200 with category FUEL"),
 "FT-037": ("REQ-07", "Low-stock report, threshold 5, quantities 4/5/6 (BVA)", "Only quantity 4 listed"),
 "FT-038": ("REQ-07", "Create spare part with duplicate SKU", "HTTP 409 or 400"),
 "FT-039": ("REQ-08/09", "List all users", "No password hashes in the response"),
 "FT-040": ("REQ-08", "Update non-existent user", "HTTP 404"),
 "FT-041": ("REQ-09", "Server log during login (error guessing)", "Submitted password never written to the log"),
}

IT = {
 "IT-001": ("UserRepository ↔ DB", "findByUsernameOrEmail with e-mail", "User found"),
 "IT-002": ("ClientRepository ↔ DB", "Case-insensitive name search (derived query)", "One match"),
 "IT-003": ("InvoiceRepository ↔ DB", "findByInterventionId after save", "Saved invoice returned"),
 "IT-004": ("SparePartRepository ↔ DB", "findByQuantityInStockLessThan(3), quantities 2 and 3", "Only quantity 2 (strict <)"),
 "IT-005": ("UserService ↔ User/Client repositories", "Create CLIENT user (cascade)", "Client row persisted and linked to user row"),
 "IT-006": ("InterventionService ↔ Intervention/Invoice repositories", "Create intervention", "Invoice row linked to intervention and client"),
 "IT-007": ("InterventionService ↔ repositories (no web request)", "Cancel intervention", "Invoice row status CANCELLED in DB"),
 "IT-008": ("PasswordResetService ↔ Token repository", "Two reset requests", "One token row per user, value regenerated"),
 "IT-009": ("PasswordResetService ↔ User/Token repositories", "Reset password", "BCrypt hash stored; token row deleted"),
 "IT-010": ("DataSeeder ↔ UserRepository ↔ PasswordEncoder", "Application start-up", "admin account exists with BCrypt password"),
 "IT-011": ("UserService ↔ EmailService (stub)", "Create TECHNICIAN user", "sendWelcomeEmail called with correct arguments"),
 "IT-012": ("ClientController ↔ Service ↔ DB (HTTP/JSON)", "POST then GET client", "All fields identical after round trip"),
 "IT-013": ("UserController ↔ JSON (User ↔ Client link)", "GET client user", "HTTP 200, no infinite recursion"),
 "IT-014": ("InterventionController ↔ JSON", "GET intervention", "Client id and ISO-8601 date returned"),
 "IT-015": ("ClientController ↔ JPA cascade", "Delete client that has intervention + invoice", "HTTP 200; children removed"),
 "IT-016": ("InterventionController ↔ JPA cascade", "Delete intervention with invoice", "HTTP 200; invoice removed"),
 "IT-017": ("Frontend origin ↔ Security/CORS", "Pre-flight OPTIONS from http://localhost:5173", "HTTP 200 with Access-Control-Allow-Origin"),
 "IT-018": ("Whole Spring context", "Application context loads with all beans (smoke)", "Context starts without error"),
}

ST_AUTO = {
 "ST-001": ("E2E: client signs up → staff schedules intervention → technician completes → manager prices and marks invoice PAID → client sees invoice",
            "Every step succeeds; client sees PAID invoice of 350000 and COMPLETED intervention"),
 "ST-002": ("E2E: forgot password → link from e-mail → reset → login", "Login with the new password succeeds"),
 "ST-003": ("E2E: create → rename → delete client", "Rename visible; deleted client returns 404"),
 "ST-004": ("Performance: 100 sequential logins", "95th percentile < 1000 ms"),
 "ST-005": ("Performance: 100 × GET /api/clients with ≥ 200 clients", "95th percentile < 500 ms"),
 "ST-006": ("Reliability: malformed JSON body", "HTTP 4xx, not 5xx"),
 "ST-007": ("Security: anonymous GET /api/users", "HTTP 401 or 403"),
}

DEFECTS = [
 ("D-01", "Plain-text password written to the server log on every login (AuthController)", "High", "P1", "Closed after successful retest", "FT-041"),
 ("D-02", "Password hash returned in JSON by /api/auth/login and /api/users", "High", "P1", "Closed after successful retest", "FT-007, FT-039"),
 ("D-03", "Public sign-up endpoint accepts any role, including ADMIN", "Critical", "P1", "Deferred / accepted risk", "FT-011"),
 ("D-04", "Server accepts an empty or < 6-character new password on reset", "Medium", "P2", "Closed after successful retest", "FT-017, FT-018"),
 ("D-05", "Creating a client without a name returns HTTP 500", "Low", "P3", "Closed after successful retest", "FT-021"),
 ("D-06", "Intervention with end before start is accepted", "Medium", "P2", "Closed after successful retest", "FT-027"),
 ("D-07", "Updating an unknown intervention returns 400 instead of 404", "Low", "P3", "Closed after successful retest", "FT-029"),
 ("D-08", "Negative invoice amount is accepted", "High", "P1", "Closed after successful retest", "FT-032"),
 ("D-09", "Duplicate spare-part SKU returns HTTP 500", "Low", "P3", "Closed after successful retest", "FT-038"),
 ("D-10", "Cancelling an intervention outside a web request leaves its invoice ISSUED", "Medium", "P2", "Closed after successful retest", "IT-007"),
 ("D-11", "REST API has no authentication: anonymous callers can read and change all data", "Critical", "P1", "Deferred / accepted risk", "ST-007"),
 ("D-12", "Android app cannot reach the backend: plain-HTTP API calls are blocked, so every login fails", "High", "P1", "Closed after successful retest" if ANDROID_RETEST_OK else "Fixed – awaiting verification", "ST-019"),
 ("D-13", "Login page shows 'Invalid username or password' for every error, including 'server unreachable'", "Low", "P3", "Open / New", "ST-019"),
 ("D-14", "Android: page header drawn under the status bar, so the menu button cannot be tapped", "Medium", "P2", "Closed after successful retest" if ANDROID_RETEST_OK else "Fixed – awaiting verification", "ST-019"),
]
MANUAL_DEFECTS = ("D-12", "D-13", "D-14")
DEFECT_OF = {"FT-041": "D-01", "FT-007": "D-02", "FT-039": "D-02", "FT-011": "D-03", "FT-017": "D-04", "FT-018": "D-04",
             "FT-021": "D-05", "FT-027": "D-06", "FT-029": "D-07", "FT-032": "D-08", "FT-038": "D-09", "IT-007": "D-10",
             "ST-007": "D-11"}

PERF1 = open(os.path.join(HERE, "run1-baseline", "perf-results.txt"), encoding="utf8").read().strip().splitlines()
PERF2 = open(os.path.join(HERE, "run2-regression", "perf-results.txt"), encoding="utf8").read().strip().splitlines()


def perf(lines, tid):
    for l in lines:
        if l.startswith(tid):
            return l.split(": ", 1)[1]
    return "n/a"


def evid(tid, run="run 1"):
    d = DEFECT_OF.get(tid)
    base = f"Surefire XML ({run})"
    return f"{base}; {d}" if d and RUN1.get(tid, {}).get("status") == "FAIL" else base


# counts
def counts(prefix, run):
    ids = [k for k in run if k.startswith(prefix)]
    return len(ids), sum(run[k]["status"] == "PASS" for k in ids), sum(run[k]["status"] == "FAIL" for k in ids)


ut_n, ut_p, ut_f = counts("UT", RUN1)
ft_n, ft_p, ft_f = counts("FT", RUN1)
it_n, it_p, it_f = counts("IT", RUN1)
sa_n, sa_p, sa_f = counts("ST", RUN1)
man = {s: sum(m["status"] == s for m in MANUAL) for s in ("PASS", "FAIL", "BLOCKED", "NOT RUN")}
st_n = sa_n + len(MANUAL)
st_p, st_f = sa_p + man["PASS"], sa_f + man["FAIL"]
rg_n = len(RUN2)
rg_p = sum(v["status"] == "PASS" for v in RUN2.values())
rg_f = rg_n - rg_p
TOT_N = ut_n + ft_n + it_n + st_n + rg_n
TOT_P = ut_p + ft_p + it_p + st_p + rg_p
TOT_F = ut_f + ft_f + it_f + st_f + rg_f
PASS_RATE = 100.0 * TOT_P / (TOT_P + TOT_F)
MANUAL_DONE = man["NOT RUN"] == 0

# --------------------------------------------------------------------------------------
# cover page and front matter
# --------------------------------------------------------------------------------------
set_para(doc.paragraphs[0], "SOFTWARE TESTING REPORT", bold=True)
set_para(doc.paragraphs[1], "Software Testing Techniques")
set_para(doc.paragraphs[2], "Cooling System Management Platform for New Green Energy Chad — "
                            "unit, functional, integration, system and regression testing")

fill_table(doc.tables[0], [
    ("Institution", "Adventist University of Central Africa (AUCA)"),
    ("Faculty / Department", "[TO COMPLETE: faculty / department]"),
    ("Programme", "[TO COMPLETE: programme]"),
    ("Course", "Software Testing Techniques"),
    ("Project title", "Cooling System Management Platform — New Green Energy Chad"),
    ("Student name and ID", "Gali Abdias Ndaga — 25972"),
    ("Lecturer", "[TO COMPLETE: lecturer name]"),
    ("Submission date", "[TO COMPLETE: date]"),
    ("Software name", "Cooling System v0.0.1-SNAPSHOT (Spring Boot backend + React web/Android frontend); "
                      "baseline build = Git commit 6c9709c, regression build = 6c9709c + defect fixes D-01, D-02, D-04 to D-10"),
], size=10)

# remove the 'Instructions for students' block
start = find("Instructions for students")
for p in list(doc.paragraphs):
    pass
cur = start._element
while cur is not None:
    nxt = cur.getnext()
    txt = "".join(t.text or "" for t in cur.iter(qn("w:t")))
    cur.getparent().remove(cur)
    if txt.startswith("Protect confidential"):
        break
    cur = nxt

set_para(find("Student name and ID:"),
         "Student name and ID: Gali Abdias Ndaga — 25972   Signature: ______________________   Date: [TO COMPLETE]")
insert_after(find("Student name and ID:"),
             "Acknowledgement of assistance: the automated test code (JUnit/Mockito) and a first draft of this report were "
             "prepared with the help of the AI assistant Claude (Anthropic). All tests were executed on the stated build; every "
             "result, coverage figure and defect in this report is taken from the generated test reports listed in the appendices. "
             "Manual system tests were executed by the student.")

replace_block("[Write approximately", [
    "This report documents the testing of the Cooling System, a web and Android application developed for New Green Energy "
    "Chad to manage customers, air-conditioning maintenance interventions, technicians, spare parts and billing. The objectives "
    "were to verify nine functional requirements, measure white-box coverage of the business logic, verify the interfaces "
    "between the system's layers, evaluate end-to-end workflows and selected quality characteristics, and confirm defect "
    f"corrections by regression testing. A bottom-up strategy was followed: {ut_n} unit tests (white-box, Mockito), "
    f"{ft_n} functional tests (black-box: equivalence partitioning, boundary values, state transitions, error guessing), "
    f"{it_n} integration tests in four layers, and {st_n} system tests ({sa_n} automated, {len(MANUAL)} manual on web and "
    f"Android). Unit tests reached 86.9 % line and 90.0 % branch coverage of the six core services. The first execution "
    f"revealed 11 defects, including two critical security weaknesses (no API authentication; public creation of "
    f"administrator accounts), exposure and logging of passwords, and missing server-side validation of invoice amounts, "
    f"schedules and new passwords. Nine defects were corrected; a full regression run of {rg_n} automated tests then passed "
    f"{rg_p} tests, and the only failures were the two deferred critical defects. No regression was introduced. "
    + ("The manual Android tests found 3 more defects (D-12 to D-14): two were corrected and closed after a successful retest, one (Low) is open. "
     if ANDROID_RETEST_OK else
     "The manual Android tests found 3 more defects (D-12 to D-14): two were corrected and await retest, one is open. ")
    + f"Overall, {TOT_P} of {TOT_P + TOT_F} executed tests passed ({PASS_RATE:.1f} %). The software is recommended to "
    "proceed conditionally: the core business functions are reliable, but authentication of the REST API must be "
    "implemented before real customer and financial data are entered."
    + f" Of the {len(MANUAL)} manual system tests, {man['PASS']} passed, {man['FAIL']} failed and {man['NOT RUN']} were not run in the testing period.",
])

toc_p = find("[Generate an automatic table")
_clear(toc_p)
fld = OxmlElement("w:fldSimple")
fld.set(qn("w:instr"), 'TOC \\o "1-2" \\h \\z \\u')
r = OxmlElement("w:r"); t = OxmlElement("w:t")
t.text = "Right-click here and choose 'Update Field' to build the table of contents."
r.append(t); fld.append(r); toc_p._element.append(fld)
settings = doc.settings.element
uf = OxmlElement("w:updateFields"); uf.set(qn("w:val"), "true"); settings.append(uf)

# --------------------------------------------------------------------------------------
# Chapter 1
# --------------------------------------------------------------------------------------
replace_block("[Describe the software", [
    "The Cooling System is a management platform built for New Green Energy Chad, a company that installs and maintains "
    "air-conditioning and refrigeration equipment in N'Djamena. It replaces paper and spreadsheet records for customer "
    "accounts, maintenance interventions, technicians, maintenance contracts, spare-parts stock, invoices and expenses.",
    "Intended users are administrators and managers (company staff who plan work and handle billing), technicians, and "
    "clients (customers who register online to follow their interventions and invoices). The system is used from a web "
    "browser and, since the latest build, as an Android application packaged with Capacitor.",
])
replace_block("[Explain why the software", [
    "The system will hold customer personal data, user credentials and financial records, and it automatically generates "
    "invoices from interventions. Testing was performed to obtain evidence that these functions work as intended before "
    "the system is used in production. The main quality concerns were: correctness of authentication and password recovery; "
    "integrity of billing data; protection of passwords and accounts; robustness against invalid input; acceptable response "
    "time; and a usable layout on phones, which motivated the recent responsive and Android work.",
])
replace_block("[List measurable objectives", [
    ("b", "O1 — Unit-test the six core service classes and reach at least 80 % line coverage and 80 % branch coverage of them."),
    ("b", "O2 — Verify each functional requirement REQ-01 to REQ-09 (section 4.1) with at least one positive and one negative test."),
    ("b", "O3 — Verify the interactions between database, repository, service, e-mail and REST layers with bottom-up integration tests."),
    ("b", "O4 — Execute end-to-end workflows on the API, the web UI and the Android app, and measure performance "
          "(95th-percentile response time: login < 1 s; client list < 0.5 s)."),
    ("b", "O5 — Record every defect, correct those that can be corrected within the project, and confirm the corrections by "
          "regression testing with no new failures."),
])
fill_table(doc.tables[1], [(
    "Backend REST API: authentication, sign-up and password recovery; users; clients; interventions; invoices, invoice "
    "generation and expenses; spare parts. Business logic of the service layer. Persistence (JPA/Hibernate repositories, "
    "cascades, transactions). E-mail interface (stubbed). End-to-end workflows. Performance, security and robustness of the "
    "API. Web UI and Android app through manual system tests, including the responsive layout.",
    "Contracts, technicians and time-sheet modules: simple create/read/update/delete code with low business risk; only "
    "indirectly covered (time constraint). Load testing with many concurrent users (no load-testing tool or dedicated "
    "server). Real SMTP delivery in automated tests (external service; checked once manually in ST-014). PostgreSQL-specific "
    "behaviour (automated tests use H2). iOS. Automated browser UI tests (no browser-automation tool available).",
)], size=9)
replace_block("[Summarize main capabilities", [
    "The system has three tiers:",
    ("b", "Presentation tier — React 19 single-page application built with Vite 7, with separate layouts for administrators, "
          "managers and clients, responsive for phones; packaged for Android with Capacitor 8. It calls the backend with axios over HTTP/JSON."),
    ("b", "Application tier — Spring Boot 4.0.1 on Java 17: 8 REST controllers, 9 services, Spring Security (BCrypt password "
          "hashing, CORS) and an e-mail service (Gmail SMTP) for welcome and password-reset messages."),
    ("b", "Data tier — PostgreSQL 18 accessed through 10 Spring Data JPA repositories (users, clients, interventions, invoices, "
          "expenses, spare parts, technicians, contracts, time sheets, password-reset tokens)."),
    "Request flow: Browser or Android app → REST controller → service → repository → PostgreSQL; services → EmailService → SMTP.",
    "Important business rules: a client sign-up automatically creates a client profile; creating an intervention automatically "
    "creates an ISSUED invoice of amount 0, due in 30 days; cancelling an intervention cancels its invoice; a password-reset "
    "link is valid for 24 hours and can be used once.",
])
replace_block("[State constraints", [
    ("b", "One tester and one laptop; limited time before submission."),
    ("b", "No formal SRS existed. Requirements REQ-01 to REQ-09 were derived from the implemented features, the frontend "
          "validation rules (e.g. the 6-character password minimum in the reset form) and the business rules in the code."),
    ("b", "Automated tests run against an H2 in-memory database in PostgreSQL mode, not against PostgreSQL 18; the real "
          "database was used only in manual tests."),
    ("b", "The e-mail service was replaced by a stub in automated tests so that no real e-mails are sent."),
    ("b", "The Android app was tested only on the Android Studio emulator, not on a physical phone."),
    ("b", "Assumption: the seeded administrator account (admin / admin123) exists in every environment."),
])

# --------------------------------------------------------------------------------------
# Chapter 2
# --------------------------------------------------------------------------------------
replace_block("[Explain the selected strategy", [
    "A risk-based, bottom-up strategy was used. Each level was started only after the level below had been executed, so that "
    "a failure could be located in the smallest possible part of the system:",
    ("b", "Unit testing of each service class in isolation (dependencies replaced by Mockito mocks)."),
    ("b", "Functional (black-box) testing of every requirement through the public REST API, which is the contract used by both the web and Android clients."),
    ("b", "Integration testing in four steps: repository ↔ database, service ↔ repository, service ↔ e-mail interface, controller ↔ service over HTTP/JSON."),
    ("b", "System testing: automated end-to-end API workflows and measured non-functional checks, then manual end-to-end tests of the web UI and Android app."),
    ("b", "Regression testing: after the defects were corrected, the complete automated suite was executed again on the corrected build."),
    "All automated tests are JUnit 5 tests executed by Maven, so every run is repeatable and produces XML reports. "
    "The first complete run (run 1, 1 December 2026) was made on the unmodified baseline build; run 2 was made after the corrections.",
])
fill_table(doc.tables[2], [
    ("Unit testing", "Verify the logic of each service method in isolation",
     "White-box: statement, branch/decision and exception-path testing; Mockito mocks; JaCoCo coverage",
     "Services hold the business rules; isolation locates defects precisely and coverage shows untested branches"),
    ("Functional testing", "Verify requirements REQ-01 to REQ-09 from observable behaviour",
     "Black-box: equivalence partitioning, boundary value analysis, state transition, error guessing",
     "Tests derived from requirements, independent of the code; the API serves both web and Android clients"),
    ("Integration testing", "Verify the interfaces between layers",
     "Interface/interaction checks, bottom-up, with test drivers and an e-mail stub",
     "Mapping, cascade, transaction and JSON defects only appear when layers are combined"),
    ("Overall system testing", "Verify complete workflows and quality characteristics",
     "End-to-end API and UI workflows; performance timing; security and robustness checks; manual web/Android tests",
     "Evaluates the system as users experience it"),
    ("Regression testing", "Confirm corrections and detect side effects",
     "Re-execution of the complete automated suite (white-box and black-box tests)",
     "The suite is automated and takes about 3 minutes, so a full re-run gives maximum side-effect detection at low cost"),
], size=8)
set_para(find("Clarify that white-box"),
         "Note: white-box and black-box are test design approaches (how test cases are derived), whereas unit, integration "
         "and system testing are testing levels (what scope is tested). Both approaches were used at several levels.")
fill_table(doc.tables[3], [
    ("Hardware / device", "Dell Latitude 3420 laptop, Intel Core i5-1145G7 @ 2.60 GHz, 15.7 GB RAM; Android Studio emulator "
                          "(Pixel 9 Pro, Android API 37.0)"),
    ("Operating system / platform", "Windows 11 Pro (build 10.0.26200); Android (emulator)"),
    ("Runtime / browser / framework, if applicable", "JDK 17, Spring Boot 4.0.1, Hibernate ORM 7.2; Node.js 22.19.0, React 19, "
     "Vite 7, Capacitor 8.6.2; Google Chrome 158.0.8127.37; Microsoft Edge 158.0.4370.33"),
    ("Database / storage, if applicable", "Automated tests: H2 2.4.240 in-memory database, PostgreSQL mode, schema created per run. "
                                          "Manual tests: PostgreSQL 18 (local)"),
    ("Network / connectivity", "Local machine only. Backend on a random port (automated) or 8080 (manual); frontend on 5173; "
                               "the emulator reaches the host through 10.0.2.2"),
    ("Application build / version", "Backend 0.0.1-SNAPSHOT. Baseline: Git commit 6c9709c (branch main). "
                                    "Regression build: baseline + corrections in 7 source files"),
    ("Testing tools", "JUnit 5 (Jupiter 6.0.3), Mockito 5.20, Spring Boot Test, Maven 3.9.12 with Surefire, JaCoCo 0.8.12, "
                      "Java HttpClient, Chrome DevTools device mode"),
    ("Other relevant configuration", "src/test/resources/application.properties isolates the tests (H2, e-mail disabled); "
                                     "EmailService replaced by a Mockito stub; seeded admin account"),
], size=9)
replace_block("[Explain how test data", [
    "Test data was created by each test at run time, with a random 8-character suffix on names, usernames, e-mails and SKUs, "
    "so that tests are independent of each other and can be repeated in any order. Values are realistic for the business "
    "(Chadian phone numbers +235…, N'Djamena addresses, amounts in XAF such as 150 000 and 350 000). The seeded admin "
    "account was the only shared data.",
    "Test cases were derived from the requirements in section 4.1 and from the risks in section 1.2, and the expected result "
    "of each case was written before execution. The cases cover:",
    ("b", "Positive conditions — valid login, valid sign-up, valid client, intervention and invoice data."),
    ("b", "Negative conditions — wrong password, unknown user, missing mandatory fields, invalid or reused tokens, unknown ids."),
    ("b", "Boundary conditions — new password of 5/6 characters and empty; invoice amount −1/0; low-stock quantities 4/5/6 "
          "for threshold 5; token expiry 1 second before/after now; 24-hour expiry window."),
    ("b", "Exceptional conditions — SMTP failure, database failure while creating an invoice, malformed JSON, duplicate unique keys."),
])
fill_table(doc.tables[4], [(
    "Source code of baseline commit 6c9709c compiles; backend starts with the test configuration; JDK 17 and Maven available; "
    "requirements REQ-01 to REQ-09 identified; test cases with expected results written; backend and frontend running for manual tests.",
    "All planned automated tests executed and recorded; at least 80 % line and branch coverage of the core services; every "
    "Critical and High defect either corrected and retested or formally deferred with justification; regression run shows no "
    "new failures; manual system tests executed and recorded; results summarised in this report.",
)], size=9)
replace_block("[Identify unavailable dependencies", [
    ("b", "H2 is not PostgreSQL: SQL specific to PostgreSQL (e.g. the start-up class DatabaseFixer) is not verified by automated tests."),
    ("b", "E-mail delivery was stubbed; real SMTP behaviour (Gmail limits, spam filtering) is covered only by one manual test."),
    ("b", "No concurrency or load testing; performance figures are for one sequential user on a laptop."),
    ("b", "Contracts, technicians and time-sheet modules have low coverage (section 3.4)."),
    ("b", "Because the API has no authentication model (defect D-11), role-based authorisation could not be tested; tests could only show that it is absent."),
    ("b", "Manual test results depend on careful execution and screenshots by the tester."),
])

# --------------------------------------------------------------------------------------
# Chapter 3
# --------------------------------------------------------------------------------------
replace_block("[Identify units or components tested", [
    "Six service classes containing the business rules were tested as units: UserService, PasswordResetService (with the "
    "PasswordResetToken entity), InterventionService, BillingService, ClientService and EmailService. Each test replaces the "
    f"unit's dependencies (repositories, password encoder, mail sender) with Mockito mocks. {ut_n} unit tests (UT-001 to "
    f"UT-{ut_n:03d}) were written. Objectives: execute every decision outcome and exception path of these units, check the "
    "objects they pass to their dependencies, and measure statement and branch coverage.",
])
replace_block("[Describe statement, branch", [
    ("b", "Statement coverage — every executable line of each unit was targeted; measured with JaCoCo."),
    ("b", "Branch/decision coverage — each decision was driven to both outcomes, e.g. in createUser: role = CLIENT or not "
          "(UT-002/UT-004), full name empty or not (UT-003), e-mail present or absent (UT-004/UT-005); in login: user found or "
          "not × password match or not (UT-007 to UT-009); in updateUser: password blank or not, client profile present (UT-011 to UT-013)."),
    ("b", "Loop testing — generateMissingInvoices executed with 0 iterations (UT-030) and with mixed iterations (UT-029)."),
    ("b", "Exception-path testing — SMTP failure (UT-006, UT-017, UT-036), invoice save failure (UT-024) and every 'not found' path."),
    ("b", "Boundary values inside the logic — token expiry 1 second before and after now (UT-022) and the 24-hour expiry window (UT-015)."),
    "Mockito ArgumentCaptor was used to inspect the exact objects passed to repositories and to the e-mail service "
    "(for example, the invoice built in UT-023 and the reset link in UT-015).",
])
fill_table(doc.tables[5], [(tid, c, cond, exp, actual(RUN1[tid]), RUN1[tid]["status"], evid(tid))
                           for tid, (c, cond, exp) in UT.items()], size=7)

UNIT_COV = [("EmailService", 25, 25, 2, 2), ("UserService", 46, 51, 24, 28), ("ClientService", 10, 16, 0, 0),
            ("InterventionService", 31, 38, 2, 2), ("PasswordResetService", 34, 34, 13, 14), ("BillingService", 26, 34, 4, 4)]
cov_rows = [
    ("6 core services (combined)", "Statement (lines)", 198, 172, "86.9", "Unit tests only, run 1"),
    ("6 core services (combined)", "Branch", 50, 45, "90.0", "Unit tests only, run 1"),
    ("6 core services (combined)", "Condition", "—", "—", "—",
     "Not measured separately; JaCoCo counts each outcome of a boolean sub-condition as a branch, so the branch figure includes conditions"),
    ("6 core services (combined)", "Path / selected paths", "—", "—", "—",
     "Selected paths only: the main path and every exception path of createUser, login, updateUser, processForgotPassword, updatePassword, createIntervention, updateIntervention"),
]
for name, lc, lt, bc, bt in UNIT_COV:
    cov_rows.append((name, "Statement / Branch", f"{lt} / {bt}", f"{lc} / {bc}",
                     f"{100*lc/lt:.1f} / " + (f"{100*bc/bt:.1f}" if bt else "n/a"), ""))
cov_rows.append(("Whole backend, all automated levels", "Statement / Branch", "500 / 96", "367 / 73", "73.4 / 76.0",
                 "Run 2; lower because Contract, Technician and SparePart code is lightly tested"))
fill_table(doc.tables[6], cov_rows, size=8)
replace_block("[State the coverage tool", [
    "Tool: JaCoCo 0.8.12 Maven plug-in; HTML reports are in Appendix B. Uncovered lines in the six units are methods that only "
    "forward a call to a repository (e.g. getAllUsers, deleteUser, getAllExpenses); they are exercised by the functional and "
    "integration tests. The four uncovered branches in UserService are combinations of full name = null with the client and "
    "e-mail decisions. Coverage shows which code was executed; it does not prove that the code is correct.",
])
replace_block("[Summarize defects, corrections", [
    f"All {ut_n} unit tests passed in run 1 ({ut_p}/{ut_n}); no defect was found inside the service logic itself. "
    "Coverage objective O1 was met (86.9 % lines, 90.0 % branches against a target of 80 %).",
    "While the white-box tests were being designed, code inspection found that AuthController prints the submitted password "
    "to the console on every login. This was recorded as defect D-01 and confirmed by functional test FT-041. "
    "The defects found later were all in input validation, error handling, JSON serialisation and transaction boundaries, "
    "which lie outside the units tested here — this shows why the higher test levels were necessary.",
])

# --------------------------------------------------------------------------------------
# Chapter 4
# --------------------------------------------------------------------------------------
replace_block("[Identify functional requirements", [
    ("b", "REQ-01 Login — users log in with username or e-mail and password; invalid credentials are refused."),
    ("b", "REQ-02 Client sign-up — a customer can register; a client profile is created automatically."),
    ("b", "REQ-03 Password recovery — a reset link is e-mailed to a registered address; a new password of at least 6 characters is set with a valid, single-use, 24-hour token."),
    ("b", "REQ-04 Client management — create, read, update, delete and search clients by name."),
    ("b", "REQ-05 Interventions — create, update, cancel and delete; each intervention gets an invoice automatically; cancelling cancels the invoice; the end cannot be before the start."),
    ("b", "REQ-06 Billing — invoices can be priced and marked paid (amounts never negative); missing invoices can be generated; expenses are recorded."),
    ("b", "REQ-07 Spare parts — inventory with unique SKU and a low-stock report."),
    ("b", "REQ-08 User management — administrators manage user accounts."),
    ("b", "REQ-09 Credential and account protection — passwords are never exposed or logged; only authorised users can create privileged accounts or read account data."),
    ("b", "REQ-10 Responsive use — the UI is usable on phone screens and in the Android app (verified by manual system tests in Chapter 6)."),
])
replace_block("[Describe applicable techniques", [
    ("b", "Equivalence partitioning — e.g. login identifiers split into valid username, valid e-mail, unknown, empty (FT-001 to FT-005); amounts split into negative, zero and positive (FT-031 to FT-033)."),
    ("b", "Boundary value analysis — password length 0, 5 and 6 around the minimum of 6 (FT-016 to FT-018); invoice amount −1 and 0 (FT-032, FT-033); stock quantity 4, 5, 6 around threshold 5 (FT-037)."),
    ("b", "State transition testing — reset token: issued → used → refused (FT-019); intervention PENDING → CANCELLED with invoice ISSUED → CANCELLED (FT-028)."),
    ("b", "Error guessing — missing fields, duplicate keys, unknown ids, anonymous ADMIN sign-up, passwords appearing in logs or responses (FT-006, FT-011, FT-038, FT-041)."),
    "Expected results were taken from the requirements above and from standard HTTP semantics (400 = invalid input, 401 = bad "
    "credentials, 404 = unknown resource, 409 = conflict; a 500 response to invalid input is a defect). Tests send real HTTP "
    "requests to the running backend, exactly as the frontend does.",
])
fill_table(doc.tables[7], [(tid, req, sc, exp, actual(RUN1[tid]), RUN1[tid]["status"], evid(tid))
                           for tid, (req, sc, exp) in FT.items()], size=7)
replace_block("[Discuss the extent to which", [
    f"In run 1, {ft_p} of {ft_n} functional tests passed ({100*ft_p/ft_n:.1f} %). All normal (\"happy path\") functions of "
    "every requirement worked: login, sign-up, password recovery, client management, automatic invoicing, billing updates, "
    f"low-stock reporting. The {ft_f} failures map to 9 defects (D-01 to D-09) and fall into three patterns:",
    ("b", "Missing server-side validation (D-04, D-06, D-08): the backend trusted the frontend. A 5-character or empty password, "
          "a schedule ending before it starts and a negative invoice amount were all accepted when sent directly to the API."),
    ("b", "Poor error handling (D-05, D-07, D-09): invalid input produced HTTP 500 or a wrong status code instead of a clear 4xx response."),
    ("b", "Weak credential protection (D-01, D-02, D-03): passwords logged in plain text, password hashes returned to any caller, "
          "and anyone able to create an ADMIN account through the public sign-up endpoint."),
])

# --------------------------------------------------------------------------------------
# Chapter 5
# --------------------------------------------------------------------------------------
replace_block("[Identify components, interfaces", [
    "The integration scope covers the interfaces between: the H2 database and the JPA repositories (derived queries); the "
    "services and the repositories (cascades and transactions); the services and the e-mail interface; the REST controllers, "
    "JSON serialisation and the services; and the browser origin and the security/CORS configuration. Interactions were "
    "selected where data crosses a boundary or where JPA cascades and transactions affect the result.",
])
replace_block("[Explain the integration order", [
    "Integration was bottom-up, following the dependency direction (database ← repository ← service ← controller), so each "
    "layer was integrated only after the layer it depends on had been verified:",
    ("b", "Level 1 — Repository ↔ database (IT-001 to IT-004)."),
    ("b", "Level 2 — Service ↔ repository ↔ database (IT-005 to IT-010)."),
    ("b", "Level 3 — Service ↔ e-mail interface (IT-011)."),
    ("b", "Level 4 — REST controller ↔ service ↔ database over HTTP/JSON, plus CORS (IT-012 to IT-017); full context smoke test (IT-018)."),
    "Drivers: JUnit test methods call repositories and services directly (levels 1–3) and a Java HttpClient acts as the "
    "client for level 4. Stub: EmailService is replaced by a Mockito stub so that no e-mails are sent and calls can be "
    "verified. Harness: @SpringBootTest starts the complete application on a random port with an H2 database.",
])
fill_table(doc.tables[8], [(tid, comp, inter, exp, actual(RUN1[tid]), RUN1[tid]["status"], DEFECT_OF.get(tid, "—") if RUN1[tid]["status"] == "FAIL" else "—")
                           for tid, (comp, inter, exp) in IT.items()], size=7)
replace_block("[Discuss interface compatibility", [
    f"{it_p} of {it_n} integration tests passed in run 1. Derived queries, cascading saves and deletes, JSON serialisation "
    "of the two-way User ↔ Client link, ISO-8601 dates and CORS for the frontend origin all worked.",
    "IT-007 found defect D-10. When InterventionService.updateIntervention is called outside a web request, the cancelled "
    "invoice is overwritten: saving the intervention cascades its old copy of the invoice (status ISSUED) after the new "
    "status had been saved. The same scenario passed through HTTP (FT-028) only because Spring keeps one persistence context "
    "open for the whole web request. The defect would therefore appear in any future scheduled job or batch process. It was "
    "corrected by making the method transactional.",
    "Not tested: real SMTP delivery, PostgreSQL-specific SQL, and the contracts, technicians and time-sheet endpoints.",
])

# --------------------------------------------------------------------------------------
# Chapter 6
# --------------------------------------------------------------------------------------
replace_block("[Explain how the complete integrated", [
    "The complete system was evaluated in two ways: (1) automated end-to-end workflows and measured non-functional checks "
    "through the REST API with the whole backend running (ST-001 to ST-007); (2) manual end-to-end tests through the real "
    "user interface in Chrome and Edge, in Chrome DevTools phone mode, and in the Android app on the emulator, with PostgreSQL "
    f"and real e-mail (ST-008 to ST-{7+len(MANUAL):03d}). Manual results and screenshots are in Appendix G.",
])
st_rows = [(tid, wf, exp, actual(RUN1[tid]), RUN1[tid]["status"], evid(tid)) for tid, (wf, exp) in ST_AUTO.items()]
for m in MANUAL:
    shots = sorted(os.path.basename(f) for f in glob.glob(os.path.join(HERE, "screenshots", m["id"] + "*")))
    st_rows.append((m["id"], m["workflow"] + " (manual)", m["expected"],
                    m["actual"] or ("Not executed during the testing period" if m["status"] == "NOT RUN" else ""), m["status"],
                    ("Screenshot " + ", ".join(shots)) if shots else ("—" if m["status"] == "NOT RUN" else "Described in 'actual'")))
fill_table(doc.tables[9], st_rows, size=7)


def manual_summary(ids):
    ms = [m for m in MANUAL if m["id"] in ids]
    if all(m["status"] == "NOT RUN" for m in ms):
        return "Not executed (" + ", ".join(ids) + ")", "Not evaluated"
    return "; ".join(f"{m['id']}: {m['status']}" + (f" — {m['actual']}" if m['actual'] else "") for m in ms), \
           "Met" if all(m["status"] == "PASS" for m in ms) else ("Partly evaluated" if any(m["status"] == "NOT RUN" for m in ms) and not any(m["status"] == "FAIL" for m in ms) else "Not fully met — see Chapter 8")


us_obs, us_con = manual_summary(["ST-016", "ST-020"])
co_obs, co_con = manual_summary(["ST-017", "ST-018", "ST-019"])
nf_rows = [
    ("Usability", "Manual: Chrome DevTools device mode (iPhone SE 375×667, iPad) and Android emulator, portrait and landscape (ST-016, ST-020)",
     "Navigation menu usable, no cut-off content, tables scroll, forms fit the screen", us_obs, us_con),
    ("Performance", "Automated, one sequential client on the test laptop: 100 logins (ST-004); 100 × GET /api/clients with ≥ 200 clients (ST-005)",
     "p95 login < 1000 ms; p95 client list < 500 ms",
     f"Run 1 — login: {perf(PERF1,'ST-004')}; list: {perf(PERF1,'ST-005')}. Run 2 — login: {perf(PERF2,'ST-004')}; list: {perf(PERF2,'ST-005')}",
     "Met. Login is slower by design: BCrypt hashing costs about 0.25 s per attempt"),
    ("Security", "Automated checks of responses, logs, sign-up roles and anonymous access (FT-007, FT-011, FT-039, FT-041, ST-007)",
     "No passwords exposed or logged; no privileged account creation or data access without authentication",
     "Run 1: all 5 checks failed (D-01, D-02, D-03, D-11). Run 2: password exposure and logging corrected; FT-011 and ST-007 still fail",
     "Not met — D-03 and D-11 deferred (Chapter 8)"),
    ("Reliability", "Malformed JSON (ST-006); e-mail and database failures injected in unit tests (UT-006, UT-024, UT-036)",
     "Client errors give 4xx; one failing dependency does not stop the main operation",
     f"ST-006: {RUN1['ST-006']['status']}; UT-006, UT-024, UT-036: PASS", "Met"),
    ("Compatibility", "Manual: Microsoft Edge (ST-017) and Android emulator (ST-018, ST-019)",
     "Same behaviour as Chrome; app works on Android", co_obs, co_con),
]
fill_table(doc.tables[10], nf_rows, size=7)
replace_block("[Include only characteristics", [
    "Accessibility was not evaluated (no tool and not enough time); it is therefore not reported.",
])
replace_block("[Discuss whether the complete system", [
    f"The automated end-to-end workflows ST-001 to ST-003 passed: a customer can register, receive an intervention, and see "
    "the completed job and the paid invoice; password recovery works end to end. Performance targets were met with a wide "
    "margin. The complete system does not yet meet the security requirement REQ-09, because the API accepts every request "
    "without authentication (ST-007, D-11). "
    + ("Manual results: " + ", ".join(f"{m['id']} {m['status']}" for m in MANUAL) + "."
       if any(m["status"] != "NOT RUN" for m in MANUAL) else
       "[TO COMPLETE: summarise the manual web and Android results ST-008 to ST-021 here.]"),
    "Residual risks: behaviour under many concurrent users, on physical Android devices and with the production PostgreSQL configuration was not measured.",
])

# --------------------------------------------------------------------------------------
# Chapter 7
# --------------------------------------------------------------------------------------
replace_block("[List defect fixes", [
    "Nine corrections were made after run 1 (7 source files, 56 lines added, 10 removed):",
    ("b", "D-01 — AuthController: the password is no longer printed in the login log message."),
    ("b", "D-02 — User entity: the password field is write-only in JSON (accepted in requests, never returned)."),
    ("b", "D-04 — AuthController: reset-password rejects new passwords shorter than 6 characters (HTTP 400)."),
    ("b", "D-05 — ClientController: a missing or blank name returns HTTP 400 with a message."),
    ("b", "D-06 — InterventionController: create and update reject an end date before the start date (HTTP 400)."),
    ("b", "D-07 — InterventionController: an unknown intervention id returns HTTP 404."),
    ("b", "D-08 — BillingController: negative invoice amounts are rejected on create and update (HTTP 400)."),
    ("b", "D-09 — SparePartController: a duplicate SKU returns HTTP 409 Conflict."),
    ("b", "D-10 — InterventionService: updateIntervention runs in a single transaction."),
    "D-03 and D-11 were not corrected (see section 8.5).",
    "Two further corrections were made in the frontend after the manual Android test ST-019 failed:",
    ("b", "D-12 — capacitor.config.json: cleartext traffic and mixed content allowed, so the Android app can call the HTTP backend."),
    ("b", "D-14 — index.html: viewport-fit=cover removed, so Android places the page below the status bar and the menu button can be tapped."),
    "D-13 (misleading login error message) was not corrected.",
])
replace_block("[Explain selection based", [
    "Two groups of tests were selected:",
    ("b", "Retests — every test that had failed in run 1, to confirm each correction (or to confirm that a deferred defect is still present)."),
    ("b", f"Side-effect tests — all {sum(v['status']=='PASS' for v in RUN1.values())} tests that had passed in run 1. The corrections touched "
          "the authentication, client, intervention, billing and spare-part controllers, which are used by almost every workflow, "
          "and the complete automated suite takes only about 3 minutes, so re-running everything was cheaper and safer than selecting a subset."),
])
rt = []
k = 1
for tid in ["FT-041", "FT-007", "FT-039", "FT-017", "FT-018", "FT-021", "FT-027", "FT-029", "FT-032", "FT-038", "IT-007"]:
    rt.append((f"RT-{k:03d}", DEFECT_OF[tid], tid, "Retest of corrected defect", RUN1[tid]["status"], RUN2[tid]["status"],
               "Closed" if RUN2[tid]["status"] == "PASS" else "Reopened")); k += 1
for tid in ["FT-011", "ST-007"]:
    rt.append((f"RT-{k:03d}", DEFECT_OF[tid], tid, "Deferred defect — confirm still present", RUN1[tid]["status"],
               RUN2[tid]["status"], "Still open (deferred)")); k += 1
prev_pass = [t for t, v in RUN1.items() if v["status"] == "PASS"]
still = sum(RUN2[t]["status"] == "PASS" for t in prev_pass)
rt.append((f"RT-{k:03d}", "All corrections", f"{len(prev_pass)} previously passing tests (UT, FT, IT, ST)",
           "Side effects in shared controllers, model and service", f"{len(prev_pass)} PASS", f"{still} PASS",
           "No regression" if still == len(prev_pass) else "REGRESSION FOUND")); k += 1
st19 = next(m for m in MANUAL if m["id"] == "ST-019")
for d in ("D-12", "D-14"):
    rt.append((f"RT-{k:03d}", d, "ST-019 (manual)", "Retest of corrected defect on the Android emulator", "FAIL",
               "PASS" if ANDROID_RETEST_OK else "NOT RUN",
               "Closed" if ANDROID_RETEST_OK else "Awaiting verification")); k += 1
fill_table(doc.tables[11], rt, size=7)
replace_block("[Distinguish tests verifying", [
    f"Run 2 executed {rg_n} tests: {rg_p} passed, {rg_f} failed. All 11 retests of corrected defects passed (RT-001 to RT-011), "
    f"so the nine corrections work. All {len(prev_pass)} tests that passed before still pass ({still}/{len(prev_pass)}), so no "
    "side effect or new regression was introduced. The two remaining failures are the deferred defects D-03 and D-11, which "
    "fail exactly as before. Performance did not change significantly (login p95 "
    f"{perf(PERF1,'ST-004').split('p95=')[1].split(',')[0]} → {perf(PERF2,'ST-004').split('p95=')[1].split(',')[0]}).",
    "Possible effect on the user interface: after the D-02 correction the password is no longer returned to the frontend. "
    "The admin user-edit page already removed the password before saving, so no impact is expected; this is confirmed by the "
    "manual system tests ST-009 to ST-011, which were executed on the corrected build.",
    ("The frontend corrections D-12 and D-14 were retested by repeating ST-019 on the emulator (RT-015, RT-016): admin login "
     "succeeded, the menu button sat below the status bar and the client list loaded. Before the retest, the emulator showed a "
     "black screen although the page had loaded in the WebView; a cold boot of the emulator resolved it, so this was an "
     "emulator graphics problem, not an application defect."
     if ANDROID_RETEST_OK else
     "The frontend corrections D-12 and D-14 could not yet be retested: after reinstalling the app, the emulator displayed a "
     "black screen although the page had loaded in the WebView (checked with Chrome remote debugging), which points to an "
     "emulator graphics problem rather than to the application. Their retests remain open."),
])

# --------------------------------------------------------------------------------------
# Chapter 8
# --------------------------------------------------------------------------------------
replace_block("[Describe the defect reporting", [
    "Every failed test (and one code-inspection finding) was recorded as a defect with a unique ID (D-01 …), the related "
    "test ID, reproduction steps, expected and actual results, severity, priority and status. Life cycle: New → Fixed → "
    "Closed after successful retest, or New → Deferred when the correction needs a design change.",
    ("b", "Severity: Critical — security breach or data compromise with no workaround; High — exposure of credentials or "
          "corruption of financial data; Medium — wrong behaviour with a workaround; Low — wrong error code or message."),
    ("b", "Priority: P1 — must be fixed before release; P2 — fix in the current cycle; P3 — fix when convenient."),
])
fill_table(doc.tables[12], DEFECTS, size=8)
nd = len(DEFECTS)
closed = sum(d[4].startswith("Closed") for d in DEFECTS)
deferred = sum(d[4].startswith("Deferred") for d in DEFECTS)
n_open = sum(d[4].startswith("Open") for d in DEFECTS)
awaiting = sum(d[4].startswith("Fixed") for d in DEFECTS)
fill_table(doc.tables[13], [("Open / New", n_open), ("In progress", 0), ("Fixed – awaiting verification", awaiting),
                            ("Closed after successful retest", closed), ("Reopened", 0),
                            ("Deferred / accepted risk", deferred), ("Rejected / duplicate", 0), ("TOTAL", nd)], size=9)
replace_block("[For important defects", [
    ("h", "D-11 (Critical, deferred) — no authentication on the REST API."),
    "Steps: without logging in, send GET http://localhost:8080/api/users. Expected: 401/403. Actual: HTTP 200 with every user "
    "account. Cause: SecurityConfig permits all requests; the frontend only hides pages. Impact: anyone who can reach the "
    "server can read, change or delete all customers, invoices and accounts. Retest (run 2): still fails as expected.",
    ("h", "D-03 (Critical, deferred) — administrator accounts can be created by anyone."),
    "Steps: POST /api/auth/signup with role \"ADMIN\". Expected: refused. Actual: HTTP 201, ADMIN account created. "
    "Cause: the endpoint copies the role from the request; the admin page also uses this endpoint to create staff, so "
    "restricting it requires the authentication of D-11. Retest: still fails as expected.",
    ("h", "D-02 (High, closed) — password hashes returned to the client."),
    "Steps: log in as admin, or GET /api/users. Actual (run 1): the response contained \"password\":\"$2a$10$…\". "
    "Impact: hashes can be attacked offline. Resolution: password made write-only in JSON. Retest FT-007, FT-039: PASS.",
    ("h", "D-08 (High, closed) — negative invoice amounts accepted."),
    "Steps: PUT /api/billing/invoices/{id} with totalAmount −1. Expected 400; actual 200. Impact: wrong financial records. "
    "Resolution: validation in BillingController. Retest FT-032: PASS; boundary 0 still accepted (FT-033: PASS).",
    ("h", "D-10 (Medium, closed) — cancelled invoice overwritten."),
    "Found by IT-007 (details in section 5.4). Resolution: @Transactional on updateIntervention. Retest IT-007: PASS.",
    ("h", "D-12 (High, " + ("closed" if ANDROID_RETEST_OK else "fixed – awaiting verification") + ") — Android app cannot reach the backend."),
    "Steps: launch the app on the emulator and log in as admin with the correct password. Expected: admin dashboard. Actual: "
    "'Invalid username or password'. The backend accepted the same credentials from the web browser. Cause: Android blocks "
    "plain-HTTP requests from the app's secure page. Resolution: cleartext and mixed content allowed in capacitor.config.json. "
    "Retest ST-019: " + ("PASS." if ANDROID_RETEST_OK else "pending."),
    f"Detailed reports for all {len(DEFECTS)} defects are in Appendix F.",
])
replace_block("[List unresolved or deferred", [
    ("b", "D-11 — Without authentication, the system must not be exposed to the internet or to untrusted networks. Corrective "
          "action: issue a token (e.g. JWT) at login, require it on every endpoint, and check roles on the server."),
    ("b", "D-03 — Until D-11 is corrected, any visitor can create an administrator account. Interim mitigation: restrict "
          "public sign-up to the CLIENT role and move staff creation to a separate endpoint reserved for administrators."),
    ("b", "D-13 — Open (Low). The login page should distinguish 'wrong credentials' from 'server unreachable'; until then a "
          "network problem looks like a wrong password to the user."),
] + ([] if ANDROID_RETEST_OK else [
    ("b", "D-12 and D-14 — corrected, retest ST-019 on the Android emulator still to be completed."),
]) + [
    "D-03 and D-11 were deferred because they require an authentication design that affects every frontend page, which "
    "could not be implemented and retested safely within the testing period.",
])

# --------------------------------------------------------------------------------------
# Chapter 9
# --------------------------------------------------------------------------------------
fill_table(doc.tables[14], [
    ("Unit testing", ut_n, ut_p, ut_f, 0, 0),
    ("Functional testing", ft_n, ft_p, ft_f, 0, 0),
    ("Integration testing", it_n, it_p, it_f, 0, 0),
    ("Overall system testing", st_n, st_p, st_f, man["BLOCKED"], man["NOT RUN"]),
    ("Regression testing", rg_n, rg_p, rg_f, 0, 0),
    ("TOTAL", TOT_N, TOT_P, TOT_F, man["BLOCKED"], man["NOT RUN"]),
], size=9)
set_para(find("Pass rate = Passed"),
         f"Pass rate = Passed ÷ (Passed + Failed) × 100 = {TOT_P} ÷ ({TOT_P} + {TOT_F}) × 100 = {PASS_RATE:.1f} %. "
         f"The denominator ({TOT_P + TOT_F}) counts executed tests only; blocked ({man['BLOCKED']}) and not-run "
         f"({man['NOT RUN']}) tests are excluded. Unit, functional, integration and system rows are run 1 (baseline build); "
         "the regression row is run 2 (corrected build), so tests re-executed in run 2 are counted again as regression executions.")
replace_block("[Compare outcomes across", [
    f"Unit testing: {ut_p}/{ut_n} passed, no defects. Functional testing: {ft_p}/{ft_n} passed and found 9 of the {len(DEFECTS)} defects. "
    f"Integration testing: {it_p}/{it_n} passed and found 1 defect. System testing (automated): {sa_p}/{sa_n} passed and "
    f"found 1 defect. Manual system testing found 3 defects (D-12 to D-14), all in the Android app. Regression: {rg_p}/{rg_n} passed.",
    "Functional testing found the most defects. A likely reason is that the services implement the business rules correctly, "
    "while validation, error handling and security belong to the controllers and configuration, which only the black-box "
    "tests exercise. The unit and integration results should not be read as proof that those layers are defect-free.",
])
replace_block("[Discuss defect severity", [
    "Severity distribution: " + ", ".join(f"{sum(d[2]==sv for d in DEFECTS)} {sv}" for sv in ("Critical", "High", "Medium", "Low"))
    + ". Root-cause themes: security design (D-01, D-02, D-03, D-11); "
    "missing server-side validation (D-04, D-06, D-08); error handling (D-05, D-07, D-09, D-13); transaction boundary (D-10); "
    "Android platform configuration (D-12, D-14). "
    f"Resolution rate: {closed}/{nd} = {100*closed/nd:.1f} % closed after retest; {awaiting} corrected and awaiting retest; "
    f"{n_open} open; {deferred} deferred. The two deferred defects are both Critical and both concern access control.",
])
replace_block("[Summarize white-box coverage", [
    "White-box coverage: 86.9 % of lines and 90.0 % of branches of the six core services (unit tests); 73.4 % of lines and "
    "76.0 % of branches of the whole backend across all automated levels. All 10 requirements are linked to at least one "
    "test (100 %).",
])
trace = [
    ("REQ-01", "Login", "FT-001–006, UT-007–009, ST-004", "PASS", "—"),
    ("REQ-02", "Client sign-up", "FT-008–010, UT-002–003, IT-005, ST-001", "PASS", "—"),
    ("REQ-03", "Password recovery", "FT-012–019, UT-014–022, IT-008–009, ST-002", "PASS (after fix D-04)", "—"),
    ("REQ-04", "Client management", "FT-020–025, UT-033–034, IT-002, IT-012, IT-015, ST-003", "PASS (after fix D-05)", "—"),
    ("REQ-05", "Interventions and automatic invoice", "FT-026–030, UT-023–028, IT-006–007, IT-014, IT-016, ST-001", "PASS (after fixes D-06, D-07, D-10)", "—"),
    ("REQ-06", "Billing and expenses", "FT-031–036, UT-029–032, IT-003, ST-001", "PASS (after fix D-08)", "—"),
    ("REQ-07", "Spare parts", "FT-037–038, IT-004", "PASS (after fix D-09)", "—"),
    ("REQ-08", "User management", "FT-039–040, UT-010–013, IT-013", "PASS (after fix D-02)", "—"),
    ("REQ-09", "Credential and account protection", "FT-007, FT-011, FT-039, FT-041, ST-007", "FAIL", "D-03, D-11 deferred"),
    ("REQ-10", "Responsive web and Android use", "ST-016–020",
     "PASS" if all(m["status"] == "PASS" for m in MANUAL if m["id"] in ("ST-016", "ST-017", "ST-018", "ST-019", "ST-020"))
     else ("PASS after fixes D-12, D-14 (ST-019 retest)" if ANDROID_RETEST_OK else "Partly verified — ST-019 FAIL"),
     "D-13 open (Low)" if ANDROID_RETEST_OK else "D-12, D-14 (retest pending), D-13"),
]
fill_table(doc.tables[15], trace, size=8)
replace_block("[Explain what the evidence indicates", [
    "The evidence indicates that the business functions are implemented correctly and robustly: every positive workflow "
    "passed, automatic invoicing and cancellation behave as specified, coverage of the business logic is high, and response "
    "times are well within target. Input validation and error handling were weak in the baseline but have been corrected "
    "and retested. Security is the main weakness: the system currently relies on the frontend to restrict access, which "
    "gives no protection against a direct call to the API. The system is therefore suitable for demonstration and internal "
    "trial on a protected network, but not yet for production with real customer and financial data.",
])
replace_block("[Discuss factors limiting confidence", [
    ("b", "Automated tests used H2 instead of PostgreSQL 18."),
    ("b", "E-mail was stubbed in automated tests."),
    ("b", "Requirements were reconstructed from the implementation, so tests may share the developer's assumptions."),
    ("b", "Performance was measured for one sequential user on a laptop; no concurrent load."),
    ("b", "The Android app was tested on an emulator only; one tester executed all manual tests."),
    ("b", "Some manual system tests were not executed in the testing period (see the NOT RUN rows in Chapter 6)."),
    ("b", "The contracts, technicians and time-sheet modules have low coverage."),
])

# --------------------------------------------------------------------------------------
# Chapter 10
# --------------------------------------------------------------------------------------
replace_block("[Summarize whether testing objectives", [
    "Objectives O1 (coverage ≥ 80 %), O2 (every requirement tested positively and negatively), O3 (bottom-up integration) "
    "and O5 (defects recorded, corrected and regression-tested without regressions) were achieved. O4 was achieved for the "
    "automated workflows and performance targets"
    + (", and the manual web and Android tests were executed." if MANUAL_DONE else
       f"; the manual web and Android tests were partly executed ({man['PASS']} passed, {man['FAIL']} failed, "
       f"{man['NOT RUN']} not run).")
    + " The acceptance criteria are met for REQ-01 to REQ-08 but not for REQ-09 (credential and account protection), "
    "because of the two deferred critical defects D-03 and D-11.",
])
set_para(find("[Corrective actions"), "Implement token-based authentication and server-side role checks on every endpoint (corrects D-11), then restrict public sign-up to the CLIENT role and create staff accounts through an administrator-only endpoint (corrects D-03); retest FT-011 and ST-007.")
set_para(find("[Additional tests"), "Run the integration suite against PostgreSQL (e.g. with Testcontainers); add a load test with concurrent users; test the Android app on at least one physical phone; add tests for contracts, technicians and time sheets.")
set_para(find("[Improvements to requirements"), "Write a short SRS with numbered requirements; validate all input on the server with Bean Validation (@NotBlank, @Positive) and a global exception handler, instead of relying on the frontend; keep the automated suite in the build so it runs on every change.")
set_para(find("[Conditions to satisfy"), "Before production: D-03 and D-11 closed after retest; full regression suite passing; database credentials and the e-mail password moved out of source code into environment variables.")
set_para(find("Recommended to proceed to the next"), "☐ Recommended to proceed to the next release / acceptance stage.")
set_para(find("Recommended conditionally"), "☒ Recommended conditionally, subject to specified actions and accepted risks.")
set_para(find("Not recommended to proceed"), "☐ Not recommended to proceed; further correction and testing are required.")
insert_after(find("☐ Not recommended"),
             f"Justification: the core business functions passed all functional, integration and end-to-end tests and {closed} of "
             f"{nd} defects are closed. Acceptance is conditional on correcting D-03 and D-11 before the system is exposed "
             "to untrusted networks or loaded with real customer data.")

replace_block("[List standards, textbooks", [
    "Adventist University of Central Africa (2026). Software Testing Report Template and Software Testing Project Assessment "
    "Sheet (student guide). Course: Software Testing Techniques.",
    "ISTQB (2023). Certified Tester Foundation Level Syllabus, version 4.0. International Software Testing Qualifications Board.",
    "ISO/IEC/IEEE 29119-1:2022. Software and systems engineering — Software testing — Part 1: General concepts.",
    "JUnit Team (2025). JUnit User Guide. https://junit.org/",
    "Mockito (2025). Mockito framework documentation. https://site.mockito.org/",
    "JaCoCo (2024). JaCoCo Java Code Coverage Library documentation. https://www.jacoco.org/jacoco/",
    "VMware/Broadcom (2025). Spring Boot Reference Documentation — Testing. https://docs.spring.io/spring-boot/",
    "[TO COMPLETE: add any textbooks or lecture notes you consulted, in the referencing style required by AUCA]",
])

# --------------------------------------------------------------------------------------
# Appendices
# --------------------------------------------------------------------------------------
app = find("They may include but not limited to")
set_para(app, "All evidence files are in the folder testing-evidence of the project repository.")
for p in list(doc.paragraphs):
    if p.text.startswith("Appendix ") and p.style.name == "List Bullet":
        remove(p)

last = app
H2_MODEL = copy.deepcopy(find("10.3 Overall testing recommendation")._element)
def H(text):
    global last
    from docx.text.paragraph import Paragraph
    el = copy.deepcopy(H2_MODEL)
    last._element.addnext(el)
    last = Paragraph(el, last._parent)
    runs = last.runs
    runs[0].text = text
    for r in runs[1:]:
        r._element.getparent().remove(r._element)
def P(text, style=None):
    global last
    last = insert_after(last, text, style)

H("Appendix A – Detailed test cases and execution records")
P("Test cases are implemented as JUnit test methods whose names start with the test ID, in cooling-system/src/test/java/com/newgreenenergy/cooling_system/:")
for f in ["unit/UserServiceTest.java, PasswordResetServiceTest.java, InterventionServiceTest.java, BillingServiceTest.java, ClientServiceTest.java, EmailServiceTest.java (UT-001 to UT-037)",
          "functional/AuthFunctionalTest.java, BusinessFunctionalTest.java (FT-001 to FT-041)",
          "integration/IntegrationTest.java (IT-001 to IT-017); CoolingSystemApplicationTests.java (IT-018)",
          "system/SystemApiTest.java (ST-001 to ST-007); ApiTestBase.java (shared harness)",
          "Execution records: testing-evidence/run1-baseline/surefire-reports and run2-regression/surefire-reports (one XML and TXT file per test class), full console logs run1.log and run2.log.",
          "Manual test records: testing-evidence/manual-results.csv (ST-008 to ST-021)."]:
    P(f, "List Bullet")
P("To re-run all automated tests: open a terminal in the cooling-system folder and run  mvnw test")

H("Appendix B – White-box coverage reports and supporting evidence")
P("JaCoCo HTML reports (open index.html in a browser): testing-evidence/run1-baseline/jacoco-unit-only (unit tests only, used in section 3.4) and testing-evidence/run2-regression/jacoco-coverage (all automated levels).")

H("Appendix C – Black-box test design records")
P("Equivalence partitions and boundary values used in the functional tests:")
last = para_after_table(new_table_after(last, ["Input", "Valid partitions / boundaries", "Invalid partitions / boundaries", "Tests"], [
    ("Login identifier", "existing username; existing e-mail", "unknown; empty", "FT-001, 002, 004, 005"),
    ("Login password", "correct", "wrong; empty; missing", "FT-001, 003, 005, 006"),
    ("New password length", "6 (minimum)", "5 (minimum − 1); 0", "FT-016, 017, 018"),
    ("Reset token state", "issued and unexpired", "unknown; already used; expired", "FT-015, 019, UT-019"),
    ("Sign-up role", "CLIENT", "ADMIN from public endpoint", "FT-008, 011"),
    ("Client name", "non-empty text", "missing", "FT-020, 021"),
    ("Intervention schedule", "end ≥ start", "end < start", "FT-026, 027"),
    ("Invoice amount", "0 (boundary); 150 000", "−1", "FT-033, 031, 032"),
    ("Stock quantity vs threshold 5", "4 (low stock)", "5, 6 (not low)", "FT-037"),
    ("Resource id", "existing", "non-existent (999999)", "FT-022, 023, 029, 034, 040"),
], widths_cm=[3.5, 4.5, 4.5, 3.5]))
P("State transitions tested: reset token issued → used → refused (FT-019); intervention PENDING → CANCELLED with invoice ISSUED → CANCELLED (FT-028); PENDING → COMPLETED and invoice ISSUED → PAID (ST-001).")

H("Appendix D – Integration and system test evidence")
P("Surefire reports TEST-com.newgreenenergy.cooling_system.integration.IntegrationTest.xml and …system.SystemApiTest.xml in both run folders; measured performance values in run1-baseline/perf-results.txt and run2-regression/perf-results.txt.")

H("Appendix E – Regression and retesting records")
P("testing-evidence/run2-regression: Surefire reports, JaCoCo report and console log run2.log of the regression run "
  f"({rg_n} tests, {rg_p} passed, {rg_f} failed). The code changes are visible with  git diff  on the seven files listed in section 7.1.")

H("Appendix F – Detailed defect reports")
DETAILS = {
 "D-01": ("POST /api/auth/login {username: admin, password: <any>}; read the backend console", "Password never logged", "Log line 'Username: admin, Password: <the submitted password>' printed", "Password removed from the log message"),
 "D-02": ("POST /api/auth/login with admin/admin123, or GET /api/users", "No password field in JSON", "\"password\":\"$2a$10$…\" returned", "@JsonProperty(access = WRITE_ONLY) on User.password"),
 "D-03": ("POST /api/auth/signup with role ADMIN without logging in", "HTTP 400/403", "HTTP 201, ADMIN created", "Deferred — needs authentication (D-11)"),
 "D-04": ("Request reset; POST /api/auth/reset-password with password '' or 'abc12'", "HTTP 400", "HTTP 200, password changed", "Server-side minimum length 6"),
 "D-05": ("POST /api/clients without name", "HTTP 400", "HTTP 500 (database constraint)", "Name validated in ClientController"),
 "D-06": ("POST /api/interventions with scheduledEnd before scheduledStart", "HTTP 400", "HTTP 200, saved", "Date check in InterventionController"),
 "D-07": ("PUT /api/interventions/999999", "HTTP 404", "HTTP 400", "'not found' mapped to 404"),
 "D-08": ("PUT /api/billing/invoices/{id} with totalAmount −1", "HTTP 400", "HTTP 200, saved", "Amount check in BillingController"),
 "D-09": ("POST /api/spare-parts twice with the same SKU", "HTTP 409/400", "HTTP 500", "DataIntegrityViolationException mapped to 409"),
 "D-10": ("Call InterventionService.updateIntervention with status CANCELLED outside a web request", "Invoice CANCELLED", "Invoice stays ISSUED", "@Transactional on updateIntervention"),
 "D-11": ("GET /api/users without any login", "HTTP 401/403", "HTTP 200, all accounts", "Deferred — token authentication required"),
 "D-12": ("Android emulator: launch the app, log in as admin with the correct password", "Admin dashboard", "'Invalid username or password'; request never reached the backend", "Cleartext / mixed content allowed in capacitor.config.json"),
 "D-13": ("Stop the backend, then log in with any credentials", "Message that the server cannot be reached", "'Invalid username or password'", "Open"),
 "D-14": ("Android emulator: log in as admin, tap the menu button", "Menu opens", "Button is under the status bar and cannot be tapped", "viewport-fit=cover removed from index.html"),
}
def retest(d):
    if d[0] in MANUAL_DEFECTS:
        st = next(m for m in MANUAL if m["id"] == "ST-019")["status"]
        return "ST-019 retest " + ("PASS" if ANDROID_RETEST_OK else "not yet done") if d[0] != "D-13" else "Not corrected"
    return ", ".join(f"{t.strip()} {RUN2[t.strip()]['status']}" for t in d[5].split(","))
last = para_after_table(new_table_after(last, ["ID", "Steps to reproduce", "Expected", "Actual (first run)", "Resolution", "Retest (run 2)"],
                [(d[0], DETAILS[d[0]][0], DETAILS[d[0]][1], DETAILS[d[0]][2], DETAILS[d[0]][3],
                  retest(d)) for d in DEFECTS],
                widths_cm=[1.2, 4.6, 2.2, 3.0, 3.2, 2.2], size=7))

H("Appendix G – Screenshots, logs, and other evidence")
shots = sorted(glob.glob(os.path.join(HERE, "screenshots", "*.png")) + glob.glob(os.path.join(HERE, "screenshots", "*.jpg")))
if not shots:
    P("[TO COMPLETE: add screenshots to testing-evidence/screenshots (see MANUAL-TEST-SHEET.md) and run python build_report.py again — they will be inserted here automatically.]")
fig = 1
for s in shots:
    name = os.path.splitext(os.path.basename(s))[0]
    P("")
    last.add_run().add_picture(s, width=Cm(15))
    P(f"Figure G-{fig}: {name}")
    last.runs[0].italic = True
    fig += 1

H("Appendix H – Test environment and configuration details")
P("Test configuration file cooling-system/src/test/resources/application.properties: H2 in-memory database "
  "(jdbc:h2:mem:coolingtest, PostgreSQL mode, ddl-auto create-drop), SQL logging off, mail host set to localhost. "
  "Additions to pom.xml: com.h2database:h2 (test scope) and jacoco-maven-plugin 0.8.12 (prepare-agent and report goals). "
  "Environment details are listed in section 2.3.")

for idx, cms in {5: [1.3, 3.4, 3.2, 3.4, 2.4, 1.2, 1.6], 6: [3.2, 2.6, 2.0, 2.0, 2.0, 4.7],
                 7: [1.3, 1.7, 3.4, 3.0, 3.7, 1.4, 2.0], 8: [1.3, 3.2, 3.0, 3.0, 3.4, 1.2, 1.2],
                 9: [1.3, 4.6, 3.6, 3.4, 1.4, 2.2], 10: [2.2, 4.0, 3.0, 4.4, 2.8],
                 11: [1.5, 1.6, 3.0, 3.4, 2.2, 2.2, 2.4], 12: [1.4, 6.4, 1.8, 1.5, 3.4, 2.0]}.items():
    set_widths(doc.tables[idx], cms)

# --- Page numbers: "Page X of Y" centred in the footer; the cover page has none ---
def add_field(par, instr):
    r = par.add_run()
    b = OxmlElement("w:fldChar"); b.set(qn("w:fldCharType"), "begin"); r._r.append(b)
    r = par.add_run()
    t = OxmlElement("w:instrText"); t.set(qn("xml:space"), "preserve"); t.text = f" {instr} "; r._r.append(t)
    r = par.add_run()
    s = OxmlElement("w:fldChar"); s.set(qn("w:fldCharType"), "separate"); r._r.append(s)
    par.add_run("1")
    r = par.add_run()
    e = OxmlElement("w:fldChar"); e.set(qn("w:fldCharType"), "end"); r._r.append(e)


for sec in doc.sections:
    sec.different_first_page_header_footer = True
    fp = sec.footer.paragraphs[0] if sec.footer.paragraphs else sec.footer.add_paragraph()
    for r in list(fp.runs):
        r._r.getparent().remove(r._r)
    fp.alignment = WD_ALIGN_PARAGRAPH.CENTER
    fp.add_run("Page ")
    add_field(fp, "PAGE")
    fp.add_run(" of ")
    add_field(fp, "NUMPAGES")

# --- Font: Times New Roman everywhere; body 12 pt, tables 10 pt, headings keep their larger size ---
FONT, BODY_PT, TABLE_PT = "Times New Roman", 12, 10


def force_rfonts(rpr_parent):
    rpr = rpr_parent.get_or_add_rPr()
    rf = rpr.find(qn("w:rFonts"))
    if rf is None:
        rf = OxmlElement("w:rFonts"); rpr.insert(0, rf)
    for a in ("w:ascii", "w:hAnsi", "w:cs", "w:eastAsia"):
        rf.set(qn(a), FONT)
    for a in ("w:asciiTheme", "w:hAnsiTheme", "w:cstheme", "w:eastAsiaTheme"):
        if rf.get(qn(a)) is not None:
            del rf.attrib[qn(a)]


for st in doc.styles:
    try:
        if st.type in (1, 3) and st.element.rPr is not None or st.type in (1, 3):  # paragraph / table styles
            st.font.name = FONT
            force_rfonts(st.element)
            if not st.name.lower().startswith(("heading", "title", "toc heading")) and st.type == 1:
                st.font.size = Pt(BODY_PT)
    except Exception:
        pass
# document defaults (theme fonts)
dd = doc.styles.element.find(qn("w:docDefaults"))
if dd is not None:
    rpd = dd.find(qn("w:rPrDefault"))
    if rpd is not None and rpd.find(qn("w:rPr")) is not None:
        rf = rpd.find(qn("w:rPr")).find(qn("w:rFonts"))
        if rf is not None:
            for a in list(rf.attrib):
                del rf.attrib[a]
            for a in ("w:ascii", "w:hAnsi", "w:cs", "w:eastAsia"):
                rf.set(qn(a), FONT)


def is_heading(p):
    n = (p.style.name or "").lower()
    return n.startswith(("heading", "title")) or p._p.pPr is not None and p._p.pPr.find(qn("w:outlineLvl")) is not None


def fix_para(p, size):
    head = is_heading(p)
    for r in p.runs:
        r.font.name = FONT
        force_rfonts(r._r)
        if not head:
            r.font.size = Pt(size)


in_tables = set()
for t in doc.tables:
    for row in t.rows:
        for cell in row.cells:
            for p in cell.paragraphs:
                in_tables.add(id(p._p))
                fix_para(p, TABLE_PT)
for p in doc.paragraphs:
    fix_para(p, BODY_PT)
for sec in doc.sections:
    for part in (sec.header, sec.footer):
        for p in part.paragraphs:
            fix_para(p, 10)

doc.save(OUT)
print("Saved", OUT)
print(f"Totals: {TOT_N} planned, {TOT_P} passed, {TOT_F} failed, {man['NOT RUN']} not run, pass rate {PASS_RATE:.1f}%")
