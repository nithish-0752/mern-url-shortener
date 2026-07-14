import React from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { Line, Bar } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend
);

export const DailyClicksChart = ({ daily }) => {
  const data = {
    labels: daily.map((d) =>
      new Date(d.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
    ),
    datasets: [
      {
        label: 'Clicks (last 14 days)',
        data: daily.map((d) => d.clicks),
        borderColor: '#4f46e5',
        backgroundColor: 'rgba(79, 70, 229, 0.15)',
        tension: 0.35,
        fill: true,
        pointRadius: 3,
      },
    ],
  };

  const options = {
    responsive: true,
    plugins: {
      legend: { display: false },
      title: { display: true, text: 'Daily Click Analytics' },
    },
    scales: {
      y: { beginAtZero: true, ticks: { precision: 0 } },
    },
  };

  return <Line data={data} options={options} />;
};

export const MonthlyClicksChart = ({ monthly }) => {
  const data = {
    labels: monthly.map((m) => {
      const [year, month] = m.month.split('-');
      const d = new Date(Number(year), Number(month) - 1);
      return d.toLocaleDateString(undefined, { month: 'short', year: '2-digit' });
    }),
    datasets: [
      {
        label: 'Clicks (last 12 months)',
        data: monthly.map((m) => m.clicks),
        backgroundColor: '#22c55e',
        borderRadius: 6,
      },
    ],
  };

  const options = {
    responsive: true,
    plugins: {
      legend: { display: false },
      title: { display: true, text: 'Monthly Click Analytics' },
    },
    scales: {
      y: { beginAtZero: true, ticks: { precision: 0 } },
    },
  };

  return <Bar data={data} options={options} />;
};
