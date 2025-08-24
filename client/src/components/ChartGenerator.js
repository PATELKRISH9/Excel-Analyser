import React, { useState, useEffect } from 'react';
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
import './ChartGenerator.css';
import * as XLSX from 'xlsx';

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

const ChartGenerator = () => {
  const [availableData, setAvailableData] = useState([]);
  const [selectedFile, setSelectedFile] = useState('');
  const [selectedSheet, setSelectedSheet] = useState('');
  const [xAxis, setXAxis] = useState('');
  const [yAxis, setYAxis] = useState('');
  const [chartType, setChartType] = useState('bar');
  const [chartData, setChartData] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [localHeaders, setLocalHeaders] = useState([]);
  const [localRows, setLocalRows] = useState([]);
  const [headersOptions, setHeadersOptions] = useState([]);

  useEffect(() => {
    fetchAvailableData();
  }, []);

  const fetchAvailableData = async () => {
    try {
      const response = await fetch('/api/user/uploaded-files', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      if (response.ok) {
        const data = await response.json();
        setAvailableData(data);
      }
    } catch (error) {
      console.error('Error fetching available data:', error);
    }
  };

  const fetchSheetData = async (fileId, sheetName) => {
    setIsLoading(true);
    try {
      if (fileId === 'local') {
        return { headers: localHeaders, rows: localRows };
      }
      const response = await fetch(`/api/user/file-data/${fileId}/${sheetName}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      if (response.ok) {
        const data = await response.json();
        return data;
      }
    } catch (error) {
      console.error('Error fetching sheet data:', error);
    } finally {
      setIsLoading(false);
    }
    return null;
  };

  const handleLocalFile = async (file) => {
    if (!file) return;
    setIsLoading(true);
    try {
      const data = await file.arrayBuffer();
      const wb = XLSX.read(data, { type: 'array' });
      const first = wb.SheetNames[0];
      const rows = XLSX.utils.sheet_to_json(wb.Sheets[first], { defval: '' });
      const headers = rows.length ? Object.keys(rows[0]) : [];
      setLocalHeaders(headers);
      setLocalRows(rows);
      setHeadersOptions(headers);
      setSelectedFile('local');
      setSelectedSheet('sheet');
      setXAxis(headers[0] || '');
      setYAxis(headers[1] || '');
      setChartData(null);

      // Record in analysis history (local) scoped per user/role
      try {
        const user = (() => { try { return JSON.parse(localStorage.getItem('user') || 'null'); } catch { return null; } })();
        const keyPrefix = user ? `${user.email || 'anon'}_${user.role || 'user'}` : 'anon_user';
        const localKey = `analysisHistory:${keyPrefix}`;
        const history = JSON.parse(localStorage.getItem(localKey) || '[]');
        history.push({
          name: file.name,
          createdAt: new Date().toISOString(),
          sheets: wb.SheetNames,
        });
        localStorage.setItem(localKey, JSON.stringify(history));
      } catch {}
    } catch (e) {
      console.error('Error reading local excel:', e);
      alert('Could not read Excel file.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleFileChange = async (fileId) => {
    setSelectedFile(fileId);
    setSelectedSheet('');
    setXAxis('');
    setYAxis('');
    setChartData(null);

    // Fetch available sheets for the selected file
    try {
      const response = await fetch(`/api/user/file-sheets/${fileId}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      if (response.ok) {
        const sheets = await response.json();
        // You can store sheets in state if needed
      }
    } catch (error) {
      console.error('Error fetching sheets:', error);
    }
  };

  const handleSheetChange = async (sheetName) => {
    setSelectedSheet(sheetName);
    setXAxis('');
    setYAxis('');
    setChartData(null);

    if (selectedFile && sheetName) {
      const data = await fetchSheetData(selectedFile, sheetName);
      if (data && data.headers) {
        // Set first two columns as default X and Y axes
        setXAxis(data.headers[0] || '');
        setYAxis(data.headers[1] || '');
        setHeadersOptions(Array.isArray(data.headers) ? data.headers : []);
      }
    }
  };

  const generateChart = async () => {
    if (!selectedFile || !selectedSheet || !xAxis || !yAxis) {
      alert('Please select file, sheet, and axes');
      return;
    }

    setIsLoading(true);
    try {
      const data = await fetchSheetData(selectedFile, selectedSheet);
      if (data) {
        const chartConfig = createChartConfig(data, xAxis, yAxis, chartType);
        setChartData(chartConfig);
      }
    } catch (error) {
      console.error('Error generating chart:', error);
      alert('Error generating chart. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const createChartConfig = (data, xCol, yCol, type) => {
    const xValues = data.rows.map(row => row[xCol]);
    const yValues = data.rows.map(row => parseFloat(row[yCol]) || 0);

    const baseConfig = {
      labels: xValues,
      datasets: [
        {
          label: yCol,
          data: yValues,
          backgroundColor: [
            'rgba(255, 99, 132, 0.8)',
            'rgba(54, 162, 235, 0.8)',
            'rgba(255, 206, 86, 0.8)',
            'rgba(75, 192, 192, 0.8)',
            'rgba(153, 102, 255, 0.8)',
            'rgba(255, 159, 64, 0.8)',
          ],
          borderColor: [
            'rgba(255, 99, 132, 1)',
            'rgba(54, 162, 235, 1)',
            'rgba(255, 206, 86, 1)',
            'rgba(75, 192, 192, 1)',
            'rgba(153, 102, 255, 1)',
            'rgba(255, 159, 64, 1)',
          ],
          borderWidth: 2,
        },
      ],
    };

    const options = {
      responsive: true,
      plugins: {
        legend: {
          position: 'top',
        },
        title: {
          display: true,
          text: `${yCol} vs ${xCol}`,
          color: 'white',
          font: {
            size: 16,
            weight: 'bold'
          }
        },
      },
      scales: {
        x: {
          ticks: {
            color: 'white'
          },
          grid: {
            color: 'rgba(255, 255, 255, 0.1)'
          }
        },
        y: {
          ticks: {
            color: 'white'
          },
          grid: {
            color: 'rgba(255, 255, 255, 0.1)'
          }
        }
      }
    };

    return { data: baseConfig, options };
  };

  const downloadChart = () => {
    if (!chartData) return;

    const canvas = document.querySelector('canvas');
    if (canvas) {
      const link = document.createElement('a');
      link.download = `chart-${Date.now()}.png`;
      link.href = canvas.toDataURL();
      link.click();
    }
  };

  const renderChart = () => {
    if (!chartData) return null;

    const { data, options } = chartData;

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
    <div className="chart-generator">
      <div className="chart-controls">
        <h2 className="section-title">📈 Generate Charts</h2>
        
        <div className="control-group">
          <label>Select File:</label>
          <select 
            value={selectedFile} 
            onChange={(e) => handleFileChange(e.target.value)}
            className="form-select"
          >
            <option value="">Choose a file...</option>
            {availableData.map((file) => (
              <option key={file.id} value={file.id}>
                {file.name}
              </option>
            ))}
            <option value="local">Upload local file…</option>
          </select>
          {selectedFile === 'local' && (
            <input
              type="file"
              accept=".xls,.xlsx"
              onChange={(e) => handleLocalFile(e.target.files[0])}
              style={{ marginTop: 8 }}
            />
          )}
        </div>

        {selectedFile && selectedFile !== 'local' && (
          <div className="control-group">
            <label>Select Sheet:</label>
            <select 
              value={selectedSheet} 
              onChange={(e) => handleSheetChange(e.target.value)}
              className="form-select"
            >
              <option value="">Choose a sheet...</option>
              <option value="Sheet1">Sheet1</option>
              <option value="Sheet2">Sheet2</option>
              <option value="Sheet3">Sheet3</option>
            </select>
          </div>
        )}

        {selectedSheet && (
          <>
            <div className="control-group">
              <label>X-Axis:</label>
              <select 
                value={xAxis} 
                onChange={(e) => setXAxis(e.target.value)}
                className="form-select"
              >
                <option value="">Select X-axis...</option>
                {(headersOptions || []).map((h) => (
                  <option key={h} value={h}>{h}</option>
                ))}
              </select>
            </div>

            <div className="control-group">
              <label>Y-Axis:</label>
              <select 
                value={yAxis} 
                onChange={(e) => setYAxis(e.target.value)}
                className="form-select"
              >
                <option value="">Select Y-axis...</option>
                {(headersOptions || []).map((h) => (
                  <option key={h} value={h}>{h}</option>
                ))}
              </select>
            </div>

            <div className="control-group">
              <label>Chart Type:</label>
              <select 
                value={chartType} 
                onChange={(e) => setChartType(e.target.value)}
                className="form-select"
              >
                <option value="bar">Bar Chart</option>
                <option value="line">Line Chart</option>
                <option value="pie">Pie Chart</option>
                <option value="doughnut">Doughnut Chart</option>
              </select>
            </div>

            <div className="chart-actions">
              <button 
                className="btn btn-primary"
                onClick={generateChart}
                disabled={isLoading}
              >
                {isLoading ? 'Generating...' : '📊 Generate Chart'}
              </button>
              
              {chartData && (
                <button 
                  className="btn btn-secondary"
                  onClick={downloadChart}
                >
                  📥 Download Chart
                </button>
              )}
            </div>
          </>
        )}
      </div>

      <div className="chart-display">
        {isLoading && (
          <div className="loading-chart">
            <div className="spinner"></div>
            <p>Generating chart...</p>
          </div>
        )}
        
        {chartData && !isLoading && (
          <div className="chart-container">
            {renderChart()}
          </div>
        )}
        
        {!chartData && !isLoading && (
          <div className="no-chart">
            <div className="chart-placeholder">
              <div className="placeholder-icon">📊</div>
              <h3>No Chart Generated</h3>
              <p>Select your data and generate a chart to see it here</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ChartGenerator;

