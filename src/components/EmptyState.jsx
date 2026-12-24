import { Caping, Produce } from "./Produce";

export function EmptyState({ picture = "keranjang", title, children, action }) {
  return (
    <div className="empty-state">
      {picture === "caping" ? <Caping size={140} /> : <Produce name={picture} size={140} />}
      <h1>{title}</h1>
      <p>{children}</p>
      {action ? (
        <a className="btn btn-primary" href={`#${action.path}`}>
          {action.label}
        </a>
      ) : null}
    </div>
  );
}
