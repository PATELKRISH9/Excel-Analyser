import React, { useState, useEffect } from 'react';
import { readData } from './jsonToBackendApi';
import './DisplayInfo.css';

const DisplayInfo = () => {
  const [user, setUser] = useState([]);
  const [products, setProducts] = useState([]);
  const [admin, setAdmins] = useState([]);

  useEffect(() => {
    let mounted = true;
    readData('user').then((data) => {
      if (mounted) {
        setUser(data);
      }
    });
    return () => (mounted = false);
  }, [user]);

  useEffect(() => {
    let mounted = true;
    readData('products').then((data) => {
      if (mounted) {
        setProducts(data);
      }
    });
    return () => (mounted = false);
  }, [products]);

  useEffect(() => {
    let mounted = true;
    readData('admin').then((data) => {
      if (mounted) {
        setAdmins(data);
      }
    });
    return () => (mounted = false);
  }, [admin]);
  return (
    <div className="display-info">
      <h3 className="section-title">Users</h3>
      <div className="table-container">
        <table className='table'>
          <thead>
            <tr>
              <th>Name</th>
              <th>Mobile</th>
              <th>Age</th>
            </tr>
          </thead>
          <tbody>
            {user && user.length > 0 ? (
              user.map((u, i) => (
                <tr key={u._id || i}>
                  <td>{u.Name}</td>
                  <td>{u.Mobile}</td>
                  <td>{u.Age}</td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="3" className="no-data">No user data available</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      
      <h3 className="section-title">Admin</h3>
      <div className="table-container">
        <table className='table'>
          <thead>
            <tr>
              <th>Name</th>
              <th>Mobile</th>
            </tr>
          </thead>
          <tbody>
            {admin && admin.length > 0 ? (
              admin.map((u, i) => (
                <tr key={i}>
                  <td>{u.Name}</td>
                  <td>{u.Mobile}</td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="2" className="no-data">No admin data available</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      
      <h3 className="section-title">Products</h3>
      <div className="table-container">
        <table className='table'>
          <thead>
            <tr>
              <th>ProductName</th>
              <th>Image</th>
            </tr>
          </thead>
          <tbody>
            {products && products.length > 0 ? (
              products.map((u, i) => (
                <tr key={i}>
                  <td>{u.ProductName}</td>
                  <td>{u.Image}</td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="2" className="no-data">No product data available</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default DisplayInfo;
