"use client";

import { useMemo } from "react";
import { useRouter } from "next/navigation";
import { Cell, Pie, PieChart, Tooltip } from "recharts";
import { filterByAccess } from "@/components/dashboard/pages/home/utils/filterByAccess";
import { useAuthData } from "@/features/auth/hooks/useAuthData";
import { quickLinks } from "@/components/dashboard/pages/home/utils/quickLinks";
import { useUserStore } from "@/features/users/stores/userStore";
import topGreen from '@/public/assets/media/svg/shapes/top-green.png'

const data = [
  { name: "Admin", value: 2, color: "#EF305E" },
  { name: "Instructor", value: 5, color: "#1B84FF" },
  { name: "Learner", value: 25, color: "#17C653" },
];

export default function FirstRow() {
  const router = useRouter();
  const { currentUser: user } = useUserStore();
  const { viewAsRole } = useAuthData();
  const permissions = useMemo(() => user?.permissions ?? [], [user]);
  
  // Sort data descending order
  const sortedData = useMemo(() => {
    return [...data].sort((a, b) => b.value - a.value);
  }, []);
  
  const totalUsers = sortedData.reduce((sum, item) => sum + item.value, 0);
  
  const visibleLinks = useMemo(
    () => filterByAccess(quickLinks, viewAsRole, permissions),
    [viewAsRole, permissions]
  );
  
  return (
    <>
      {/* First column */}
      <div className="col-xl-4 mb-10">
        <div className="card card-flush h-xl-100">
          {/* Card Header */}
          <div
            className="card-header rounded bgi-no-repeat bgi-size-cover bgi-position-y-top bgi-position-x-center align-items-start h-250px"
            style={{ backgroundImage: `url(${topGreen.src})` }} data-bs-theme="light"
          >
            <h3 className="card-title align-items-start flex-column text-white pt-15">
              <span className="fw-bold fs-2x mb-3">My Tasks</span>
              <div className="fs-4 text-white">
                <span className="opacity-75">You have&nbsp;</span>
                <span className="position-relative d-inline-block">
                  <a href="#"
                     className="link-white opacity-75-hover fw-bold d-block mb-1">
                    4 tasks
                  </a>
                  <span
                    className="position-absolute opacity-50 bottom-0 start-0 border-2 border-body border-bottom w-100"></span>
                </span>
                <span className="opacity-75">&nbsp;to complete</span>
              </div>
            </h3>
          </div>
          
          {/* Card Body */}
          <div className="card-body mt-n20">
            <div className="mt-n20 position-relative">
              <div className="row g-3 g-lg-6">
                <div className="col-6">
                  <div className="bg-gray-100 bg-opacity-70 rounded-2 px-6 py-5 task-tabs-min-height">
                    <div className="symbol symbol-30px me-5 mb-8">
                      <span className="symbol-label">
                        <i className="ki-duotone ki-flask fs-1 text-primary">
                          <span className="path1"></span>
                          <span className="path2"></span>
                        </i>
                      </span>
                    </div>
                    <div className="m-0">
                      <span className="text-gray-700 fw-bolder d-block fs-2qx lh-1 ls-n1 mb-1">
                        {totalUsers}
                      </span>
                      <span className="text-gray-500 fw-semibold fs-6">Active Users</span>
                    </div>
                  </div>
                </div>
                <div className="col-6">
                  <div className="bg-gray-100 bg-opacity-70 rounded-2 px-4 py-4 task-tabs-min-height">
                    <div className="symbol symbol-30px me-5 mb-8">
                      <span className="symbol-label">
                        <i className="ki-duotone ki-bank fs-1 text-primary">
                          <span className="path1"></span>
                          <span className="path2"></span>
                        </i>
                      </span>
                    </div>
                    <div className="m-0">
                      <span
                        className="text-gray-700 fw-bolder d-block fs-2qx lh-1 ls-n1 mb-1">6</span>
                      <span className="text-gray-500 fw-semibold fs-6">Assigned Courses</span>
                    </div>
                  </div>
                </div>
                <div className="col-6">
                  <div className="bg-gray-100 bg-opacity-70 rounded-2 px-6 py-5 task-tabs-min-height">
                    <div className="symbol symbol-30px me-5 mb-8">
                      <span className="symbol-label">
                        <i className="ki-duotone ki-award fs-1 text-primary">
                          <span className="path1"></span>
                          <span className="path2"></span>
                          <span className="path3"></span>
                        </i>
                      </span>
                    </div>
                    <div className="m-0">
                      <span
                        className="text-gray-700 fw-bolder d-block fs-2qx lh-1 ls-n1 mb-1">4%</span>
                      <span className="text-gray-500 fw-semibold fs-6">Completion Rate</span>
                    </div>
                  </div>
                </div>
                <div className="col-6">
                  <div className="bg-gray-100 bg-opacity-70 rounded-2 px-6 py-5 task-tabs-min-height">
                    <div className="symbol symbol-30px me-5 mb-8">
                      <span className="symbol-label">
                        <i className="ki-duotone ki-timer fs-1 text-primary">
                          <span className="path1"></span>
                          <span className="path2"></span>
                          <span className="path3"></span>
                        </i>
                      </span>
                    </div>
                    <div className="m-0">
                      <span
                        className="text-gray-700 fw-bolder d-block fs-2qx lh-1 ls-n1 mb-1">8h 22m</span>
                      <span className="text-gray-500 fw-semibold fs-6">Training Time</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      {/* Second column */}
      <div className="col-xl-4 mb-10">
        <div className="card h-xl-100">
          {/* Card Header */}
          <div className="card-header pt-5 pb-5">
            <h3 className="card-title align-items-start flex-column">
              <span className="card-label fw-bold text-gray-900">Users</span>
              <span className="text-muted mt-1 fw-semibold fs-7">{totalUsers} total users</span>
            </h3>
            <div className="card-toolbar">
              <a href="#" className="btn btn-sm btn-light">All Users</a>
            </div>
          </div>
          
          {/* Card Body */}
          <div className="card-body p-2 d-flex flex-column align-items-center">
            <PieChart width={320} height={320}>
              <Pie
                data={sortedData}
                cx="50%"
                cy="50%"
                innerRadius={80}
                outerRadius={125}
                fill="#8884d8"
                dataKey="value"
              >
                {sortedData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
            
            <div className="row w-100 p-4">
              <div className="col-lg-12 d-flex justify-content-end">
                <ul className="list-group list-group-flush">
                  {sortedData.map((item) => (
                    <li key={item.name} className="flex list-group-item text-sm">
                      <span style={{ color: item.color }}>● {item.name}</span>&nbsp; - &nbsp;
                      <span>{item.value}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      {/* Third column */}
      <div className="col-xl-4 mb-10">
        <div className="card h-xl-100">
          {/* Card Header */}
          <div className="card-header pt-5 pb-5">
            <h3 className="card-title align-items-start flex-column">
              <span className="card-label fw-bold text-gray-900">Quick Links</span>
              <span className="text-muted mt-1 fw-semibold fs-7">Shortcuts</span>
            </h3>
          </div>
          
          {/* Card Body */}
          <div className="card-body pt-6">
            {visibleLinks.map((link, index) => (
              <div key={index}>
                <div className={`d-flex flex-stack pb-6 ${index === 0 ? "pt-2" : "pt-6" }`}>
                  <div className="col-5 d-flex flex-row align-items-center w-100">
                    <div className="symbol symbol-40px me-4">
                      <span className="bg-light p-3 rounded-1">
                        icon
                      </span>
                    </div>
                    <div>
                      <span
                        className="text-gray-800 d-block fs-6 fw-bold cursor-pointer"
                        onClick={() => router.push(link.path)}
                      >
                        {link.name}
                      </span>
                    </div>
                  </div>
                </div>
                
                {index !== visibleLinks.length - 1 && (
                  <div className="separator separator-dashed"></div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
