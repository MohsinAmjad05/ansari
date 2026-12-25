const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const iso = d => d.toISOString().slice(0, 10), T = () => iso(new Date()), ago = n => { const d = new Date(); d.setDate(d.getDate() - n); return iso(d) };
const KEY = "ironpulse_v2";
const seed = () => ({
  plans: [{ id: 1, name: "Monthly", m: 1, price: 3000, feat: "Gym Access, Basic Training" }, { id: 2, name: "Quarterly", m: 3, price: 8000, feat: "Gym Access, Basic Training, PT Sessions" }, { id: 3, name: "Yearly", m: 12, price: 25000, feat: "Gym Access, All Classes, 2 PT Sessions" }],
  members: [["Ali Khan", "0300-1234567", 1, 10, "1998-05-12"], ["Sara Ahmed", "0301-7654321", 2, 40, "1999-03-21"], ["Usman Tariq", "0321-1112222", 3, 200, "1995-11-02"], ["Ayesha Malik", "0312-3334444", 1, 60, "2000-01-17"], ["Bilal Shah", "0309-6666666", 2, 20, "1997-08-30"]]
    .map((a, i) => ({ id: "M00" + (i + 1), name: a[0], phone: a[1], email: a[0].split(" ")[0].toLowerCase() + "@example.com", plan: a[2], join: ago(a[3]), dob: a[4], tr: ["T001", "", "T003", "T002", ""][i] })),
  pays: [["M001", 3000, "Cash", 8, "Paid"], ["M002", 8000, "Card", 38, "Paid"], ["M003", 25000, "Cash", 200, "Paid"], ["M004", 3000, "Bank", 60, "Pending"], ["M005", 8000, "Card", 20, "Paid"]].map((a, i) => ({ id: "P00" + (i + 1), mid: a[0], amt: a[1], method: a[2], date: ago(a[3]), st: a[4] })),
  trn: [["Amir Khan", "Strength Training", "0300-1111111"], ["Zain Ali", "Cardio", "0301-2222222"], ["Fahad Tariq", "Weight Loss", "0321-3333333"], ["Hassan Raza", "Yoga", "0309-4444444"]].map((a, i) => ({ id: "T00" + (i + 1), name: a[0], spec: a[1], phone: a[2], email: a[0].toLowerCase().replace(" ", ".") + "@example.com", joined: ago(60 + i * 25) })),
  schedule: [
    { day: "Monday", time: "08:00 AM - 10:00 AM", activity: "Strength Training", location: "Gym Floor" },
    { day: "Tuesday", time: "10:00 AM - 12:00 PM", activity: "Cardio Training", location: "Cardio Zone" },
    { day: "Wednesday", time: "08:00 AM - 10:00 AM", activity: "Weight Training", location: "Gym Floor" },
    { day: "Thursday", time: "04:00 PM - 06:00 PM", activity: "Personal Training", location: "Training Room" },
    { day: "Friday", time: "08:00 AM - 10:00 AM", activity: "Strength Training", location: "Gym Floor" },
    { day: "Saturday", time: "10:00 AM - 12:00 PM", activity: "Fitness Assessment", location: "Training Room" },
    { day: "Sunday", time: "Off", activity: "Rest Day", location: "-" }
  ],
  att: { [T()]: { M001: { in: "08:17 AM", st: "Present" }, M002: { in: "08:15 AM", st: "Present" }, M003: { in: "08:20 AM", st: "Present" }, M004: { in: "-", st: "Absent" }, M005: { in: "08:10 AM", st: "Present" } } },
  set: { gym: "Fitness Club", email: "info@fitnessclub.com", phone: "+92 300 1234567", notif: { expiry: true, pay: true, sms: false } },
  users: [{ u: "admin", p: "admin123", role: "Admin" }]
});
let D = JSON.parse(localStorage.getItem(KEY) || "null") || seed(); const save = () => localStorage.setItem(KEY, JSON.stringify(D));
const pl = id => D.plans.find(p => p.id == id) || { name: "-", m: 0, price: 0 };
const mem = id => D.members.find(m => m.id == id);
const expiry = m => { const d = new Date(m.join); d.setMonth(d.getMonth() + pl(m.plan).m); return iso(d) };
const status = m => expiry(m) >= T() ? "Active" : "Expired";
const tag = s => `<span class="tag ${s}">${s}</span>`;
const toast = t => { const e = $("#toast"); e.textContent = t; e.style.display = "block"; clearTimeout(e._t); e._t = setTimeout(() => e.style.display = "none", 2200) };
const money = n => "PKR " + Number(n).toLocaleString();
const nid = (pre, arr) => pre + String(Math.max(0, ...arr.map(x => +String(x.id).slice(1))) + 1).padStart(3, "0");

/* auth */
/* AUTHENTICATION */

let currentMember = null;
let currentRole = null;

function loginAdmin(u, p) {
  return D.users.find(
    x => x.u.trim().toLowerCase() === u.trim().toLowerCase()
      && x.p === p
      && x.role === "Admin"
  );
}

function loginMember(username, password) {
  const m = D.members.find(
    x => x.username &&
      x.username.toLowerCase() === username.trim().toLowerCase()
  );

  if (!m) return null;

  const memberPassword = m.password || "member123";

  if (password !== memberPassword) return null;

  return m;
}
function loginTrainer(identifier, password) {
  const trainer = D.trn.find(t =>
    (t.email && t.email.toLowerCase() === identifier.trim().toLowerCase()) ||
    t.id.toLowerCase() === identifier.trim().toLowerCase()
  );

  if (!trainer) return null;

  // Existing trainers ke liye default password
  const trainerPassword = trainer.password || "trainer123";

  if (password !== trainerPassword) return null;

  return trainer;
}

function startLogin(role, account = null) {
  currentRole = role;

  currentMember = role === "Member" ? account : null;

  $("#login").style.display = "none";
  $("#app").classList.add("on");

  $("#roleChip").textContent = "● " + role;

  $("#nav").style.display =
    role === "Admin" ? "flex" : "none";

  $(".brand").innerHTML =
    role === "Member"
      ? "<i>⚡</i>IronPulse Member"
      : role === "Trainer"
        ? "<i>⚡</i>IronPulse Trainer"
        : "<i>⚡</i>IronPulse Admin";

  sessionStorage.in = "1";
  sessionStorage.role = role;

  if (role === "Member" && account) {
    sessionStorage.memberId = account.id;
    renderMemberDashboard(account);
    go("memberHome");
  }

  else if (role === "Trainer" && account) {
    sessionStorage.trainerId = account.id;
    renderTrainerDashboard(account);
    go("trainerHome");
  }

  else {
    sessionStorage.removeItem("memberId");
    sessionStorage.removeItem("trainerId");
    go("dash");
  }
}

$("#lf").onsubmit = e => {
  e.preventDefault();

  const role = $("#loginRole").value;
  const username = $("#lu").value.trim();
  const password = $("#lp").value;

  if (role === "Admin") {
    const user = loginAdmin(username, password);

    if (!user) {
      return toast("Wrong Admin username or password");
    }

    startLogin("Admin");
  }

  else if (role === "Member") {
    const member = loginMember(username, password);

    if (!member) {
      return toast("Wrong Member username or password");
    }

    startLogin("Member", member);
  }

  else if (role === "Trainer") {
    const trainer = loginTrainer(username, password);

    if (!trainer) {
      return toast("Wrong Trainer email/ID or password");
    }

    startLogin("Trainer", trainer);
  }
};

$("#fp").onclick = e => {
  e.preventDefault();

  const role = $("#loginRole").value;

  if (role === "Member") {
    toast("Demo Member password: member123");
  } else {
    toast("Demo Admin login: admin / admin123");
  }
};

$("#out").onclick = () => {
  sessionStorage.clear();

  currentMember = null;
  currentRole = null;

  $("#app").classList.remove("on");
  $("#login").style.display = "grid";

  $("#nav").style.display = "flex";

  $(".brand").innerHTML = "<i>⚡</i>IronPulse";

  $("#loginRole").value = "Admin";
  $("#lu").value = "admin";
  $("#lp").value = "admin123";
};

/* modal */
let onSave = null;
function form(title, fields, vals, cb) {
  $("#mt2").textContent = title;
  $("#mfl").innerHTML = fields.map(f => `<label>${f.l}</label>` + (f.o ? `<select name="${f.k}">${f.o.map(o => `<option value="${o[0]}">${o[1]}</option>`).join("")}</select>` : `<input name="${f.k}" type="${f.t || "text"}" ${f.r === false ? "" : "required"}>`)).join("");
  fields.forEach(f => { const el = $("#mf").elements[f.k]; if (vals && vals[f.k] != null) el.value = vals[f.k] }); onSave = cb; $("#mod").classList.add("on")
}
$("#mf").onsubmit = e => { e.preventDefault(); const o = Object.fromEntries(new FormData($("#mf"))); $("#mod").classList.remove("on"); onSave(o); save(); R[cur()] && R[cur()]() };
$("#mc").onclick = () => $("#mod").classList.remove("on");
const cur = () => $(".page.on").id;
const confirmDel = (msg, fn) => { if (confirm(msg)) { fn(); save(); R[cur()](); toast("Deleted") } };

/* dashboard */
function bars(el, data) { const mx = Math.max(1, ...data.map(d => d[1])); el.innerHTML = `<div class="chart">${data.map(d => `<div style="height:${d[1] / mx * 100}%"><em>${d[1]}</em></div>`).join("")}</div><div class="lab">${data.map(d => `<span>${d[0]}</span>`).join("")}</div>` }
function months(n, fn) { const out = []; for (let i = n - 1; i >= 0; i--) { const d = new Date(); d.setDate(1); d.setMonth(d.getMonth() - i); const k = iso(d).slice(0, 7); out.push([d.toLocaleString("en", { month: "short" }), fn(k)]) } return out }
const COL = ["#f59e0b", "#3b82f6", "#22c55e", "#a855f7", "#ec4899", "#14b8a6"];
const av = n => { let h = 0; for (const c of n) h += c.charCodeAt(0); return `<span class="pa" style="background:${COL[h % 6]}">${n.split(" ").map(w => w[0]).join("").slice(0, 2)}</span>` };
const soon = m => status(m) == "Active" && (new Date(expiry(m)) - new Date(T())) / 864e5 <= 15;
const fmt = d => new Date(d).toLocaleDateString("en", { month: "short", day: "2-digit", year: "numeric" });
const fillSel = (el, opts) => { const v = el.value; el.innerHTML = opts.map(o => `<option value="${o[0]}">${o[1]}</option>`).join(""); if (v) el.value = v };
function rDash() {
  const asg = D.members.filter(m => m.tr).length;
  $("#ds").innerHTML = [["Total Members", D.members.length, "#f59e0b", "☺"], ["Active Trainers", D.trn.length, "#3b82f6", "♞"], ["Assigned Members", asg, "#22c55e", "⛓"], ["Unassigned", D.members.length - asg, "#a855f7", "○"]].map(x => `<div class="card stat"><i class="ic" style="color:${x[2]};background:${x[2]}22">${x[3]}</i><div><b>${x[1]}</b><span>${x[0]}</span></div></div>`).join("");
  const q = $("#dms").value.toLowerCase(), q2 = $("#dts").value.toLowerCase();
  $("#dmt").innerHTML = D.members.filter(m => (m.name + m.email + m.phone).toLowerCase().includes(q)).map(m => {
    const t = D.trn.find(x => x.id == m.tr), st = status(m), sn = st == "Active" && soon(m);
    return `<tr><td><b>${m.name}</b><td>${m.email}<td>${m.phone}<td>${t ? `<span class="tag Active">${t.name}</span>` : `<span class="tag nn">None</span>`}<td>${av(m.name)}<td><span class="tag ${sn ? "Soon" : st}">${sn ? "Expiring" : st}</span><td>${fmt(expiry(m))}<td>${fmt(m.join)}<td><button class="ib" title="Edit" onclick="editM('${m.id}')">✎</button><button class="ib" title="Delete" onclick="delM('${m.id}')">🗑</button></tr>`
  }).join("") || `<tr><td colspan=9>No members found. Try another search.</tr>`;
  $("#dtt").innerHTML = D.trn.filter(t => (t.name + t.email).toLowerCase().includes(q2)).map(t => `<tr><td><b>${t.name}</b><td>${av(t.name)}<td>${t.email || "-"}<td>${t.phone}<td>${fmt(t.joined || T())}<td><button class="ib" title="Edit" onclick="editT('${t.id}')">✎</button><button class="ib" title="Delete" onclick="delT('${t.id}')">🗑</button></tr>`).join("") || `<tr><td colspan=6>No trainers found.</tr>`;
  fillSel($("#asm"), D.members.map(m => [m.id, m.name])); fillSel($("#ast"), D.trn.map(t => [t.id, t.name]));
  const n = D.members.length || 1, ex = D.members.filter(m => status(m) == "Expired").length, sp = D.members.filter(m => status(m) == "Active" && soon(m)).length, ac = D.members.length - ex - sp;
  const row = (c, l, v) => `<div class="ov"><span><span style="color:${c}">●</span> ${l}</span><b>${v}</b></div>`;
  const pc = v => Math.round(v / n * 100);
  $("#ovw").innerHTML = row("#22c55e", "Active", ac) + row("#f59e0b", "Expiring Soon", sp) + row("#ef4444", "Expired", ex) + row("#6366f1", "Total Members", D.members.length) +
    `<div class="sb3"><i style="flex:${ac || .01};background:#22c55e"></i><i style="flex:${sp || .01};background:#f59e0b"></i><i style="flex:${ex || .01};background:#ef4444"></i></div><div class="pc"><span style="color:#22c55e">${pc(ac)}%</span><span style="color:#f59e0b">${pc(sp)}%</span><span style="color:#ef4444">${pc(ex)}%</span></div>`;
  const rv = D.plans.map((p, i) => { const ids = D.members.filter(m => m.plan == p.id).map(m => m.id); return { p, c: ids.length, v: D.pays.filter(y => y.st == "Paid" && ids.includes(y.mid)).reduce((a, y) => a + +y.amt, 0), col: ["#22c55e", "#f59e0b", "#6366f1", "#ec4899", "#14b8a6"][i % 5] } });
  const mx = Math.max(1, ...rv.map(r => r.v));
  $("#rvt").innerHTML = rv.map(r => `<div style="display:flex;justify-content:space-between"><span>${r.p.name} Plan</span><b>${money(r.v)}</b></div><small style="color:var(--mut)">${r.c} member${r.c == 1 ? "" : "s"}</small><div class="pb"><i style="width:${r.v / mx * 100}%;background:${r.col}"></i></div>`).join("") +
    `<div class="ov" style="flex-direction:column;align-items:center;margin:0"><b style="font-size:22px;color:#22c55e">${money(rv.reduce((a, r) => a + r.v, 0))}</b><small style="color:var(--mut)">TOTAL REVENUE</small></div>`
}
$("#asb").onclick = () => { const m = mem($("#asm").value), t = D.trn.find(x => x.id == $("#ast").value); if (!m || !t) return toast("Add a member and a trainer first"); m.tr = t.id; save(); rDash(); toast(`${t.name} assigned to ${m.name}`) };
/* members */
let mpage = 1; const PS = 5;
$("#ms").oninput = () => { mpage = 1; rMem() };
function rMem() {
  const q = $("#ms").value.toLowerCase(); const l = D.members.filter(m => (m.name + m.phone + m.id).toLowerCase().includes(q));
  const pages = Math.max(1, Math.ceil(l.length / PS)); mpage = Math.min(mpage, pages);
  $("#mt").innerHTML = l.slice((mpage - 1) * PS, mpage * PS).map(m => `<tr><td>${m.id}<td>${m.name}<td>${m.phone}<td>${pl(m.plan).name}<td>${tag(status(m))}<td><button class="btn o s" onclick="editM('${m.id}')">Edit</button><button class="btn o s" onclick="viewM('${m.id}')">View</button><button class="btn d s" onclick="delM('${m.id}')">Delete</button></tr>`).join("") || `<tr><td colspan=6>No members found. Try another search or add a member.</tr>`;
  $("#mp").innerHTML = `<button onclick="mpage=Math.max(1,mpage-1);rMem()">‹</button>` + Array.from({ length: pages }, (_, i) => `<button class="${i + 1 == mpage ? "on" : ""}" onclick="mpage=${i + 1};rMem()">${i + 1}</button>`).join("") + `<button onclick="mpage=Math.min(${pages},mpage+1);rMem()">›</button>`
}
const planOpts = () => D.plans.map(p => [p.id, `${p.name} - ${money(p.price)}`]);
const MF = () => [{ k: "name", l: "Full Name" }, { k: "phone", l: "Phone Number" }, { k: "email", l: "Email", t: "email" }, { k: "dob", l: "Date of Birth", t: "date" }, { k: "plan", l: "Membership Plan", o: planOpts() }];
function editM(id) { const m = mem(id); form("Edit member", MF(), m, o => { Object.assign(m, o, { plan: +o.plan }); toast("Member updated") }) }
function delM(id) { confirmDel("Delete this member?", () => { D.members = D.members.filter(m => m.id != id) }) }
function viewM(id) {
  const m = mem(id); const tot = D.pays.filter(p => p.mid == id && p.st == "Paid").reduce((s, p) => s + +p.amt, 0);
  let pres = 0, days = 0; const mo = T().slice(0, 7); for (const d in D.att) if (d.startsWith(mo)) { days++; if (D.att[d][id]?.st == "Present") pres++ }
  $("#pf").innerHTML = `<div class="prof"><div class="av">${m.name[0]}</div><div><h2>${m.name}</h2><p style="color:var(--mut);margin:4px 0">ID: ${m.id}</p>${tag(status(m))}</div><span style="flex:1"></span><button class="btn" onclick="editM('${id}')">✎ Edit</button></div>
 <div class="kv"><div><small>Phone</small>${m.phone}</div><div><small>Membership Plan</small>${pl(m.plan).name}</div><div><small>Email</small>${m.email}</div><div><small>Expiry Date</small>${expiry(m)}</div>
 <div><small>Date of Birth</small>${m.dob}</div><div><small>Total Payments</small>${money(tot)}</div><div><small>Join Date</small>${m.join}</div><div><small>Attendance (This Month)</small>${pres} / ${days}</div></div>
 <button class="btn o" style="margin-top:20px" data-p="members">← Back to members</button>`; go("prof")
}

/* registration */
function rReg() { $("#rpl").innerHTML = planOpts().map(o => `<option value="${o[0]}">${o[1]}</option>`).join("") }
$("#rf").onsubmit = e => { e.preventDefault(); const o = Object.fromEntries(new FormData($("#rf"))); D.members.push({ ...o, plan: +o.plan, id: nid("M", D.members), join: T(), password: o.password }); save(); $("#rf").reset(); toast("Member registered"); go("members") };
/* MEMBER SIGN UP */

$("#showSignup").onclick = e => {
  e.preventDefault();

  if ($("#loginRole").value === "Admin") {
    $("#loginRole").value = "Member";
  }

  $("#lf").style.display = "none";
  $("#signupForm").style.display = "block";

  $("#signupPlan").innerHTML = planOpts()
    .map(o => `<option value="${o[0]}">${o[1]}</option>`)
    .join("");
};

$("#showLogin").onclick = e => {
  e.preventDefault();

  $("#signupForm").style.display = "none";
  $("#lf").style.display = "block";
};

$("#signupForm").onsubmit = e => {
  e.preventDefault();

  const o = Object.fromEntries(
    new FormData($("#signupForm"))
  );

  if (o.password !== o.confirmPassword) {
    return toast("Passwords do not match");
  }

  const emailExists = D.members.some(
    m => m.email.toLowerCase() === o.email.toLowerCase()
  );

  if (emailExists) {
    return toast("This email is already registered");
  }

  const username = o.username.trim().toLowerCase();

  const usernameExists = D.members.some(
    m => m.username && m.username.toLowerCase() === username
  );

  if (usernameExists) {
    return toast("This username is already taken");
  }

  const newMember = {
    id: nid("M", D.members),
    name: o.name,
    username: username,
    phone: o.phone,
    email: o.email,
    dob: o.dob,
    plan: +o.plan,
    join: T(),
    password: o.password,
    tr: ""
  };

  D.members.push(newMember);

  save();

  $("#signupForm").reset();
  $("#signupForm").style.display = "none";
  $("#lf").style.display = "block";

  $("#loginRole").value = "Member";
  $("#lu").value = newMember.username;
  $("#lp").value = "";

  toast("Account created! Your Member ID is " + newMember.id);
};

/* plans */
function rPlans() { $("#pt").innerHTML = D.plans.map(p => `<tr><td>${p.name}<td>${p.m} Month${p.m > 1 ? "s" : ""}<td>${money(p.price)}<td>${p.feat}<td><button class="btn o s" onclick="editP(${p.id})">Edit</button><button class="btn d s" onclick="delP(${p.id})">Delete</button></tr>`).join("") }
const PF = [{ k: "name", l: "Plan Name" }, { k: "m", l: "Duration (months)", t: "number" }, { k: "price", l: "Price (PKR)", t: "number" }, { k: "feat", l: "Features" }];
$("#ap").onclick = () => form("Add plan", PF, null, o => { D.plans.push({ id: Date.now(), name: o.name, m: +o.m, price: +o.price, feat: o.feat }); toast("Plan added") });
function editP(id) { const p = D.plans.find(x => x.id == id); form("Edit plan", PF, p, o => { Object.assign(p, o, { m: +o.m, price: +o.price }); toast("Plan updated") }) }
function delP(id) { if (D.members.some(m => m.plan == id)) return toast("This plan has members. Move them first."); confirmDel("Delete this plan?", () => { D.plans = D.plans.filter(p => p.id != id) }) }

/* payments */
$("#ps").oninput = () => rPay();
function rPay() {
  const q = $("#ps").value.toLowerCase();
  $("#yt").innerHTML = D.pays.filter(p => (p.mid + (mem(p.mid)?.name || "")).toLowerCase().includes(q)).map(p => `<tr><td>${p.id}<td>${mem(p.mid)?.name || "-"}<td>${Number(p.amt).toLocaleString()}<td>${p.method}<td>${p.date}<td>${tag(p.st)}<td><button class="btn o s" onclick="viewP('${p.id}')">View</button>${p.st == "Pending" ? `<button class="btn s" onclick="paid('${p.id}')">Mark paid</button>` : ""}<button class="btn d s" onclick="delY('${p.id}')">Delete</button></tr>`).join("") || `<tr><td colspan=7>No payments found.</tr>`
}
$("#apy").onclick = () => form("Add payment", [{ k: "mid", l: "Member", o: D.members.map(m => [m.id, `${m.id} - ${m.name}`]) }, { k: "amt", l: "Amount (PKR)", t: "number" }, { k: "method", l: "Method", o: ["Cash", "Card", "Bank"].map(x => [x, x]) }, { k: "date", l: "Date", t: "date" }, { k: "st", l: "Status", o: ["Paid", "Pending"].map(x => [x, x]) }], { date: T(), amt: 3000 },
  o => { D.pays.unshift({ ...o, id: nid("P", D.pays) }); toast("Payment recorded") });
function viewP(id) { const p = D.pays.find(x => x.id == id); alert(`Payment ${p.id}\nMember: ${mem(p.mid)?.name}\nAmount: ${money(p.amt)}\nMethod: ${p.method}\nDate: ${p.date}\nStatus: ${p.st}`) }
function paid(id) { D.pays.find(x => x.id == id).st = "Paid"; save(); rPay(); toast("Marked as paid") }
function delY(id) { confirmDel("Delete this payment?", () => { D.pays = D.pays.filter(p => p.id != id) }) }

/* attendance */
$("#ad").value = T(); $("#ad").onchange = () => rAtt();
function rAtt() {
  const d = $("#ad").value || T(); const r = D.att[d] || {};
  $("#at").innerHTML = D.members.map(m => { const a = r[m.id]; return `<tr><td>${m.id}<td>${m.name}<td>${a?.in || "-"}<td>${tag(a ? a.st : "none").replace(">none<", ">Not marked<")}<td><button class="btn s" onclick="mark('${m.id}','Present')">Present</button> <button class="btn o s" onclick="mark('${m.id}','Absent')">Absent</button></tr>` }).join("")
}
function mark(id, st) { const d = $("#ad").value || T(); (D.att[d] = D.att[d] || {})[id] = { st, in: st == "Present" ? new Date().toLocaleTimeString("en", { hour: "2-digit", minute: "2-digit" }) : "-" }; save(); rAtt(); toast(`${mem(id).name} marked ${st.toLowerCase()}`) }
$("#ma").onclick = () => form("Mark attendance", [{ k: "mid", l: "Member", o: D.members.map(m => [m.id, `${m.id} - ${m.name}`]) }, { k: "st", l: "Status", o: ["Present", "Absent"].map(x => [x, x]) }], null, o => mark(o.mid, o.st));

/* trainers */
function rTrn() { $("#tt").innerHTML = D.trn.map(t => `<tr><td>${t.id}<td>${t.name}<td>${t.spec}<td>${t.phone}<td><button class="btn o s" onclick="editT('${t.id}')">Edit</button><button class="btn d s" onclick="delT('${t.id}')">Delete</button></tr>`).join("") }
const TF = [
  { k: "name", l: "Name" },
  { k: "email", l: "Email", t: "email" },
  { k: "spec", l: "Speciality" },
  { k: "phone", l: "Phone" },
  { k: "password", l: "Login Password", t: "password" }
];
$("#atr").onclick = () => form(
  "Add trainer",
  TF,
  null,
  o => {
    D.trn.push({
      ...o,
      id: nid("T", D.trn),
      joined: T()
    });

    toast("Trainer added");
  }
);
function editT(id) { const t = D.trn.find(x => x.id == id); form("Edit trainer", TF, t, o => { Object.assign(t, o); toast("Trainer updated") }) }
function delT(id) { confirmDel("Delete this trainer?", () => { D.trn = D.trn.filter(t => t.id != id); D.members.forEach(m => { if (m.tr == id) m.tr = "" }) }) }

/* reports */
function rRep() {
  const n = +$("#rr").value, from = ago(n), type = $("#rt").value; let s, ch;
  if (type == "Membership Report") { const nm = D.members.filter(m => m.join >= from).length; s = [["Total Members", D.members.length], ["Active Members", D.members.filter(m => status(m) == "Active").length], ["Expired Members", D.members.filter(m => status(m) == "Expired").length], ["New This Period", nm]]; ch = months(6, k => D.members.filter(m => m.join.slice(0, 7) == k).length) }
  else if (type == "Payment Report") { const l = D.pays.filter(p => p.date >= from); const sm = st => l.filter(p => p.st == st).reduce((a, p) => a + +p.amt, 0); s = [["Payments", l.length], ["Collected", money(sm("Paid"))], ["Pending", money(sm("Pending"))], ["Avg. payment", money(l.length ? Math.round((sm("Paid") + sm("Pending")) / l.length) : 0)]]; ch = months(6, k => D.pays.filter(p => p.st == "Paid" && p.date.slice(0, 7) == k).reduce((a, p) => a + +p.amt, 0) / 1000 | 0) }
  else { let pr = 0, ab = 0; for (const d in D.att) if (d >= from) for (const m in D.att[d]) D.att[d][m].st == "Present" ? pr++ : ab++; s = [["Days recorded", Object.keys(D.att).filter(d => d >= from).length], ["Present", pr], ["Absent", ab], ["Rate", pr + ab ? Math.round(pr / (pr + ab) * 100) + "%" : "-"]]; ch = months(6, k => Object.keys(D.att).filter(d => d.slice(0, 7) == k).reduce((a, d) => a + Object.values(D.att[d]).filter(x => x.st == "Present").length, 0)) }
  $("#rs").innerHTML = s.map(x => `<div class="card stat"><span>${x[0]}</span><b>${x[1]}</b></div>`).join("");
  $("#rct").textContent = type == "Payment Report" ? "Collected per month (PKR thousands)" : type == "Membership Report" ? "New members per month" : "Check-ins per month"; bars($("#rch"), ch)
}
$("#gr").onclick = () => { rRep(); toast("Report generated") }; $("#pr").onclick = () => print();

/* settings */
let stab = "General";
function rSet() {
  $("#sn").innerHTML = ["General", "Users", "Notifications", "Database", "Backup"].map(t => `<a class="${t == stab ? "on" : ""}" onclick="stab='${t}';rSet()">${t}</a>`).join(""); const s = D.set; let h = "";
  if (stab == "General") h = `<h3>General Settings</h3><form id="sf"><label>Gym Name</label><input name="gym" value="${s.gym}" required><label>Email</label><input name="email" type="email" value="${s.email}"><label>Phone</label><input name="phone" value="${s.phone}"><button class="btn" style="margin-top:16px">Save Changes</button></form>`;
  if (stab == "Users") h = `<h3>Users</h3><table style="margin:10px 0"><tr><th>Username<th>Role<th></tr>${D.users.map((u, i) => `<tr><td>${u.u}<td>${u.role}<td>${i ? `<button class="btn d s" onclick="D.users.splice(${i},1);save();rSet()">Remove</button>` : ""}</tr>`).join("")}</table><button class="btn" onclick="addU()">+ Add User</button>`;
  if (stab == "Notifications") h = `<h3>Notifications</h3>` + [["expiry", "Remind members before plan expiry"], ["pay", "Alert me on pending payments"], ["sms", "Send SMS receipts"]].map(n => `<label style="display:flex;gap:10px;align-items:center;font-size:14px;color:var(--ink)"><input type="checkbox" style="width:auto" ${s.notif[n[0]] ? "checked" : ""} onchange="D.notif=0;D.set.notif['${n[0]}']=this.checked;save();toast('Saved')"> ${n[1]}</label>`).join("");
  if (stab == "Database") h = `<h3>Database</h3><p style="margin:10px 0;color:var(--mut)">${D.members.length} members, ${D.plans.length} plans, ${D.pays.length} payments, ${D.trn.length} trainers stored in this browser.</p><button class="btn d" onclick="if(confirm('Reset all data to demo data?')){D=seed();save();rSet();toast('Data reset')}">Reset to demo data</button>`;
  if (stab == "Backup") h = `<h3>Backup</h3><p style="margin:10px 0;color:var(--mut)">Download all data as a file, or restore from one.</p><button class="btn" onclick="bk()">Download backup</button> <label class="btn o" style="display:inline-block;margin:0;color:var(--ink)">Restore backup<input type="file" accept=".json" hidden onchange="rs(this)"></label>`;
  $("#sb").innerHTML = h; const f = $("#sf"); if (f) f.onsubmit = e => { e.preventDefault(); Object.assign(D.set, Object.fromEntries(new FormData(f))); save(); $("#gn").textContent = D.set.gym; toast("Settings saved") }
}
function addU() { form("Add user", [{ k: "u", l: "Username" }, { k: "p", l: "Password" }, { k: "role", l: "Role", o: [["Admin", "Admin"], ["Staff", "Staff"]] }], null, o => D.users.push(o)) }
function bk() { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([JSON.stringify(D)], { type: "application/json" })); a.download = "gym-backup-" + T() + ".json"; a.click() }
function rs(i) { const r = new FileReader(); r.onload = () => { try { D = JSON.parse(r.result); save(); toast("Backup restored"); rSet() } catch { toast("That file is not a valid backup") } }; r.readAsText(i.files[0]) }


/* Navigation, rendering and member portal */
const PAGE_TITLES = {
  dash: "Dashboard",
  members: "Members",
  reg: "New Member",
  plans: "Plans",
  pay: "Payments",
  att: "Attendance",
  trn: "Trainers",
  rep: "Reports",
  set: "Settings",
  prof: "Member Profile",
  memberHome: "Member Dashboard",
  trainerHome: "Trainer Dashboard"
};
const R = {
  dash: rDash, members: rMem, reg: rReg, plans: rPlans, pay: rPay,
  att: rAtt, trn: rTrn, rep: rRep, set: rSet
};

function go(page) {
  if (currentRole === "Member" && page !== "memberHome") {
    page = "memberHome";
  }

  if (currentRole === "Trainer" && page !== "trainerHome") {
    page = "trainerHome";
  }
  $$(".page").forEach(el => el.classList.toggle("on", el.id === page));
  $("#ttl").textContent = PAGE_TITLES[page] || page;
  $$("#nav a").forEach(a => a.classList.toggle("on", a.dataset.p === page));
  if (R[page]) R[page]();
  if (page === "memberHome" && currentMember) renderMemberDashboard(currentMember);
  if (page === "trainerHome" && currentRole === "Trainer") {
    const trainer = D.trn.find(
      t => t.id === sessionStorage.trainerId
    );

    if (trainer) renderTrainerDashboard(trainer);
  }
  if (page === "prof") { }

  window.scrollTo?.(0, 0);
}

$$("#nav a").forEach(a => a.addEventListener("click", () => go(a.dataset.p)));
$$("[data-p]").forEach(a => {
  if (!a.closest("#nav")) a.addEventListener("click", () => go(a.dataset.p));
});

function renderMemberDashboard(m) {
  const member = mem(m.id);
  if (!member) return toast("Member record not found");
  currentMember = member;
  const plan = pl(member.plan);
  const payRows = D.pays.filter(p => p.mid === member.id);
  const attRows = Object.entries(D.att)
    .filter(([date, records]) => records[member.id])
    .sort((a, b) => b[0].localeCompare(a[0]));
  const paidTotal = payRows.filter(p => p.st === "Paid").reduce((sum, p) => sum + Number(p.amt), 0);
  const presentTotal = attRows.filter(([, rec]) => rec[member.id].st === "Present").length;
  $("#memberStats").innerHTML = [
    ["Membership", status(member)], ["Plan", plan.name],
    ["Payments Made", money(paidTotal)], ["Attendance", presentTotal + " visits"]
  ].map(([label, value]) => `<div class="card stat"><div><span>${label}</span><b style="font-size:20px">${value}</b></div></div>`).join("");
  $("#memberProfile").innerHTML = [
    ["Member ID", member.id], ["Full Name", member.name], ["Phone", member.phone],
    ["Email", member.email || "-"], ["Date of Birth", member.dob || "-"], ["Joined", member.join || "-"]
  ].map(([label, value]) => `<div><small>${label}</small><b>${value}</b></div>`).join("");
  $("#memberPlan").innerHTML = `<div class="ov"><span>Plan</span><b>${plan.name}</b></div>
        <div class="ov"><span>Duration</span><b>${plan.m} month(s)</b></div>
        <div class="ov"><span>Price</span><b>${money(plan.price)}</b></div>
        <div class="ov"><span>Status</span><b>${status(member)}</b></div>
        <div class="ov"><span>Valid until</span><b>${fmt(expiry(member))}</b></div>
        <p style="color:var(--mut);margin-top:10px">${plan.feat || ""}</p>`;
  $("#memberPayments").innerHTML = payRows.length ? payRows.map(p =>
    `<tr><td>${p.id}</td><td>${money(p.amt)}</td><td>${p.method}</td><td>${p.date}</td><td>${tag(p.st)}</td></tr>`
  ).join("") : `<tr><td colspan="5">No payment records.</td></tr>`;
  $("#memberAttendance").innerHTML = attRows.length ? attRows.map(([date, records]) => {
    const rec = records[member.id];
    return `<tr><td>${date}</td><td>${rec.in || "-"}</td><td>${tag(rec.st)}</td></tr>`;
  }).join("") : `<tr><td colspan="3">No attendance records.</td></tr>`;
}
$("#trainerAttendanceForm").onsubmit = e => {
  e.preventDefault();

  const memberId = $("#trainerAttendanceMember").value;
  const date = $("#trainerAttendanceDate").value;
  const time = $("#trainerAttendanceTime").value;
  const status = $("#trainerAttendanceStatus").value;

  if (!memberId || !date || !time) {
    return toast("Please complete all attendance fields");
  }

  const trainer = D.trn.find(
    t => t.id === sessionStorage.trainerId
  );

  const member = D.members.find(
    m => m.id === memberId && m.tr === trainer?.id
  );

  if (!member) {
    return toast("Please select your assigned member");
  }

  D.att[date] = D.att[date] || {};

  D.att[date][memberId] = {
    in: status === "Present" ? time : "-",
    st: status
  };

  save();

  renderTrainerDashboard(trainer);

  toast("Attendance saved successfully");
};
$("#trainerProfileForm").onsubmit = e => {
  e.preventDefault();

  const trainer = D.trn.find(
    t => t.id === sessionStorage.trainerId
  );

  if (!trainer) {
    return toast("Trainer record not found");
  }

  trainer.name = $("#trainerProfileName").value.trim();
  trainer.email = $("#trainerProfileEmail").value.trim();
  trainer.phone = $("#trainerProfilePhone").value.trim();
  trainer.spec = $("#trainerProfileSpec").value.trim();

  save();

  renderTrainerDashboard(trainer);

  toast("Profile updated successfully");
};
function renderTrainerDashboard(t) {
  const trainer = D.trn.find(x => x.id === t.id);

  if (!trainer) {
    return toast("Trainer record not found");
  }

  const assignedMembers = D.members.filter(
    m => m.tr === trainer.id
  );

  const presentCount = assignedMembers.reduce((total, member) => {
    return total + Object.values(D.att).filter(day =>
      day[member.id]?.st === "Present"
    ).length;
  }, 0);

  $("#trainerStats").innerHTML = [
    ["Assigned Members", assignedMembers.length],
    ["Speciality", trainer.spec || "-"],
    ["Attendance Visits", presentCount],
    ["Trainer ID", trainer.id]
  ].map(([label, value]) => `
    <div class="card stat">
      <div>
        <span>${label}</span>
        <b style="font-size:20px">${value}</b>
      </div>
    </div>
  `).join("");

  $("#trainerProfile").innerHTML = [
    ["Trainer ID", trainer.id],
    ["Full Name", trainer.name],
    ["Email", trainer.email || "-"],
    ["Phone", trainer.phone || "-"],
    ["Joined", trainer.joined || "-"]
  ].map(([label, value]) => `
    <div>
      <small>${label}</small>
      <b>${value}</b>
    </div>
  `).join("");

  $("#trainerSpeciality").innerHTML = `
    <div class="ov">
      <span>Speciality</span>
      <b>${trainer.spec || "-"}</b>
    </div>
    <div class="ov">
      <span>Assigned Members</span>
      <b>${assignedMembers.length}</b>
    </div>
  `;

  $("#trainerMembers").innerHTML = assignedMembers.length
    ? assignedMembers.map(member => `
      <tr>
        <td>${member.id}</td>
        <td>${member.name}</td>
        <td>${member.phone}</td>
        <td>${pl(member.plan).name}</td>
        <td>${tag(status(member))}</td>
      </tr>
    `).join("")
    : `<tr><td colspan="5">No members assigned to you.</td></tr>`;

  const attendanceRows = [];

  for (const date in D.att) {
    for (const member of assignedMembers) {
      const record = D.att[date][member.id];

      if (record) {
        attendanceRows.push({
          date,
          name: member.name,
          checkIn: record.in || "-",
          status: record.st
        });
      }
    }
  }

  attendanceRows.sort((a, b) => b.date.localeCompare(a.date));

  $("#trainerAttendance").innerHTML = attendanceRows.length
    ? attendanceRows.map(record => `
      <tr>
        <td>${record.date}</td>
        <td>${record.name}</td>
        <td>${record.checkIn}</td>
        <td>${tag(record.status)}</td>
      </tr>
    `).join("")
    : `<tr><td colspan="4">No attendance records found.</td></tr>`;
  const memberSelect = $("#trainerAttendanceMember");

  memberSelect.innerHTML = assignedMembers
    .map(member =>
      `<option value="${member.id}">
      ${member.id} - ${member.name}
    </option>`
    )
    .join("");

  $("#trainerAttendanceDate").value = T();

  $("#trainerAttendanceTime").value =
    new Date().toTimeString().slice(0, 5);
}

/* Initial app setup */
$("#gn").textContent = D.set?.gym || "IronPulse Gym";
function initializeApp() {
  rDash(); rMem(); rReg(); rPlans(); rPay(); rAtt(); rTrn(); rRep(); rSet();
}
initializeApp();

if (sessionStorage.in) {
  const restoredRole = sessionStorage.role || "Admin";
  if (restoredRole === "Member" && sessionStorage.memberId) {
    const restoredMember = mem(sessionStorage.memberId);
    if (restoredMember) startLogin("Member", restoredMember);
    else { sessionStorage.clear(); $("#login").style.display = "grid"; }
  } else {
    startLogin("Admin");
  }
  // Weekly Schedule
  const schedule = D.schedule || [];

  $("#trainerSchedule").innerHTML = schedule.length
    ? schedule.map(item => `
      <tr>
        <td>${item.day}</td>
        <td>${item.time}</td>
        <td>${item.activity}</td>
        <td>${item.location}</td>
      </tr>
    `).join("")
    : `<tr><td colspan="4">No schedule available.</td></tr>`;

  // Profile fields
  $("#trainerProfileName").value = trainer.name || "";
  $("#trainerProfileEmail").value = trainer.email || "";
  $("#trainerProfilePhone").value = trainer.phone || "";
  $("#trainerProfileSpec").value = trainer.spec || "";
}
