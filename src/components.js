import React from "react";

export function Card({ children, label, color }) {
  return (
    <div className="card-container">
      {label && (
        <div className="card-label" style={color ? { color, borderBottomColor: color } : null}>
          {label}
        </div>
      )}
      {children}
    </div>
  );
}

export function Btn({ children, onClick, disabled, color }) {
  const btnStyle = {
    '--btn-bg': `${disabled ? '#2a4468' : color}18`,
    '--btn-border': disabled ? '#1a3354' : color,
    '--btn-color': disabled ? '#2a4468' : color,
  };
  return (
    <button onClick={onClick} disabled={disabled} className="btn-component" style={btnStyle}>
      {children}
    </button>
  );
}

export function Stat({ label, value, color }) {
  return (
    <div className="stat-container">
      <div className="stat-value" style={color ? { '--stat-color': color } : { '--stat-color': 'var(--c-accent)' }}>
        {value}
      </div>
      <div className="stat-label">{label}</div>
    </div>
  );
}

export function NodeCircle({ label, sub, color }) {
  const nodeStyle = {
    '--node-color': color,
    '--node-bg': `${color}18`,
    '--node-shadow': `${color}44`,
  };
  return (
    <div className="node-circle-container">
      <div className="node-circle-box" style={nodeStyle}>
        <div className="node-circle-text" style={{ color }}>{label}</div>
      </div>
      <div className="node-circle-subtext">{sub}</div>
    </div>
  );
}

export function VoteRow({ bit, copies, voted, index }) {
  const rowStyle = {
    animationDelay: `${(index || 0) * 0.05}s`
  };
  return (
    <div className="vote-row-container" style={rowStyle}>
      <div className="vote-bit">{bit}</div>
      <div className="vote-arrow">→</div>
      <div className="vote-copies-box">
        {copies.map((c, i) => (
          <div key={i} className={`vote-copy-item ${c !== bit ? 'error' : 'match'}`}>
            {c}
          </div>
        ))}
      </div>
      <div className="vote-arrow">→</div>
      <div className={`vote-voted-box ${voted === bit ? 'correct' : 'incorrect'}`} style={{ animationDelay: `${(index || 0) * 0.05 + 0.2}s` }}>
        {voted}
      </div>
      {voted !== bit && (
        <div className="vote-status-text error" style={{ animationDelay: `${(index || 0) * 0.05 + 0.3}s` }}>
          ✗ err
        </div>
      )}
      {voted === bit && copies.some(c => c !== bit) && (
        <div className="vote-status-text fixed" style={{ animationDelay: `${(index || 0) * 0.05 + 0.3}s` }}>
          ⚡fixed
        </div>
      )}
    </div>
  );
}

export function QubitGrid({ qubits, activeIdx, showPol, step, polProgress }) {
  return (
    <div className="qubit-grid-container">
      {qubits.slice(0, 96).map((q, i) => {
        const isActive = activeIdx === i;
        const isMatched = q.aBase === q.bBase;
        const drop = (step >= 3) && !isMatched;

        let cellStyle = {
          animation: drop
            ? `popInDim 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards`
            : `jumpIn 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards`
        };

        if (isActive && !drop) {
          cellStyle.background = 'var(--c-accent)';
          cellStyle.border = '1px solid #fff';
          cellStyle.boxShadow = '0 0 20px var(--c-accent), 0 0 10px #fff';
          cellStyle.transform = 'scale(1.15)';
        } else {
          cellStyle.background = q.val === "1" ? 'rgba(139, 92, 246, 0.145)' : 'rgba(0, 229, 255, 0.08)';
          cellStyle.border = `1px solid ${q.val === "1" ? 'rgba(139, 92, 246, 0.4)' : 'rgba(0, 229, 255, 0.26)'}`;
          cellStyle.transform = 'scale(1)';
        }

        let valColor = isActive ? "#000" : (q.val === "1" ? 'var(--c-purple)' : 'var(--c-accent)');
        let baseAColor = isActive ? "#000" : 'var(--c-yellow)';
        let baseBColor = isActive ? "#000" : (isMatched ? 'var(--c-green)' : 'var(--c-red)');

        return (
          <div
            key={i}
            className={`qubit-cell ${showPol ? 'with-pol' : 'normal'} ${isActive && !drop ? 'active' : ''}`}
            style={cellStyle}
          >
            {showPol && (polProgress === undefined || i <= polProgress) && (
              <div className="qubit-symbol" style={{ color: isActive ? "#000" : "inherit" }}>
                {q.pol}
              </div>
            )}
            
            {showPol && (polProgress === undefined || i <= polProgress) && (
              <div className="qubit-base" style={{ color: baseAColor, fontWeight: isActive ? 900 : "normal" }}>
                A: {q.aBase === "rect" ? "⊕" : "⊗"}
              </div>
            )}
            
            {showPol && step >= 3 && (
              <div className="qubit-base" style={{ color: baseBColor, fontWeight: isActive ? 900 : "normal" }}>
                B: {q.bBase === "rect" ? "⊕" : "⊗"}
              </div>
            )}
            
            <div className="qubit-val" style={{ fontSize: showPol ? 10 : 12, color: valColor, marginTop: showPol ? 2 : 0 }}>
              {step >= 3 ? (q.bVal === "1" ? "|1⟩" : "|0⟩") : (q.val === "1" ? "|1⟩" : "|0⟩")}
            </div>
          </div>
        );
      })}
      {qubits.length > 96 && (
        <div
          className="qubit-more-text"
          style={{
            animation: showPol ? "none" : `jumpIn 0.4s forwards`,
            opacity: showPol ? 1 : 0
          }}
        >
          +{qubits.length - 96} more
        </div>
      )}
    </div>
  );
}
