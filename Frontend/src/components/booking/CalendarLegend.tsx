import React from 'react';

const CalendarLegend: React.FC = () => {
  const legendItems = [
    { color: '#10B981', label: 'Available', icon: '✓' },
    { color: '#EF4444', label: 'Booked', icon: '🔒' },
    { color: '#F59E0B', label: 'Pending', icon: '⏳' },
    { color: '#3B82F6', label: 'My Booking', icon: '👤' },
  ];

  return (
    <div className="calendar-legend">
      {legendItems.map((item) => (
        <div key={item.label} className="legend-item">
          <span 
            className="legend-color" 
            style={{ backgroundColor: item.color }}
          >
            {item.icon}
          </span>
          <span className="legend-label">{item.label}</span>
        </div>
      ))}
    </div>
  );
};

export default CalendarLegend;
