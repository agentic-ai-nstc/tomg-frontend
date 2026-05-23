export function Page({ children, className = "" }) {
  return <div className={`page ${className}`.trim()}>{children}</div>;
}

export function Shell({ children, className = "" }) {
  return <div className={`shell ${className}`.trim()}>{children}</div>;
}

export function Card({ children, className = "", style }) {
  return (
    <div className={`card ${className}`.trim()} style={style}>
      {children}
    </div>
  );
}

export function Grid({ children, className = "" }) {
  return <div className={`grid ${className}`.trim()}>{children}</div>;
}

export function Kicker({ children, className = "" }) {
  return <div className={`kicker ${className}`.trim()}>{children}</div>;
}

export function Title({ children, className = "" }) {
  return <h1 className={`title ${className}`.trim()}>{children}</h1>;
}

export function Subtitle({ children, className = "" }) {
  return <p className={`subtitle ${className}`.trim()}>{children}</p>;
}

export function Badge({ children, className = "" }) {
  return <div className={`badge ${className}`.trim()}>{children}</div>;
}

export function InlinePill({ children, className = "" }) {
  return <div className={`inline-pill ${className}`.trim()}>{children}</div>;
}

export function Notice({ children, className = "" }) {
  return <p className={`notice ${className}`.trim()}>{children}</p>;
}

export function ActionList({ children, className = "", style }) {
  return (
    <div className={`action-list ${className}`.trim()} style={style}>
      {children}
    </div>
  );
}

export function Button({ children, variant = "primary", className = "", ...props }) {
  return (
    <button className={`${variant} ${className}`.trim()} {...props}>
      {children}
    </button>
  );
}

export function Modal({ open, title, children, onClose }) {
  if (!open) return null;
  return (
    <div className="modal-backdrop" role="presentation" onClick={onClose}>
      <div
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onClick={(e) => e.stopPropagation()}
      >
        {title ? <div className="modal-title">{title}</div> : null}
        <div className="modal-body">{children}</div>
      </div>
    </div>
  );
}
