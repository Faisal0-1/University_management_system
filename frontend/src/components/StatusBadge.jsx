import React from 'react';

const StatusBadge = ({ status }) => {
  const getStyles = () => {
    switch (status) {
      case 'Approved':
        return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30';
      case 'Rejected':
        return 'bg-rose-500/10 text-rose-400 border-rose-500/30';
      case 'Pending':
      default:
        return 'bg-amber-500/10 text-amber-400 border-amber-500/30 animate-pulse';
    }
  };

  return (
    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold border ${getStyles()}`}>
      <span className={`w-1.5 h-1.5 mr-1.5 rounded-full ${
        status === 'Approved' ? 'bg-emerald-400' : status === 'Rejected' ? 'bg-rose-400' : 'bg-amber-400'
      }`} />
      {status || 'Pending'}
    </span>
  );
};

export default StatusBadge;
