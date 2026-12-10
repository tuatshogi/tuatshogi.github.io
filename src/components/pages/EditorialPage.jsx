export default function EditorialPage({
  title,
  articleTitle = false,
  titleProps,
  children,
}) {
  return (
    <div className="editorial-page">
      <header className="editorial-page-header" data-stagger-group>
        <div className="editorial-shell editorial-page-header__inner">
          <div className="editorial-page-header__heading" data-stagger-item>
            <h1
              className={`editorial-page-title${articleTitle ? " editorial-page-title--article" : ""}`}
              {...titleProps}
            >
              {title}
            </h1>
          </div>
        </div>
      </header>
      {children}
    </div>
  );
}
