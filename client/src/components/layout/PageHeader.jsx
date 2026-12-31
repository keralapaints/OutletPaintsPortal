/** Page title with an optional description and a slot for controls on the right. */
export default function PageHeader({ title, description, children }) {
  return (
    <header className="page-head">
      <div className="page-head__text">
        <h1 className="page-head__title">{title}</h1>
        {description && <p className="page-head__desc">{description}</p>}
      </div>
      {children && <div className="page-head__actions">{children}</div>}
    </header>
  );
}
