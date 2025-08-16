import React from "react";
import AsideBrand from "@/features/auth/ui/shared/AsideBrand";

export default function CreateOrganizationLayout({ children }: { children: React.ReactNode } ) {
  return (
    <div className="d-flex auth-bg bgi-size-cover bgi-attachment-fixed bgi-position-center full-height">
      <div className="d-flex flex-column flex-root">
        <style>
          {`
            body { background-image: url('/assets/media/auth/bg10.jpeg'); }
            [data-bs-theme="dark"] body { background-image: url('/assets/media/auth/bg10-dark.jpeg'); }
          `}
        </style>
        
        <div className="d-flex flex-column flex-lg-row flex-column-fluid">
          {/* The aside branding */}
          <AsideBrand />
          
          {children}
        </div>
      </div>
    </div>
  );
};
