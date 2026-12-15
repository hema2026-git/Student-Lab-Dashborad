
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

function Analytics() {
  const [students, setStudents] = useState([]);
  const [department, setDepartment] = useState("All");
  const [status, setStatus] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchStudents = async () => {
      try {
        setLoading(true);
        setError("");

        const params = new URLSearchParams({
          department,
          status,
        });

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
  }, [department, status]);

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
        {error}. Please check whether FastAPI is running.
      </div>
    );
  }

  return (
    <div className="analytics-page">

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
      <div className="analytics-filters">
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
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="4" className="no-students">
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
