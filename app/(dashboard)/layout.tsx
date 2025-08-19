import React from "react";
import { DataProvider } from "@/features/data/providers/DataProvider";
import "@/styles/plugins/custom/datatables/datatables.bundle.css";

export default function DashboardLayout({ children, }: { children: React.ReactNode }) {
  return (
    <DataProvider>
      <div className="header-extended header-fixed header-tablet-and-mobile-fixed">
        <div className="d-flex flex-column flex-root">
          <div className="page d-flex flex-row flex-column-fluid">
            <div className="wrapper d-flex flex-column flex-row-fluid">
              {/* Navigation menu with dynamic submenu */}
              <div className="header theme-background-green">
              </div>
              
              {/* Render the selected menu page dynamically or show no access message */}
              <div className="d-flex flex-column-fluid align-items-start container-xxl">
                <div className="content flex-row-fluid">
                  {children}
                </div>
              </div>
              
              {/* Footer of the page */}
              <div className="footer py-4 d-flex flex-lg-column" id="kt_footer">
              </div>
            </div>
          </div>
        </div>
      </div>
    </DataProvider>
  );
};
