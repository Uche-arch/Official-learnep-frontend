import Link from "next/link";
import Image from "next/image";
import { ROUTES } from "@/lib/constants/routes";
import NavTabs from "@/components/dashboard/topbar/NavTabs";
import UserMenuToggle from "@/components/dashboard/topbar/UserMenuToggle";
import ThemeSwitchIcon from "@/components/dashboard/topbar/ThemeSwitchIcon";
import logo from "@/public/assets/media/learnep_logos/learnep-logo-2.png";

export default function HeaderTopBar() {
  return (
    <div className="header-top d-flex align-items-stretch flex-grow-1">
      <div className="d-flex container-xxl align-items-stretch">
        
        {/* Left side of the top bar */}
        <div className="d-flex align-items-center align-items-lg-stretch me-5 flex-row-fluid">
          {/* Hamburger button in mobile view */}
          <button
            className="d-lg-none btn btn-icon btn-color-white bg-hover-white bg-hover-opacity-10 w-35px h-35px h-md-40px w-md-40px ms-n3 me-2">
            <i className="ki-duotone ki-abstract-14 fs-2">
              <span className="path1"></span>
              <span className="path2"></span>
            </i>
          </button>
          
          {/* Logo Icon */}
          <Link href={ROUTES.DASHBOARD.HOME} className="d-flex align-items-center">
            <Image
              alt="Logo"
              src={logo}
              height="40"
            />
          </Link>
          
          {/* MENUS */}
          <NavTabs />
        </div>
        
        {/* Right side of the top bar */}
        <div className="d-flex align-items-center flex-row-auto">
          {/* Search Icon Feature */}
          {/*<SearchIconFeature />*/}
          
          {/* Activities Icon */}
          {/*<ActivitiesIcon />*/}
          
          {/* Chat Icon */}
          {/*<ChatIcon />*/}
          
          {/* Theme Switch Icon */}
          <ThemeSwitchIcon />
          
          {/* User Menu Toggle */}
          <UserMenuToggle />
        </div>
      </div>
    </div>
  );
}
