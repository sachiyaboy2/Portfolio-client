import React from "react";
export default function ProjectArt({ index = 0, title }) {
  return (
    <div className={`project-art art-${index % 6}`} aria-hidden="true">
      <div className="mock-window">
        <div className="mock-top">
          <i />
          <i />
          <i />
          <span>{title.toLowerCase().replaceAll(" ", "")}.workspace</span>
        </div>
        <div className="mock-body">
          <aside>
            <div className="mock-logo">{title[0]}</div>
            <b />
            <b />
            <b />
            <b />
          </aside>
          <div className="mock-content">
            <small>WORKSPACE / OVERVIEW</small>
            <strong>{title}</strong>
            <div className="mock-stats">
              <i />
              <i />
              <i />
            </div>
            <div className="mock-chart">
              {[30, 50, 38, 70, 55, 84, 65, 95, 80, 110, 97, 125].map(
                (h, i) => (
                  <b key={i} style={{ height: h }} />
                ),
              )}
            </div>
            <div className="mock-lines">
              <i />
              <i />
              <i />
            </div>
          </div>
        </div>
      </div>
      <span className="concept-label">
        CONCEPT VISUAL · NOT A PRODUCT SCREENSHOT
      </span>
    </div>
  );
}
