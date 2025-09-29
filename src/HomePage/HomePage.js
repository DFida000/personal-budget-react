import { useEffect, useMemo, useRef, useState } from "react";
import axios from "axios";
import * as d3 from "d3";
import {
  Chart as ChartJS,
  ArcElement,
  BarElement,
  CategoryScale,
  Legend,
  LinearScale,
  Title,
  Tooltip,
} from "chart.js";
import { Bar, Doughnut } from "react-chartjs-2";
import fallbackBudget from "../data/fallbackBudget";
import "./HomePage.scss";

ChartJS.register(
  ArcElement,
  BarElement,
  CategoryScale,
  Legend,
  LinearScale,
  Title,
  Tooltip,
);

const defaultDevBaseUrl =
  typeof window !== "undefined" && window.location.origin.includes("localhost:3000")
    ? "http://localhost:3001"
    : "";

const API_BASE_URL = (
  process.env.REACT_APP_API_BASE_URL ||
  defaultDevBaseUrl
).replace(/\/$/, "");

function HomePage() {
  const [budgetItems, setBudgetItems] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState(null);
  const d3ContainerRef = useRef(null);

  useEffect(() => {
    const controller = new AbortController();

    async function loadBudget() {
      try {
        const response = await axios.get(`${API_BASE_URL}/budget`, {
          signal: controller.signal,
        });
        const items = Array.isArray(response.data?.myBudget)
          ? response.data.myBudget
          : Array.isArray(response.data)
          ? response.data
          : [];
        setBudgetItems(items);
        setErrorMessage(null);
      } catch (error) {
        if (!axios.isCancel(error)) {
          setErrorMessage(
            "Unable to reach the budget service. Showing sample data instead. Start the backend with `npm run server` and refresh when ready.",
          );
          setBudgetItems(fallbackBudget);
        }
      } finally {
        setIsLoading(false);
      }
    }

    loadBudget();

    return () => controller.abort();
  }, []);

  const chartLabels = useMemo(
    () => budgetItems.map((item) => item.title),
    [budgetItems],
  );

  const chartValues = useMemo(
    () => budgetItems.map((item) => Number(item.budget) || 0),
    [budgetItems],
  );

  const chartColors = useMemo(
    () =>
      chartLabels.map(
        (_, index) =>
          d3.schemeTableau10[index % d3.schemeTableau10.length] ?? "#cccccc",
      ),
    [chartLabels],
  );

  const doughnutData = useMemo(() => {
    if (!chartLabels.length) {
      return null;
    }

    return {
      labels: chartLabels,
      datasets: [
        {
          label: "Budget",
          data: chartValues,
          backgroundColor: chartColors,
          borderColor: "#ffffff",
          borderWidth: 1,
        },
      ],
    };
  }, [chartLabels, chartValues, chartColors]);

  const barData = useMemo(() => {
    if (!chartLabels.length) {
      return null;
    }

    return {
      labels: chartLabels,
      datasets: [
        {
          label: "Budget",
          data: chartValues,
          backgroundColor: chartColors,
          borderRadius: 6,
        },
      ],
    };
  }, [chartLabels, chartValues, chartColors]);

  const doughnutOptions = useMemo(
    () => ({
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { position: "bottom" },
        title: { display: true, text: "Budget Distribution" },
      },
    }),
    [],
  );

  const barOptions = useMemo(
    () => ({
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        title: { display: true, text: "Budget by Category" },
      },
      scales: {
        y: {
          beginAtZero: true,
        },
      },
    }),
    [],
  );

  useEffect(() => {
    if (!budgetItems.length || !d3ContainerRef.current) {
      return;
    }

    const width = 320;
    const height = 320;
    const radius = Math.min(width, height) / 2;

    const container = d3.select(d3ContainerRef.current);
    container.selectAll("*").remove();

    const svg = container
      .append("svg")
      .attr("viewBox", `0 0 ${width} ${height}`)
      .attr("role", "img")
      .attr("aria-label", "Budget distribution donut chart");

    const chartGroup = svg
      .append("g")
      .attr("transform", `translate(${width / 2}, ${height / 2})`);

    const colorScale = d3.scaleOrdinal(chartColors);

    const pie = d3
      .pie()
      .sort(null)
      .value((item) => item.budget);

    const arc = d3
      .arc()
      .innerRadius(radius * 0.6)
      .outerRadius(radius - 8);

    chartGroup
      .selectAll("path")
      .data(pie(budgetItems))
      .join("path")
      .attr("d", arc)
      .attr("fill", (slice) => colorScale(slice.data.title))
      .attr("stroke", "#ffffff")
      .attr("stroke-width", 1.5)
      .append("title")
      .text((slice) => `${slice.data.title}: $${slice.data.budget}`);
  }, [budgetItems, chartColors]);

  const hasChartData = !isLoading && budgetItems.length > 0 && doughnutData && barData;

  return (
    <main className="center" id="main">
      <section className="page-area">
        <article>
          <h2>Stay on track</h2>
          <p>
            Do you know where you are spending your money? If you really stop to
            track it down, you would get surprised! Proper budget management
            depends on real data... and this app will help you with that!
          </p>
        </article>

        <article>
          <h1>Alerts</h1>
          <p>
            What if your clothing budget ended? You will get an alert. The goal
            is to never go over the budget.
          </p>
        </article>

        <article>
          <h1>Results</h1>
          <p>
            People who stick to a financial plan, budgeting every expense, get
            out of debt faster! Also, they live happier lives because they spend
            without guilt or fear -- they know it is all tracked and accounted
            for.
          </p>
        </article>

        <article>
          <h1>Free</h1>
          <p>This app is free, and you remain the owner of your data.</p>
        </article>

        <article>
          <h1>Data Visualizations</h1>
          {isLoading && <p>Loading budget data...</p>}
          {errorMessage && !isLoading && (
            <p role="alert" className="error-message">
              {errorMessage}
            </p>
          )}
          {hasChartData && (
            <div className="chart-grid">
              <div className="chart-card" aria-label="Budget doughnut chart">
                <Doughnut data={doughnutData} options={doughnutOptions} />
              </div>
              <div className="chart-card" aria-label="Budget bar chart">
                <Bar data={barData} options={barOptions} />
              </div>
            </div>
          )}
        </article>

        <article>
          <h1>D3 Donut Chart</h1>
          <div ref={d3ContainerRef} className="chart-card" />
        </article>
      </section>
    </main>
  );
}

export default HomePage;
