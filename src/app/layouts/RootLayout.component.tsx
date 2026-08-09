import { Link, Outlet } from "@tanstack/react-router";

import { CURRENT_USER } from "@shared/config";

export function RootLayout() {
  return (
    <>
      <header className="app-header">
        <div className="container app-header__inner">
          <Link to="/" className="app-header__logo">
            <span className="app-header__mark" aria-hidden="true">
              А
            </span>
            Грузовые аукционы
          </Link>
          <div className="app-header__org">
            {CURRENT_USER.organizationName}
          </div>
        </div>
      </header>

      <main className="container page-section">
        <Outlet />
      </main>
    </>
  );
}
