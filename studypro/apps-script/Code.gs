// StudyPro <-> Google Sheet sync. 1) Change TOKEN. 2) Deploy as Web app (Execute as: Me, Access: Anyone).
const TOKEN = "CHANGE_ME_TO_A_SECRET";
const COLS = {
  subjects:  ["id","name","icon","color","topics"],
  questions: ["id","subject","topic","type","question","optA","optB","optC","optD","answer","explanation","difficulty","important","reference","page","tags","notes","updated"],
  notes:     ["id","subject","topic","title","content","updated"],
  exams:     ["id","date","correct","total","percent","minutes","data"]
};
const TABS = { subjects: "Subjects", questions: "Questions", notes: "Notes", exams: "Exams" };
const BIG = 45000; // Sheets cell limit is 50,000 characters; bigger text is kept in Drive

function out_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }

function doPost(e) {
  try {
    const b = JSON.parse(e.postData.contents);
    if (b.token !== TOKEN) return out_({ ok: false, error: "Wrong token" });
    const ss = SpreadsheetApp.openByUrl(b.sheet);
    ensure_(ss);
    if (b.action === "pull") return out_({ ok: true, tables: pull_(ss) });
    if (b.action === "push") { push_(ss, b.tables); return out_({ ok: true }); }
    return out_({ ok: false, error: "Unknown action" });
  } catch (err) { return out_({ ok: false, error: String(err) }); }
}

function header_(sh, c) {
  sh.getRange(1, 1, 1, c.length).setValues([c]).setFontWeight("bold").setBackground("#dbe7ff");
  sh.setFrozenRows(1);
}

function ensure_(ss) {
  Object.keys(TABS).forEach(function (k) {
    let sh = ss.getSheetByName(TABS[k]);
    if (!sh) sh = ss.insertSheet(TABS[k]);
    if (String(sh.getRange(1, 1).getValue()).trim() === "") header_(sh, COLS[k]);
  });
  if (!ss.getSheetByName("Guide")) {
    const g = ss.insertSheet("Guide");
    g.getRange(1, 1, 9, 1).setValues([
      ["StudyPro sheet guide"],
      ["Subjects: one row per subject. topics = comma separated."],
      ["Questions: type = MCQ or Written. answer = A, B, C or D (MCQ only). difficulty = Easy / Medium / Hard. important = Yes or blank."],
      ["Leave id blank for rows you paste. The app fills it on the next sync."],
      ["subject must match a subject name. A new name creates a new subject automatically."],
      ["question / explanation accept plain text, **bold**, or HTML (tables, colors)."],
      ["Tip: tables and images copied from ChatGPT keep their look only when pasted into the app editor. Sheet cells keep plain text."],
      ["Notes: topic-wise discussions (title + content)."],
      ["Exams: written by the app. Do not edit."]
    ]);
    g.setColumnWidth(1, 700);
  }
}

function unpack_(v) {
  if (v === null || v === undefined) return "";
  if (typeof v === "string" && v.indexOf("drive:") === 0) {
    try { return DriveApp.getFileById(v.slice(6)).getBlob().getDataAsString(); } catch (e) { return ""; }
  }
  return v;
}

function pack_(v) {
  v = (v === null || v === undefined) ? "" : String(v);
  if (v.length <= BIG) return v;
  const h = Utilities.base64EncodeWebSafe(Utilities.computeDigest(Utilities.DigestAlgorithm.MD5, v, Utilities.Charset.UTF_8));
  const name = "studypro-" + h + ".txt";
  const it = DriveApp.getFilesByName(name);
  const f = it.hasNext() ? it.next() : DriveApp.createFile(name, v, MimeType.PLAIN_TEXT);
  return "drive:" + f.getId();
}

function pull_(ss) {
  const t = {};
  Object.keys(TABS).forEach(function (k) {
    const sh = ss.getSheetByName(TABS[k]);
    const v = sh.getDataRange().getValues();
    const h = v[0].map(function (x) { return String(x).trim(); });
    const idc = h.indexOf("id");
    if (idc < 0) throw new Error('Missing "id" column in ' + TABS[k]);
    const rows = [], ids = [];
    let fixed = false;
    for (let i = 1; i < v.length; i++) {
      const r = v[i];
      const empty = r.every(function (x) { return String(x).trim() === ""; });
      let id = String(r[idc]).trim();
      if (empty) { ids.push([""]); continue; }
      if (!id) { id = "r" + Utilities.getUuid().slice(0, 8); fixed = true; }
      ids.push([id]);
      const o = {};
      h.forEach(function (n, j) { if (n) o[n] = unpack_(r[j]); });
      o.id = id;
      rows.push(o);
    }
    if (fixed && ids.length) sh.getRange(2, idc + 1, ids.length, 1).setNumberFormat("@").setValues(ids);
    t[k] = rows;
  });
  return t;
}

function push_(ss, t) {
  Object.keys(TABS).forEach(function (k) {
    const sh = ss.getSheetByName(TABS[k]), c = COLS[k], rows = (t && t[k]) || [];
    sh.clearContents();
    header_(sh, c);
    if (rows.length) {
      const data = rows.map(function (r) { return c.map(function (n) { return pack_(r[n]); }); });
      const rg = sh.getRange(2, 1, data.length, c.length);
      rg.setNumberFormat("@");
      rg.setValues(data);
    }
  });
}
