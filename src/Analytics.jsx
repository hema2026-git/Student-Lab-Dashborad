import { useEffect, useState } from "react";

import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Tooltip,
  Legend,
  Title,
} from "chart.js";

import { Bar, Doughnut } from "react-chartjs-2";
import "./Analytics.css";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Tooltip,
  Legend,
  Title
);

// Escape HTML characters before adding data to a downloadable report
const escapeHtml = (value) => {
  return String(value ?? "").replace(/[&<>"']/g, (character) => {
    const entities = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };

    return entities[character];
  });
};

// Prepare CSV values safely
const escapeCSV = (value) => {
  const text = String(value ?? "");
  return `"${text.replace(/"/g, '""')}"`;
};

function Analytics() {
  const [students, setStudents] = useState([]);

  const [department, setDepartment] = useState("All");
  const [status, setStatus] = useState("All");

  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch filtered student data from FastAPI
  useEffect(() => {
    const fetchStudents = async () => {
      if (dateFrom && dateTo && dateFrom > dateTo) {
        setError("From date cannot be later than To date.");
        setStudents([]);
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError("");

        const params = new URLSearchParams({
          department,
          status,
        });

        if (dateFrom) {
          params.append("date_from", dateFrom);
        }

        if (dateTo) {
          params.append("date_to", dateTo);
        }

        const response = await fetch(
          `http://127.0.0.1:8000/students/filter?${params}`
        );

        if (!response.ok) {
          throw new Error("Unable to fetch student data");
        }

        const data = await response.json();
        setStudents(data);
      } catch (err) {
        setError(err.message);
        setStudents([]);
      } finally {
        setLoading(false);
      }
    };

    fetchStudents();
  }, [department, status, dateFrom, dateTo]);

  // Student statistics
  const total = students.length;

  const active = students.filter(
    (student) => student.status === "Active"
  ).length;

  const inactive = students.filter(
    (student) => student.status === "Inactive"
  ).length;

  // Department-wise distribution
  const departmentNames = [
    ...new Set(students.map((student) => student.department)),
  ];

  const departmentCounts = departmentNames.map(
    (dept) =>
      students.filter((student) => student.department === dept).length
  );

  // Department chart data
  const departmentChart = {
    labels: departmentNames,
    datasets: [
      {
        label: "Number of Students",
        data: departmentCounts,
        backgroundColor: [
          "#3B82F6",
          "#8B5CF6",
          "#06B6D4",
          "#F59E0B",
          "#10B981",
        ],
        borderRadius: 7,
      },
    ],
  };

  // Active and inactive chart data
  const statusChart = {
    labels: ["Active", "Inactive"],
    datasets: [
      {
        data: [active, inactive],
        backgroundColor: ["#16A34A", "#EF4444"],
        borderWidth: 0,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: "bottom",
      },
    },
  };

  // Reset all filters
  const clearFilters = () => {
    setDepartment("All");
    setStatus("All");
    setDateFrom("");
    setDateTo("");
  };

  // Export filtered student records to CSV
  const exportCSV = () => {
    const headings = [
      "Student ID",
      "Student Name",
      "Department",
      "Status",
      "Registration Date",
    ];

    const rows = students.map((student) => [
      student.id,
      student.name,
      student.department,
      student.status,
      student.registered_date,
    ]);

    const csvContent = [
      headings.map(escapeCSV).join(","),
      ...rows.map((row) => row.map(escapeCSV).join(",")),
    ].join("\n");

    const blob = new Blob(
      ["\uFEFF" + csvContent],
      { type: "text/csv;charset=utf-8;" }
    );

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "student-report.csv";

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    URL.revokeObjectURL(url);
  };

  // Generate a downloadable HTML student report
  const downloadReport = () => {
    const generatedDate = new Date().toLocaleString();

    const departmentRows = departmentNames
      .map(
        (dept, index) => `
          <tr>
            <td>${escapeHtml(dept)}</td>
            <td>${departmentCounts[index]}</td>
          </tr>
        `
      )
      .join("");

    const studentRows = students
      .map(
        (student) => `
          <tr>
            <td>${escapeHtml(student.id)}</td>
            <td>${escapeHtml(student.name)}</td>
            <td>${escapeHtml(student.department)}</td>
            <td>${escapeHtml(student.status)}</td>
            <td>${escapeHtml(student.registered_date)}</td>
          </tr>
        `
      )
      .join("");

    const reportHTML = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="UTF-8" />
        <title>Student Report</title>

        <style>
          body {
            font-family: Arial, sans-serif;
            margin: 35px;
            color: #1e293b;
          }

          h1, h2 {
            color: #1d4ed8;
          }

          .report-header {
            border-bottom: 2px solid #2563eb;
            padding-bottom: 15px;
            margin-bottom: 25px;
          }

          .stats {
            display: flex;
            gap: 15px;
            margin: 20px 0;
          }

          .stat {
            flex: 1;
            border: 1px solid #cbd5e1;
            padding: 15px;
            border-radius: 8px;
          }

          .stat h2 {
            margin-bottom: 5px;
          }

          table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 15px;
            margin-bottom: 30px;
          }

          th, td {
            border: 1px solid #cbd5e1;
            padding: 10px;
            text-align: left;
          }

          th {
            background: #eff6ff;
          }

          .print-report-heading {
  display: none;
}

@media print {
  .print-report-heading {
    display: block !important;
  }
}
          @media print {
            body {
              margin: 15mm;
            }
          }
        </style>
      </head>

      <body>
        <div class="report-header">
          <h1>Student Lab Portal</h1>
          <h2>Student Data Report</h2>

          <p>Generated on: ${escapeHtml(generatedDate)}</p>
          <p>Department: ${escapeHtml(department)}</p>
          <p>Status: ${escapeHtml(status)}</p>
          <p>From Date: ${escapeHtml(dateFrom || "All dates")}</p>
          <p>To Date: ${escapeHtml(dateTo || "All dates")}</p>
        </div>

        <h2>Student Statistics</h2>

        <div class="stats">
          <div class="stat">
            <strong>Total Students</strong>
            <h2>${total}</h2>
          </div>

          <div class="stat">
            <strong>Active Students</strong>
            <h2>${active}</h2>
          </div>

          <div class="stat">
            <strong>Inactive Students</strong>
            <h2>${inactive}</h2>
          </div>
        </div>

        <h2>Department-wise Statistics</h2>

        <table>
          <thead>
            <tr>
              <th>Department</th>
              <th>Number of Students</th>
            </tr>
          </thead>

          <tbody>
            ${departmentRows || `
              <tr>
                <td colspan="2">No department data available</td>
              </tr>
            `}
          </tbody>
        </table>

        <h2>Student Details</h2>

        <table>
          <thead>
            <tr>
              <th>Student ID</th>
              <th>Student Name</th>
              <th>Department</th>
              <th>Status</th>
              <th>Registration Date</th>
            </tr>
          </thead>

          <tbody>
            ${studentRows || `
              <tr>
                <td colspan="5">No students found</td>
              </tr>
            `}
          </tbody>
        </table>
      </body>
      </html>
    `;

    const blob = new Blob(
      [reportHTML],
      { type: "text/html;charset=utf-8;" }
    );

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "student-report.html";

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    URL.revokeObjectURL(url);
  };

  // Print the current report
  const printReport = () => {
    window.print();
  };

  if (loading) {
    return (
      <div className="analytics-message">
        Loading analytics...
      </div>
    );
  }

  if (error) {
    return (
      <div className="analytics-message">
        {error}
        <p>Please check your date filters and FastAPI server.</p>

        <button onClick={clearFilters}>
          Clear Filters
        </button>
      </div>
    );
  }

  return (
    <div className="analytics-page">

      {/* Print styling */}
      <style>{`
        @media print {
          body {
            background: white !important;
          }

          .sidebar,
          .topbar,
          footer,
          .welcome-banner,
          .analytics-filters,
          .report-actions,
          .analytics-footer {
            display: none !important;
          }

          .main-content {
            margin: 0 !important;
            padding: 0 !important;
            width: 100% !important;
          }

          .page-content {
            padding: 0 !important;
          }

          .analytics-page {
            width: 100% !important;
            padding: 10px !important;
          }

          .analytics-chart-card,
          .analytics-card,
          .student-table-card {
            break-inside: avoid;
            box-shadow: none !important;
          }

          .student-table-wrapper {
            overflow: visible !important;
          }

          .student-table {
            width: 100% !important;
          }

          .student-table th,
          .student-table td {
            color: black !important;
            border: 1px solid #999 !important;
          }
        }
      `}</style>

      {/* Heading */}
      <div className="analytics-heading">
        <div>
          <h1>Student Analytics</h1>
          <p>
            Student statistics and department-wise distribution
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="analytics-filters no-print">
        <div>
          <label>Department</label>

          <select
            value={department}
            onChange={(e) => setDepartment(e.target.value)}
          >
            <option value="All">All Departments</option>
            <option value="IT">IT</option>
            <option value="CSE">CSE</option>
            <option value="ECE">ECE</option>
            <option value="EEE">EEE</option>
            <option value="MECH">MECH</option>
          </select>
        </div>

        <div>
          <label>Student Status</label>

          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
          >
            <option value="All">All Students</option>
            <option value="Active">Active Students</option>
            <option value="Inactive">Inactive Students</option>
          </select>
        </div>

        <div>
          <label>From Date</label>

          <input
            type="date"
            value={dateFrom}
            onChange={(e) => setDateFrom(e.target.value)}
          />
        </div>

        <div>
          <label>To Date</label>

          <input
            type="date"
            value={dateTo}
            onChange={(e) => setDateTo(e.target.value)}
          />
        </div>

        <button
          type="button"
          onClick={clearFilters}
        >
          Clear Filters
        </button>
      </div>

      {/* Report actions */}
      <div className="report-actions no-print">
        <button
          type="button"
          onClick={exportCSV}
          disabled={students.length === 0}
        >
          Export CSV
        </button>

        <button
          type="button"
          onClick={downloadReport}
        >
          Download Student Report
        </button>

        <button
          type="button"
          onClick={printReport}
        >
          Print Report
        </button>
      </div>

      {/* Report heading for printing */}
      <div className="print-report-heading">
        <h2>Student Lab Portal - Student Report</h2>
        <p>Generated on: {new Date().toLocaleDateString()}</p>
        <p>
          Date range: {dateFrom || "All dates"} to {dateTo || "All dates"}
        </p>
      </div>

      {/* Statistics Cards */}
      <div className="analytics-stats">
        <div className="analytics-card total-card">
          <span>Total Students</span>
          <h2>{total}</h2>
        </div>

        <div className="analytics-card active-card">
          <span>Active Students</span>
          <h2>{active}</h2>
        </div>

        <div className="analytics-card inactive-card">
          <span>Inactive Students</span>
          <h2>{inactive}</h2>
        </div>
      </div>

      {/* Charts */}
      <div className="analytics-charts">

        <div className="analytics-chart-card">
          <h3>Department-wise Distribution</h3>

          {total > 0 ? (
            <div className="chart-container">
              <Bar
                data={departmentChart}
                options={chartOptions}
              />
            </div>
          ) : (
            <p>No department data available.</p>
          )}
        </div>

        <div className="analytics-chart-card">
          <h3>Active vs Inactive Students</h3>

          {total > 0 ? (
            <div className="chart-container doughnut-container">
              <Doughnut
                data={statusChart}
                options={chartOptions}
              />
            </div>
          ) : (
            <p>No student data available.</p>
          )}
        </div>

      </div>

      {/* Department Statistics Table */}
      <div className="student-table-card">
        <h3>Department Statistics</h3>

        <div className="student-table-wrapper">
          <table className="student-table">
            <thead>
              <tr>
                <th>Department</th>
                <th>Number of Students</th>
              </tr>
            </thead>

            <tbody>
              {departmentNames.length > 0 ? (
                departmentNames.map((dept, index) => (
                  <tr key={dept}>
                    <td>{dept}</td>
                    <td>{departmentCounts[index]}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="2" className="no-students">
                    No department data available.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Individual Student Details */}
      <div className="student-table-card">
        <h3>Student Details</h3>

        <div className="student-table-wrapper">
          <table className="student-table">
            <thead>
              <tr>
                <th>Student ID</th>
                <th>Student Name</th>
                <th>Department</th>
                <th>Status</th>
                <th>Registration Date</th>
              </tr>
            </thead>

            <tbody>
              {students.length > 0 ? (
                students.map((student) => (
                  <tr key={student.id}>
                    <td>{student.id}</td>
                    <td>{student.name}</td>
                    <td>{student.department}</td>
                    <td>
                      <span
                        className={
                          student.status === "Active"
                            ? "status-badge active"
                            : "status-badge inactive"
                        }
                      >
                        {student.status}
                      </span>
                    </td>
                    <td>{student.registered_date}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5" className="no-students">
                    No students found for the selected filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <p className="analytics-footer">
        Data fetched dynamically from the Student REST API.
      </p>

    </div>
  );
}

export default Analytics;