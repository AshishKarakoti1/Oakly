import { Outlet } from "react-router-dom";

const MainLayout = () => {
  return (
    <>
      {/* Navbar will be implemented later */}

      <main className="min-h-screen">
        <Outlet />
      </main>

      {/* Footer will be implemented later */}
    </>
  );
};

export default MainLayout;