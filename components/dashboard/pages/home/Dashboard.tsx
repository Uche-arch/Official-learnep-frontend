"use client";

import FirstRow from "@/components/dashboard/pages/home/FirstRow";
import SecondRow from "@/components/dashboard/pages/home/SecondRow";
import ThirdRow from "@/components/dashboard/pages/home/ThirdRow";

export default function Dashboard() {
  return (
    <>
      {/* First row */}
      <div className="row gx-5 gx-xl-10">
        <FirstRow />
      </div>
      
      {/* Second row */}
      <div className="row gx-5 gx-xl-10">
        <SecondRow />
      </div>
      
      {/* Third row */}
      <div className="row gx-5 gx-xl-10">
        <ThirdRow />
      </div>
    </>
  );
}
