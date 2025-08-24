import React, { useMemo, useState } from 'react';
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
  ArcElement,
} from 'chart.js';
import { Line, Bar, Pie, Doughnut } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
);

const ChartFromData = ({ headers, rows }) => {
  const [chartType, setChartType] = useState('bar');
  const [xAxis, setXAxis] = useState(headers?.[0] || '');
  const [yAxis, setYAxis] = useState(headers?.[1] || '');

  const chartConfig = useMemo(() => {
    if (!headers || !rows || !xAxis || !yAxis) return null;
    const xValues = rows.map((row) => row[xAxis]);
    const yValues = rows.map((row) => parseFloat(row[yAxis]) || 0);

    const data = {
      labels: xValues,
      datasets: [
        {
          label: yAxis,
          data: yValues,
          backgroundColor: 'rgba(54, 162, 235, 0.6)',
          borderColor: 'rgba(54, 162, 235, 1)',
          borderWidth: 2,
        },
      ],
    };

    const options = {
      responsive: true,
      plugins: {
        legend: { position: 'top' },
        title: { display: true, text: `${yAxis} vs ${xAxis}` },
      },
    };

    return { data, options };
  }, [headers, rows, xAxis, yAxis]);

  const renderChart = () => {
    if (!chartConfig) return null;
    const { data, options } = chartConfig;
    switch (chartType) {
      case 'line':
        return <Line data={data} options={options} />;
      case 'bar':
        return <Bar data={data} options={options} />;
      case 'pie':
        return <Pie data={data} options={options} />;
      case 'doughnut':
        return <Doughnut data={data} options={options} />;
      default:
        return <Bar data={data} options={options} />;
    }
  };

  return (
    <div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12, marginBottom: 12 }}>
        <div>
          <label>Chart Type</label>
          <select value={chartType} onChange={(e) => setChartType(e.target.value)}>
            <option value="bar">Bar</option>
            <option value="line">Line</option>
            <option value="pie">Pie</option>
            <option value="doughnut">Doughnut</option>
          </select>
        </div>
        <div>
          <label>X Axis</label>
          <select value={xAxis} onChange={(e) => setXAxis(e.target.value)}>
            <option value="">Select X</option>
            {headers?.map((h) => (
              <option key={h} value={h}>{h}</option>
            ))}
          </select>
        </div>
        <div>
          <label>Y Axis</label>
          <select value={yAxis} onChange={(e) => setYAxis(e.target.value)}>
            <option value="">Select Y</option>
            {headers?.map((h) => (
              <option key={h} value={h}>{h}</option>
            ))}
          </select>
        </div>
      </div>

      <div>
        {renderChart()}
      </div>
    </div>
  );
};

export default ChartFromData;






