import Image from "next/image";
import { useUserStore } from "@/features/users/stores/userStore";
import { badgeClassMap } from "@/features/users/lib/config/BadgeClassMap";
import avatar from "@/public/assets/media/avatars/300-3.jpg";

export default function Explore() {
  const loadAllUsers = useUserStore((state) => state.loadAllUsers);
  const users = loadAllUsers();
  
  return (
    <div className="mt-6">
      <div className="row">
        {users.slice(0, 9).map((user, index) => {
          const userType = user?.roleName?.toLowerCase();
          const badgeClass = badgeClassMap[userType!];
          
          return (
            <div className="col-md-6 col-lg-4 mb-6" key={user.id || index}>
              <div className="card p-4 rounded-1 h-100">
                <div className="d-flex flex-column text-center pt-8">
                  <div className="symbol symbol-40px symbol-lg-70px mb-4">
                    <Image src={avatar.src} width={150} height={150} className="rounded-circle" alt="userAvatar" />
                  </div>
                  <div>
                    <p className="text-gray-800 fw-bold fs-4 mb-1 text-capitalize">
                      {user.fullname}
                    </p>
                    <span className={`badge ${badgeClass} fs-7 fw-semibold`}>
                      {user.roleName}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
