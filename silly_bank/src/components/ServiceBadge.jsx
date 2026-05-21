import './ServiceBadge.css';

function ServiceBadge({ service, method, endpoint }) {
  const getServiceColor = (service) => {
    return service === 'account' ? '#3498db' : '#e74c3c';
  };

  const getMethodColor = (method) => {
    const colors = {
      GET: '#27ae60',
      POST: '#f39c12',
      PUT: '#9b59b6',
      DELETE: '#e74c3c',
    };
    return colors[method] || '#95a5a6';
  };

  return (
    <div className="service-badge">
      <span
        className="service-name"
        style={{ backgroundColor: getServiceColor(service) }}
      >
        {service.toUpperCase()}
      </span>
      <span
        className="method"
        style={{ backgroundColor: getMethodColor(method) }}
      >
        {method}
      </span>
      <span className="endpoint">{endpoint}</span>
    </div>
  );
}

export default ServiceBadge;
