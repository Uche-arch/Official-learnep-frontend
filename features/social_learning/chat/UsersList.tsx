"use client";

import { useRef } from "react";
import { UserAvatar } from "@/features/social_learning/ui/elements/UserAvatar";
import avatar300_1 from "@/public/assets/media/avatars/300-1.jpg";
import avatar300_5 from "@/public/assets/media/avatars/300-5.jpg";
import avatar300_9 from "@/public/assets/media/avatars/300-9.jpg";
import avatar300_23 from "@/public/assets/media/avatars/300-23.jpg";
import avatar300_25 from "@/public/assets/media/avatars/300-25.jpg";

interface User {
  name: string;
  email: string;
  time: string;
  avatar?: string;
  unreadCount?: number;
  isOnline?: boolean;
}

const users: User[] = [
  { name: "Melody Macy", email: "melody@altbox.com", time: "1 week" },
  { name: "Max Smith", email: "max@kt.com", time: "2 weeks", avatar: `${avatar300_1.src}` },
  { name: "Sean Bean", email: "sean@dellito.com", time: "3 hrs", avatar: `${avatar300_5.src}`, isOnline: true, unreadCount: 9 },
  { name: "Brian Cox", email: "brian@exchange.com", time: "1 week", avatar: `${avatar300_25.src}` },
  { name: "Mikaela Collins", email: "mik@pex.com", time: "1 week" },
  { name: "Francis Mitcham", email: "f.mit@kpmg.com", time: "1 week", avatar: `${avatar300_9.src}`, isOnline: true },
  { name: "Olivia Wild", email: "olivia@corpmail.com", time: "2 weeks" },
  { name: "Neil Owen", email: "owen.neil@gmail.com", time: "2 weeks" },
  { name: "Dan Wilson", email: "dam@consilting.com", time: "1 day", avatar: `${avatar300_23.src}`, isOnline: true, unreadCount: 5 },
  { name: "Emma Bold", email: "emma@intenso.com", time: "20 hrs" },
];

export default function UsersList() {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  
  return (
    <div className="flex-column flex-lg-row-auto w-100 w-lg-300px w-xl-400px mb-10 mb-lg-0">
      <div className="card card-flush">
        <div className="card-header pt-7 mb-6">
          <form className="w-100 position-relative">
            <i className="ki-duotone ki-magnifier fs-3 text-gray-500 position-absolute top-50 ms-5 translate-middle-y">
              <span className="path1"></span>
              <span className="path2"></span>
            </i>
            <input
              type="text"
              className="form-control form-control-solid px-13"
              name="search"
              placeholder="Search by username or email..."
            />
          </form>
        </div>
        
        <div className="card-body pt-5 flex-grow-1 overflow-auto mb-10">
          <div
            ref={scrollContainerRef}
            style={{ maxHeight: "42vh" }}
            className="position-relative me-n5 pe-5 h-200px h-lg-auto"
          >
            {users.map((user, index) => (
              <div key={user.email} className="d-flex flex-stack py-4">
                <div className="d-flex align-items-center">
                  <UserAvatar
                    src={user.avatar}
                    name={user.name}
                    size="symbol-45px"
                    colorIndex={index % 4}
                  />
                  {user.isOnline && (
                    <div className="symbol-badge bg-success start-100 top-100 border-4 h-8px w-8px ms-n2 mt-n2 position-absolute"></div>
                  )}
                  <div className="ms-5">
                    <a href="#" className="fs-5 fw-bold text-gray-900 text-hover-primary mb-2">
                      {user.name}
                    </a>
                    <div className="fw-semibold text-muted">{user.email}</div>
                  </div>
                </div>
                <div className="d-flex flex-column align-items-end ms-2">
                  <span className="text-muted fs-7 mb-1">{user.time}</span>
                  {user.unreadCount && (
                    <span className="badge badge-sm badge-circle badge-light-danger">{user.unreadCount}</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
