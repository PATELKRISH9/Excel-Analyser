import React, { useState } from 'react';
import * as XLSX from 'xlsx';
import { addDataToModel, deleteData } from './jsonToBackendApi';
import DisplayInfo from './DisplayInfo';
import ChartFromData from './ChartFromData';
import './ExcelToJson.css';

const ExcelToJson = () => {
  const [file, setFile] = useState('');
  const [previewHeaders, setPreviewHeaders] = useState([]);
  const [previewRows, setPreviewRows] = useState([]);

  function filePathset(e) {
    e.preventDefault();
    var file = e.target.files[0];
    console.log(file);
    setFile(file);
  }

  const addData = (data, name) => {
    console.log(data, name);

    addDataToModel(data, name).then((data) => {
      if (data) {
        console.log('yes');
        setFile('');
      } else {
        console.log('no');
      }
    });
  };

  const clearData = () => {
    deleteData('user').then((data) => {});
    deleteData('admin').then((data) => {});
    deleteData('products').then((data) => {});
    alert(`Data deleted Succesfully!`);
  };
  function readFile() {
    if (file === '') {
      alert('Insert some file');
    } else {
      var f = file;

      const reader = new FileReader();
      reader.onload = (evt) => {
        /* Parse data */
        const bstr = evt.target.result;
        const wb = XLSX.read(bstr, { type: 'binary' });

        // Use first sheet for immediate preview & charting
        const firstSheet = wb.SheetNames[0];
        const rows = XLSX.utils.sheet_to_json(wb.Sheets[firstSheet], { defval: '' });
        const headers = rows.length ? Object.keys(rows[0]) : [];
        setPreviewHeaders(headers);
        setPreviewRows(rows);

        // Persist a lightweight entry to local history for the History tab, namespaced by user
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

        // Send each sheet to backend as before
        wb.SheetNames.forEach(function (sheetName) {
          var name = sheetName.toLowerCase();
          var XL_row_object = XLSX.utils.sheet_to_row_object_array(
            wb.Sheets[sheetName]
          );
          var json_object = JSON.stringify(XL_row_object);
          addData(json_object, name);
        });
      };
      reader.readAsBinaryString(f);
      alert(`sheets Added Succesfully!`);
    }
  }

  return (
    <div className="excel-container">
      <h1 className="excel-title">Excel to Database Converter</h1>
      
      <div className="file-input-container">
        <div className="file-input">
          <label htmlFor="file" className="file-input-label">
            📁 Choose Excel File
          </label>
          <input 
            type='file' 
            id='file' 
            accept=".xlsx,.xls"
            onChange={(e) => filePathset(e)} 
          />
        </div>
        
        {file && (
          <div className="file-info">
            <span className="file-name">Selected: {file.name}</span>
          </div>
        )}
      </div>

      <div className="button-container">
        <button
          className="btn btn-primary"
          onClick={() => {
            readFile();
          }}
        >
          📊 Process File
        </button>
        <button
          className="btn btn-danger"
          onClick={() => {
            clearData();
          }}
        >
          🗑️ Clear Data
        </button>
      </div>
      
      {previewRows.length > 0 && (
        <div style={{ marginTop: 24 }}>
          <h2>Preview Table</h2>
          <div className="table-container">
            <table className='table'>
              <thead>
                <tr>
                  {previewHeaders.map((h) => (
                    <th key={h}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {previewRows.slice(0, 20).map((row, idx) => (
                  <tr key={idx}>
                    {previewHeaders.map((h) => (
                      <td key={h+idx}>{row[h]}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <h2 style={{ marginTop: 24 }}>Generate Chart</h2>
          <ChartFromData headers={previewHeaders} rows={previewRows} />
        </div>
      )}

      <DisplayInfo />
    </div>
  );
};

export default ExcelToJson;
