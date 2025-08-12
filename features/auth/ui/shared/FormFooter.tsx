import Link from "next/link";
import Image from "next/image";
import flagUSA from "@/public/assets/media/flags/united-states.svg";
import flagSpain from "@/public/assets/media/flags/spain.svg";
import flagGermany from "@/public/assets/media/flags/germany.svg";
import flagJapan from "@/public/assets/media/flags/japan.svg";
import flagFrance from "@/public/assets/media/flags/france.svg";
import {ROUTES} from "@/lib/constants/routes";

export default function FormFooter() {
  return (
    <div className="d-flex flex-stack">
      <div className="me-10">
        <button
          className="btn btn-flex btn-link btn-color-gray-700 btn-active-color-primary rotate fs-base"
          data-kt-menu-trigger="click" data-kt-menu-placement="bottom-start"
          data-kt-menu-offset="0px, 0px">
          <Image
            data-kt-element="current-lang-flag"
            className="w-20px h-20px rounded me-3"
            src={flagUSA}
            alt=""
          />
          <span data-kt-element="current-lang-name" className="me-1">English</span>
          <i className="ki-duotone ki-down fs-5 text-muted rotate-180 m-0"></i>
        </button>
        
        <div
          className="menu menu-sub menu-sub-dropdown menu-column menu-rounded menu-gray-800 menu-state-bg-light-primary fw-semibold w-200px py-4 fs-7"
          data-kt-menu="true" id="kt_auth_lang_menu">
          <div className="menu-item px-3">
            <a href="#" className="menu-link d-flex px-5" data-kt-lang="English">
              <span className="symbol symbol-20px me-4">
                <Image
                  data-kt-element="lang-flag"
                  className="rounded-1"
                  src={flagUSA}
                  alt=""
                />
              </span>
              <span data-kt-element="lang-name">English</span>
            </a>
          </div>
          <div className="menu-item px-3">
            <a href="#" className="menu-link d-flex px-5" data-kt-lang="Spanish">
              <span className="symbol symbol-20px me-4">
                <Image
                  data-kt-element="lang-flag"
                  className="rounded-1"
                  src={flagSpain}
                  alt=""
                  />
              </span>
              <span data-kt-element="lang-name">Spanish</span>
            </a>
          </div>
          <div className="menu-item px-3">
            <a href="#" className="menu-link d-flex px-5" data-kt-lang="German">
              <span className="symbol symbol-20px me-4">
                <Image
                  data-kt-element="lang-flag"
                  className="rounded-1"
                  src={flagGermany}
                  alt=""
                />
              </span>
              <span data-kt-element="lang-name">German</span>
            </a>
          </div>
          <div className="menu-item px-3">
            <a href="#" className="menu-link d-flex px-5" data-kt-lang="Japanese">
              <span className="symbol symbol-20px me-4">
                <Image
                  data-kt-element="lang-flag"
                  className="rounded-1"
                  src={flagJapan}
                  alt=""
                />
              </span>
              <span data-kt-element="lang-name">Japanese</span>
            </a>
          </div>
          <div className="menu-item px-3">
            <a href="#" className="menu-link d-flex px-5" data-kt-lang="French">
              <span className="symbol symbol-20px me-4">
                <Image
                  data-kt-element="lang-flag"
                  className="rounded-1"
                  src={flagFrance}
                  alt=""
                />
              </span>
              <span data-kt-element="lang-name">French</span>
            </a>
          </div>
        </div>
      </div>
      
      <div className="d-flex fw-semibold text-primary fs-base gap-5">
        <Link href={ROUTES.TERMS_AND_CONDITIONS} target="_blank">Terms</Link>
        <Link href={ROUTES.CONTACT_US} target="_blank">Contact Us</Link>
      </div>
    </div>
  );
};
