import React from 'react';

export default function ActivityView({ logs }) {
  return (
    <div className="panel">
      <div className="panel-header">
        <div className="panel-title">System Activity Log</div>
        <span className="badge badge-sky">{logs.length} entries</span>
      </div>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Time</th>
              <th>User</th>
              <th>Role</th>
              <th>Action</th>
              <th>Details</th>
            </tr>
          </thead>
          <tbody>
            {logs.map((log) => (
              <tr key={log.id}>
                <td className="text-muted" style={{ whiteSpace: 'nowrap' }}>{log.time}</td>
                <td><strong>{log.user}</strong></td>
                <td><span className="badge badge-gray">{log.role}</span></td>
                <td><span className="badge badge-sky">{log.action}</span></td>
                <td>{log.details}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
