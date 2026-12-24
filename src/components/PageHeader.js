import React from "react";

/** Shared header for the authenticated workspace pages. */
export default function PageHeader({ eyebrow, icon, title, description, actions }) {
  return (
    <div className="page-header">
      <div className="page-header-copy">
        {eyebrow && (
          <span className="page-eyebrow">
            {icon} {eyebrow}
          </span>
        )}
        <h2>{title}</h2>
        {description && <p className="page-description">{description}</p>}
      </div>
      {actions && <div className="page-header-actions">{actions}</div>}
    </div>
  );
}
