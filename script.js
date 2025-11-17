// Local Database Structure
let attendanceDB = JSON.parse(localStorage.getItem("attendanceDB")) || {
    students: [],
    attendance: []
};
// Save Student Function
function saveStudent(name, roll, urn) {
    attendanceDB.students.push({
        name: name,
        roll: roll,
        urn: urn
    });

    localStorage.setItem("attendanceDB", JSON.stringify(attendanceDB));
}
// Save Attendance Function
function saveAttendance(roll, status) {
    const today = new Date().toLocaleDateString();

    attendanceDB.attendance.push({
        roll: roll,
        status: status,
        date: today
    });

    localStorage.setItem("attendanceDB", JSON.stringify(attendanceDB));
}
// Get Attendance Function
function getAttendance() {
    return attendanceDB.attendance;
}
// Connect Add Student Form to Backend
function addStudent() {
    const name = document.getElementById("studentName").value;
    const roll = document.getElementById("studentRoll").value;
    const urn = document.getElementById("studentURN").value;

    if (name === "" || roll === "" || urn === "") {
        alert("Please fill all fields!");
        return;
    }

    saveStudent(name, roll, urn);
    alert("Student Added Successfully!");

    document.getElementById("studentName").value = "";
    document.getElementById("studentRoll").value = "";
    document.getElementById("studentURN").value = "";
}// Connect Mark Attendance Form to Backend
function markAttendance() {
    const roll = document.getElementById("attRoll").value;
    const status = document.getElementById("attStatus").value;

    if (roll === "" || status === "") {
        alert("Please select roll and status!");
        return;
    }

    saveAttendance(roll, status);
    alert("Attendance Marked!");

    document.getElementById("attRoll").value = "";
    document.getElementById("attStatus").value = "";
}
// Show Attendance Table
function showAttendance() {
    const tableBody = document.getElementById("attendanceTableBody");
    const data = getAttendance();

    tableBody.innerHTML = ""; // Clear old data

    data.forEach(record => {
        const row = document.createElement("tr");

        row.innerHTML = `
            <td>${record.roll}</td>
            <td>${record.status}</td>
            <td>${record.date}</td>
        `;

        tableBody.appendChild(row);
    });
}
function filterPresent() {
    const tableBody = document.getElementById("attendanceTableBody");
    const data = attendanceDB.attendance.filter(record => record.status === "Present");

    tableBody.innerHTML = "";

    data.forEach(record => {
        const row = document.createElement("tr");
        row.innerHTML = `
            <td>${record.roll}</td>
            <td>${record.status}</td>
            <td>${record.date}</td>
        `;
        tableBody.appendChild(row);
    });
}
function filterAbsent() {
    const tableBody = document.getElementById("attendanceTableBody");
    const data = attendanceDB.attendance.filter(record => record.status === "Absent");

    tableBody.innerHTML = "";

    data.forEach(record => {
        const row = document.createElement("tr");
        row.innerHTML = `
            <td>${record.roll}</td>
            <td>${record.status}</td>
            <td>${record.date}</td>
        `;
        tableBody.appendChild(row);
    });
}
function filterToday() {
    const today = new Date().toLocaleDateString();
    const tableBody = document.getElementById("attendanceTableBody");

    const data = attendanceDB.attendance.filter(record => record.date === today);

    tableBody.innerHTML = "";

    data.forEach(record => {
        const row = document.createElement("tr");
        row.innerHTML = `
            <td>${record.roll}</td>
            <td>${record.status}</td>
            <td>${record.date}</td>
        `;
        tableBody.appendChild(row);
    });
}
// Export Attendance to Excel
function exportToExcel() {
    const data = attendanceDB.attendance;

    if (data.length === 0) {
        alert("No attendance data to export!");
        return;
    }

    let csvContent = "Roll,Status,Date\n";

    data.forEach(record => {
        csvContent += `${record.roll},${record.status},${record.date}\n`;
    });

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);

    link.setAttribute("href", url);
    link.setAttribute("download", "Attendance_Report.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}
/***********************
 CampusFlow - script.js
 Features:
 - Admin (1234) & Teacher (5678)
 - Add / Delete student (Admin)
 - Mark attendance (Teacher)
 - Date-wise attendance history
 - Save & auto-load from localStorage
 - Exports: summary CSV & full history CSV
*************************/

const STORAGE_KEY = "campusflow_data_v1";
let state = { role: null, students: [] };

/* ---------- util ---------- */
function todayYMD(dateObj = new Date()) {
  const d = new Date(dateObj);
  return d.toISOString().slice(0,10); // YYYY-MM-DD
}
function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}
function loadState() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return;
  try {
    state = JSON.parse(raw);
  } catch(e) { console.error(e); }
}

/* ---------- login / role ---------- */
function login(){
  const pin = document.getElementById("pinInput").value.trim();
  const msg = document.getElementById("loginMsg");
  msg.innerText = "";
  if (pin === "1234") state.role = "admin";
  else if (pin === "5678") state.role = "teacher";
  else { msg.innerText = "Wrong PIN"; return; }

  // show app
  document.getElementById("loginPage").classList.add("hidden");
  document.getElementById("app").classList.remove("hidden");
  document.getElementById("roleBadge").innerText = state.role.toUpperCase();
  // adjust nav permissions
  document.getElementById("navAddBtn").style.display = (state.role === "admin") ? "inline-block" : "none";
  // load data
  loadState();
  renderAll();
}

/* ---------- demo data helper ---------- */
function loadDemo(){
  // quick sample dataset
  state.students = [
    { urn: "2023001", name: "Aisha Sharma", cls: "IT-2A", attendanceRecords: [
        {date: todayYMD(), status:"Present"},
        {date: todayYMD(), status:"Present"}
    ]},
    { urn: "2023002", name: "Ravi Kumar", cls: "IT-2A", attendanceRecords: [
        {date: todayYMD(), status:"Absent"}]},
    { urn: "2023003", name: "Shanvi Bajpai", cls: "IT-2A", attendanceRecords: [] }
  ];
  saveState();
  alert("Demo data loaded. Login now as Admin (1234) or Teacher (5678).");
}

/* ---------- students management ---------- */
function addStudent(){
  const urn = document.getElementById("addUrn").value.trim();
  const name = document.getElementById("addName").value.trim();
  const cls = document.getElementById("addClass").value.trim();
  if (!urn || !name) { alert("URN and Name required"); return; }
  // prevent duplicate URN
  if (state.students.some(s=>s.urn === urn)) { alert("URN already exists"); return; }
  state.students.push({ urn, name, cls, attendanceRecords: [] });
  saveState(); renderAll();
  document.getElementById("addMsg").innerText = "Added " + name;
  setTimeout(()=>document.getElementById("addMsg").innerText="",2000);
  document.getElementById("addUrn").value=""; document.getElementById("addName").value="";
}

/* ---------- render functions ---------- */
function calcPercent(student){
  const rec = student.attendanceRecords || [];
  if (!rec.length) return 0;
  const present = rec.filter(r=>r.status==="Present").length;
  return Math.round((present / rec.length) * 100);
}

function renderAll(){
  renderTable();
  renderAttendanceSelect();
  renderRecent();
}

/* students table */
function renderTable(){
  const tbody = document.querySelector("#studentsTable tbody");
  tbody.innerHTML = "";
  const q = document.getElementById("searchBox").value.trim().toLowerCase();
  const sort = document.getElementById("sortSelect").value;
  let arr = [...state.students];

  if (q){
    arr = arr.filter(s => s.name.toLowerCase().includes(q) || s.urn.endsWith(q) || s.urn.includes(q));
  }
  if (sort === "name") arr.sort((a,b)=>a.name.localeCompare(b.name));
  else if (sort === "urn") arr.sort((a,b)=>a.urn.localeCompare(b.urn));
  else if (sort === "perc") arr.sort((a,b)=>calcPercent(b)-calcPercent(a));

  arr.forEach(s=>{
    const perc = calcPercent(s);
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${s.urn}</td>
      <td>${s.name}</td>
      <td>${s.cls || ""}</td>
      <td>${perc}%</td>
      <td class="tableActions">
        <button class="smallbtn" onclick="viewHistory('${s.urn}')">History</button>
        ${state.role==='admin' ? `<button class="smallbtn danger" onclick="deleteStudent('${s.urn}')">Delete</button>` : ""}
      </td>
    `;
    tbody.appendChild(tr);
  });
}

/* attendance dropdown */
function renderAttendanceSelect(){
  const sel = document.getElementById("attendanceSelect");
  sel.innerHTML = "";
  state.students.forEach(s=>{
    const opt = document.createElement("option");
    opt.value = s.urn;
    opt.text = `${s.urn} • ${s.name}`;
    sel.appendChild(opt);
  });
  // default date = today
  document.getElementById("attendanceDate").value = todayYMD();
}

/* recent records list */
function renderRecent(){
  const ul = document.getElementById("recentList");
  ul.innerHTML = "";
  const recs = [];
  state.students.forEach(s=>{
    (s.attendanceRecords||[]).slice(-3).forEach(r=>{
      recs.push({urn:s.urn,name:s.name,date:r.date,status:r.status});
    });
  });
  // sort by date desc
  recs.sort((a,b)=>b.date.localeCompare(a.date));
  recs.slice(0,10).forEach(r=>{
    const li = document.createElement("li");
    li.innerText = `${r.date} • ${r.urn} • ${r.name} → ${r.status}`;
    ul.appendChild(li);
  });
}

/* ---------- attendance actions ---------- */
function markPresent(){
  markAttendanceByStatus("Present");
}
function markAbsent(){
  markAttendanceByStatus("Absent");
}

function markAttendanceByStatus(status){
  if (!state.role) { alert("Login required"); return; }
  // teacher or admin allowed but teacher is intended
  const urn = document.getElementById("attendanceSelect").value;
  const date = document.getElementById("attendanceDate").value || todayYMD();
  const student = state.students.find(s=>s.urn===urn);
  if (!student) { alert("Student not found"); return; }
  // check duplicate for same date
  student.attendanceRecords = student.attendanceRecords || [];
  const exists = student.attendanceRecords.find(r=>r.date === date);
  if (exists) {
    if (!confirm("Record for this date exists. Overwrite?")) return;
    exists.status = status;
  } else {
    student.attendanceRecords.push({date, status});
  }
  saveState(); renderAll();
  alert(`Marked ${student.name} as ${status} on ${date}`);
}

/* ---------- view history ---------- */
function viewHistory(urn){
  const student = state.students.find(s=>s.urn===urn);
  if (!student) return alert("Not found");
  document.getElementById("pageView").classList.add("hidden");
  document.getElementById("pageAttendance").classList.add("hidden");
  document.getElementById("pageAdd").classList.add("hidden");
  const hist = document.getElementById("pageHistory");
  hist.classList.remove("hidden");
  document.getElementById("historyHeader").innerText = `${student.urn} • ${student.name}`;
  const tbody = document.querySelector("#historyTable tbody");
  tbody.innerHTML = "";
  (student.attendanceRecords||[]).sort((a,b)=>b.date.localeCompare(a.date)).forEach(r=>{
    const tr = document.createElement("tr");
    tr.innerHTML = `<td>${r.date}</td><td>${r.status}</td>`;
    tbody.appendChild(tr);
  });
}

/* ---------- delete student ---------- */
function deleteStudent(urn){
  if (!confirm("Delete student? This cannot be undone")) return;
  state.students = state.students.filter(s=>s.urn !== urn);
  saveState(); renderAll();
}

/* ---------- exports ---------- */
function exportSummary(){
  let rows = [["URN","Name","Class","Attendance%","Present","Total"]];
  state.students.forEach(s=>{
    const total = (s.attendanceRecords||[]).length;
    const present = (s.attendanceRecords||[]).filter(r=>r.status==="Present").length;
    const perc = total ? Math.round((present/total)*100) : 0;
    rows.push([s.urn, s.name, s.cls||"", String(perc), String(present), String(total)]);
  });
  downloadCSV(rows, "campusflow_summary.csv");
}

function exportFullHistory(){
  let rows = [["URN","Name","Date","Status"]];
  state.students.forEach(s=>{
    (s.attendanceRecords||[]).forEach(r=>{
      rows.push([s.urn, s.name, r.date, r.status]);
    });
  });
  downloadCSV(rows, "campusflow_full_history.csv");
}

function downloadCSV(rows, filename){
  const csv = rows.map(r => r.map(cell => `"${String(cell).replace(/\"/g,'""')}"`).join(",")).join("\n");
  const blob = new Blob([csv], {type: "text/csv;charset=utf-8;"});
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = filename;
  link.click();
}

/* ---------- page switching ---------- */
function showPage(id){
  document.querySelectorAll(".page").forEach(p=>p.classList.add("hidden"));
  document.getElementById(id).classList.remove("hidden");
}

/* ---------- boot ---------- */
(function boot(){
  loadState();
  // show login page by default
  document.getElementById("loginPage").classList.remove("hidden");
  document.getElementById("app").classList.add("hidden");
  // default show view page
  showPage("pageView");
  renderAll();
})();
// ========== ADD STUDENT + DISPLAY ========== //

const studentForm = document.getElementById("studentForm");
const studentTableBody = document.querySelector("#studentTable tbody");

// Local Storage se old data load
let students = JSON.parse(localStorage.getItem("students")) || [];

// Table me students show karne ka function
function loadStudents() {
    studentTableBody.innerHTML = "";
    students.forEach(student => {
        const row = document.createElement("tr");
        row.innerHTML = `
            <td>${student.name}</td>
            <td>${student.urn}</td>
            <td>${student.dept}</td>
        `;
        studentTableBody.appendChild(row);
    });
}

// Form submit → Student add
studentForm.addEventListener("submit", function (e) {
    e.preventDefault();

    const name = document.getElementById("studentName").value;
    const urn = document.getElementById("studentURN").value;
    const dept = document.getElementById("studentDept").value;

    const newStudent = { name, urn, dept };

    students.push(newStudent);

    // Save to local storageg
    localStorage.setItem("students", JSON.stringify(students));

    loadStudents(); // Refresh table

    studentForm.reset();
});

// Page load par table update
loadStudents();