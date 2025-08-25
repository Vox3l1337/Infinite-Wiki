/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/
import React from 'react';

const LoadingSkeleton: React.FC = () => {
  const barStyle: React.CSSProperties = {
    height: '1rem',
    marginBottom: '0.75rem',
  };

  return (
    <div aria-label="Загрузка контента..." role="progressbar">
      <div className="skeleton-bar" style={{ ...barStyle, width: '100%' }}></div>
      <div className="skeleton-bar" style={{ ...barStyle, width: '83.33%' }}></div>
      <div className="skeleton-bar" style={{ ...barStyle, width: '100%' }}></div>
      <div className="skeleton-bar" style={{ ...barStyle, width: '75%' }}></div>
      <div className="skeleton-bar" style={{ ...barStyle, width: '66.66%' }}></div>
    </div>
  );
};

export default LoadingSkeleton;