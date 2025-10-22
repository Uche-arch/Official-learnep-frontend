"use client";

import Image from "next/image";
import { User } from "@/features/users/lib/types/userTypes";
import { Group } from "@/features/groups/lib/types/groupTypes";
import { useAuthData } from "@/features/auth/hooks/useAuthData";
import CommentInputBox from "@/features/social_learning/ui/elements/CommentInputBox";
import pepsi from "@/public/assets/media/logos/pepsi-logo.jpg";
import avatar from "@/public/assets/media/avatars/300-3.jpg";
import avatar300_2 from "@/public/assets/media/avatars/300-2.jpg";
import avatar300_3 from "@/public/assets/media/avatars/300-3.jpg";
import avatar300_4 from "@/public/assets/media/avatars/300-4.jpg";
import avatar300_6 from "@/public/assets/media/avatars/300-6.jpg";
import avatar300_7 from "@/public/assets/media/avatars/300-7.jpg";
import avatar300_10 from "@/public/assets/media/avatars/300-10.jpg";
import avatar300_11 from "@/public/assets/media/avatars/300-11.jpg";
import avatar300_12 from "@/public/assets/media/avatars/300-12.jpg";
import avatar300_13 from "@/public/assets/media/avatars/300-13.jpg";
import avatar300_20 from "@/public/assets/media/avatars/300-20.jpg";
import avatar300_25 from "@/public/assets/media/avatars/300-25.jpg";
import image10 from "@/public/assets/media/stock/600x600/img-10.jpg";
import image14 from "@/public/assets/media/stock/600x600/img-14.jpg";
import image18 from "@/public/assets/media/stock/600x600/img-18.jpg";
import image21 from "@/public/assets/media/stock/600x600/img-21.jpg";
import image22 from "@/public/assets/media/stock/600x600/img-22.jpg";
import image23 from "@/public/assets/media/stock/600x600/img-23.jpg";
import image30 from "@/public/assets/media/stock/600x600/img-30.jpg";
import image31 from "@/public/assets/media/stock/600x600/img-31.jpg";
import image71 from "@/public/assets/media/stock/600x400/img-71.jpg";
import image79 from "@/public/assets/media/stock/600x400/img-79.jpg";

interface SpaceFeedProps {
  user: User;
  group: Group;
}

export default function SpaceFeed({ user, group }: SpaceFeedProps) {
  const { organization } = useAuthData();
  
  return (
    <>
      <div className="w-100 flex-lg-row-fluid mx-lg-6">
        <div className="d-flex d-lg-none align-items-center justify-content-end mb-10">
          <div className="d-flex align-items-center gap-2">
            <div className="btn btn-icon btn-active-color-primary w-30px h-30px"
                 id="kt_social_start_sidebar_toggle">
              <i className="ki-duotone ki-profile-circle fs-1">
                <span className="path1"></span>
                <span className="path2"></span>
                <span className="path3"></span>
              </i>
            </div>
            <div className="btn btn-icon btn-active-color-primary w-30px h-30px"
                 id="kt_social_end_sidebar_toggle">
              <i className="ki-duotone ki-scroll fs-1">
                <span className="path1"></span>
                <span className="path2"></span>
                <span className="path3"></span>
              </i>
            </div>
          </div>
        </div>
        
        {/* Introductory Heading */}
        <div className="card p-6 d-flex flex-row align-items-center justify-content-between mb-6">
          <div
            className="me-5 rounded"
            style={{
              backgroundImage: `url(${pepsi.src})`,
              backgroundSize: "cover",
              backgroundPosition: "center",
              backgroundRepeat: "no-repeat",
              width: "120px",
              height: "80px",
            }}
          ></div>
          
          <div>
            <h2 className="fs-1 mb-2">{`Welcome to ${organization?.name || "Unidentified Company"} Community!`}</h2>
            <span className="text-muted fs-5">
              We help boost performance and drive growth to organization.
              This community will help you, for real.
            </span>
            <span>{group?.title}</span>
          </div>
        </div>
        
        {/* The chat input field */}
        <CommentInputBox
          userName={user?.username || ""}
          avatarUrl={avatar.src}
        />
        
        <div className="mb-10" id="kt_social_feeds_posts">
          <div className="card card-flush mb-10">
            <div className="card-header pt-9">
              <div className="d-flex align-items-center">
                <div className="symbol symbol-50px me-5">
                  <Image src={avatar300_4.src} className="" alt="" width="100" height="100" />
                </div>
                <div className="flex-grow-1">
                  <a href="#" className="text-gray-800 text-hover-primary fs-4 fw-bold">Grace
                    Logan</a>
                  <span className="text-gray-500 fw-semibold d-block">Yestarday at 5:06 PM</span>
                </div>
              </div>
              <div className="card-toolbar">
                <div className="m-0">
                  <button
                    className="btn btn-icon btn-color-gray-500 btn-active-color-primary me-n4"
                    data-kt-menu-trigger="click" data-kt-menu-placement="bottom-end"
                    data-kt-menu-overflow="true">
                    <i className="ki-duotone ki-dots-square fs-1">
                      <span className="path1"></span>
                      <span className="path2"></span>
                      <span className="path3"></span>
                      <span className="path4"></span>
                    </i>
                  </button>
                  <div
                    className="menu menu-sub menu-sub-dropdown menu-column menu-rounded menu-gray-800 menu-state-bg-light-primary fw-semibold w-200px"
                    data-kt-menu="true">
                    <div className="menu-item px-3">
                      <div
                        className="menu-content fs-6 text-gray-900 fw-bold px-3 py-4">Quick
                        Actions
                      </div>
                    </div>
                    <div className="separator mb-3 opacity-75"></div>
                    <div className="menu-item px-3">
                      <a href="#" className="menu-link px-3">New Ticket</a>
                    </div>
                    <div className="menu-item px-3">
                      <a href="#" className="menu-link px-3">New Customer</a>
                    </div>
                    <div className="menu-item px-3" data-kt-menu-trigger="hover"
                         data-kt-menu-placement="right-start">
                      <a href="#" className="menu-link px-3">
                        <span className="menu-title">New Group</span>
                        <span className="menu-arrow"></span>
                      </a>
                      <div className="menu-sub menu-sub-dropdown w-175px py-4">
                        <div className="menu-item px-3">
                          <a href="#" className="menu-link px-3">Admin Group</a>
                        </div>
                        <div className="menu-item px-3">
                          <a href="#" className="menu-link px-3">Staff Group</a>
                        </div>
                        <div className="menu-item px-3">
                          <a href="#" className="menu-link px-3">Member Group</a>
                        </div>
                      </div>
                    </div>
                    <div className="menu-item px-3">
                      <a href="#" className="menu-link px-3">New Contact</a>
                    </div>
                    <div className="separator mt-3 opacity-75"></div>
                    <div className="menu-item px-3">
                      <div className="menu-content px-3 py-3">
                        <a className="btn btn-primary btn-sm px-4" href="#">Generate
                          Reports</a>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className="card-body">
              <div className="fs-6 fw-normal text-gray-700 mb-5">There are two main approaches
                you
                can take to writing amazing blog post headlines. You can either decide on
                your final headline before outstanding you write the most of the rest of
                your creative post
              </div>
              <div className="row g-7 h-250px h-md-375px">
                <div className="col-6">
                  <a className="d-block card-rounded overlay h-100"
                     data-fslightbox="lightbox-projects"
                     href={image23.src}>
                    <div
                      className="overlay-wrapper bgi-no-repeat bgi-position-center bgi-size-cover card-rounded h-100"
                      style={{backgroundImage: `url(${image23.src})`}}></div>
                    <div className="overlay-layer card-rounded bg-dark bg-opacity-25">
                      <i className="ki-duotone ki-eye fs-3x text-white">
                        <span className="path1"></span>
                        <span className="path2"></span>
                        <span className="path3"></span>
                      </i>
                    </div>
                  </a>
                </div>
                <div className="col-6">
                  <div className="row g-7 h-250px h-md-375px">
                    <div className="col-lg-12">
                      <a className="d-block card-rounded overlay h-100"
                         data-fslightbox="lightbox-projects"
                         href={image22.src}>
                        <div
                          className="overlay-wrapper bgi-no-repeat bgi-position-center bgi-size-cover card-rounded h-100"
                          style={{backgroundImage: `url(${image71.src})`}}></div>
                        <div
                          className="overlay-layer card-rounded bg-dark bg-opacity-25">
                          <i className="ki-duotone ki-eye fs-3x text-white">
                            <span className="path1"></span>
                            <span className="path2"></span>
                            <span className="path3"></span>
                          </i>
                        </div>
                      </a>
                    </div>
                    <div className="col-lg-12">
                      <a className="d-block card-rounded overlay h-100"
                         data-fslightbox="lightbox-projects"
                         href={image21.src}>
                        <div
                          className="overlay-wrapper bgi-no-repeat bgi-position-center bgi-size-cover card-rounded h-100"
                          style={{backgroundImage: `url(${image79.src})`}}></div>
                        <div
                          className="overlay-layer card-rounded bg-dark bg-opacity-25">
                          <i className="ki-duotone ki-eye fs-3x text-white">
                            <span className="path1"></span>
                            <span className="path2"></span>
                            <span className="path3"></span>
                          </i>
                        </div>
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className="card-footer pt-0">
              <div className="mb-6">
                <div className="separator separator-solid"></div>
                <ul className="nav py-3">
                  <li className="nav-item">
                    <a className="nav-link btn btn-sm btn-color-gray-600 btn-active-color-primary btn-active-light-primary fw-bold px-4 me-1 collapsible active"
                       data-bs-toggle="collapse" href="#">
                      <i className="ki-duotone ki-message-text-2 fs-2 me-1">
                        <span className="path1"></span>
                        <span className="path2"></span>
                        <span className="path3"></span>
                      </i>2 Comments</a>
                  </li>
                  <li className="nav-item">
                    <a href="#"
                       className="nav-link btn btn-sm btn-color-gray-600 btn-active-color-primary fw-bold px-4 me-1">
                      <i className="ki-duotone ki-heart fs-2 me-1">
                        <span className="path1"></span>
                        <span className="path2"></span>
                      </i>47k Likes</a>
                  </li>
                  <li className="nav-item">
                    <a href="#"
                       className="nav-link btn btn-sm btn-color-gray-600 btn-active-color-primary fw-bold px-4">
                      <i className="ki-duotone ki-bookmark fs-2 me-1">
                        <span className="path1"></span>
                        <span className="path2"></span>
                      </i>900 Saves</a>
                  </li>
                </ul>
                <div className="separator separator-solid mb-1"></div>
                <div className="collapse show" id="kt_social_feeds_comments_1">
                  <div className="d-flex pt-6">
                    <div className="symbol symbol-45px me-5">
                      <Image src={avatar300_13.src} alt="" width="100" height="100" />
                    </div>
                    <div className="d-flex flex-column flex-row-fluid">
                      <div className="d-flex align-items-center flex-wrap mb-0">
                        <a href="#"
                           className="text-gray-800 text-hover-primary fw-bold me-6">Mr.
                          Anderson</a>
                        <span
                          className="text-gray-500 fw-semibold fs-7 me-5">1 Day ago</span>
                        <a href="#"
                           className="ms-auto text-gray-500 text-hover-primary fw-semibold fs-7">Reply</a>
                      </div>
                      <span className="text-gray-800 fs-7 fw-normal pt-1">Long before you sit dow to put digital pen to paper you need to make sure you have to sit down and write.</span>
                    </div>
                  </div>
                  <div className="d-flex pt-6">
                    <div className="symbol symbol-45px me-5">
                      <Image src={avatar300_2.src} alt="" width="100" height="100" />
                    </div>
                    <div className="d-flex flex-column flex-row-fluid">
                      <div className="d-flex align-items-center flex-wrap mb-0">
                        <a href="#"
                           className="text-gray-800 text-hover-primary fw-bold me-6">Mrs.
                          Anderson</a>
                        <span
                          className="text-gray-500 fw-semibold fs-7 me-5">2 Days ago</span>
                        <a href="#"
                           className="ms-auto text-gray-500 text-hover-primary fw-semibold fs-7">Reply</a>
                      </div>
                      <span className="text-gray-800 fs-7 fw-normal pt-1">Long before you sit dow to put digital pen to paper</span>
                    </div>
                  </div>
                </div>
              </div>
              <div className="d-flex align-items-center">
                <div className="symbol symbol-35px me-3">
                  <Image src={avatar300_3.src} alt="" width="100" height="100" />
                </div>
                <div className="position-relative w-100">
                  <textarea
                    className="form-control form-control-solid border ps-5"
                    rows={1}
                    name="search" value="" data-kt-autosize="true"
                    placeholder="Write your comment.."
                    readOnly
                  >
                  </textarea>
                  <div
                    className="position-absolute top-0 end-0 translate-middle-x mt-1 me-n14">
                    <button
                      className="btn btn-icon btn-sm btn-color-gray-500 btn-active-color-primary w-25px p-0">
                      <i className="ki-duotone ki-paper-clip fs-2"></i>
                    </button>
                    <button
                      className="btn btn-icon btn-sm btn-color-gray-500 btn-active-color-primary w-25px p-0">
                      <i className="ki-duotone ki-like fs-2">
                        <span className="path1"></span>
                        <span className="path2"></span>
                      </i>
                    </button>
                    <button
                      className="btn btn-icon btn-sm btn-color-gray-500 btn-active-color-primary w-25px p-0">
                      <i className="ki-duotone ki-badge fs-2">
                        <span className="path1"></span>
                        <span className="path2"></span>
                        <span className="path3"></span>
                        <span className="path4"></span>
                        <span className="path5"></span>
                      </i>
                    </button>
                    <button
                      className="btn btn-icon btn-sm btn-color-gray-500 btn-active-color-primary w-25px p-0">
                      <i className="ki-duotone ki-geolocation fs-2">
                        <span className="path1"></span>
                        <span className="path2"></span>
                      </i>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div className="card card-flush mb-10">
            <div className="card-header pt-9">
              <div className="d-flex align-items-center">
                <div className="symbol symbol-50px me-5">
                  <Image src={avatar300_7.src} className="" alt="" width="100" height="100" />
                </div>
                <div className="flex-grow-1">
                  <a href="#" className="text-gray-800 text-hover-primary fs-4 fw-bold">Brooklyn
                    Simmons</a>
                  <span
                    className="text-gray-500 fw-semibold d-block">Yestarday at 5:06 PM</span>
                </div>
              </div>
              <div className="card-toolbar">
                <div className="m-0">
                  <button
                    className="btn btn-icon btn-color-gray-500 btn-active-color-primary me-n4"
                    data-kt-menu-trigger="click" data-kt-menu-placement="bottom-end"
                    data-kt-menu-overflow="true">
                    <i className="ki-duotone ki-dots-square fs-1">
                      <span className="path1"></span>
                      <span className="path2"></span>
                      <span className="path3"></span>
                      <span className="path4"></span>
                    </i>
                  </button>
                  <div
                    className="menu menu-sub menu-sub-dropdown menu-column menu-rounded menu-gray-800 menu-state-bg-light-primary fw-semibold w-200px"
                    data-kt-menu="true">
                    <div className="menu-item px-3">
                      <div
                        className="menu-content fs-6 text-gray-900 fw-bold px-3 py-4">Quick
                        Actions
                      </div>
                    </div>
                    <div className="separator mb-3 opacity-75"></div>
                    <div className="menu-item px-3">
                      <a href="#" className="menu-link px-3">New Ticket</a>
                    </div>
                    <div className="menu-item px-3">
                      <a href="#" className="menu-link px-3">New Customer</a>
                    </div>
                    <div className="menu-item px-3" data-kt-menu-trigger="hover"
                         data-kt-menu-placement="right-start">
                      <a href="#" className="menu-link px-3">
                        <span className="menu-title">New Group</span>
                        <span className="menu-arrow"></span>
                      </a>
                      <div className="menu-sub menu-sub-dropdown w-175px py-4">
                        <div className="menu-item px-3">
                          <a href="#" className="menu-link px-3">Admin Group</a>
                        </div>
                        <div className="menu-item px-3">
                          <a href="#" className="menu-link px-3">Staff Group</a>
                        </div>
                        <div className="menu-item px-3">
                          <a href="#" className="menu-link px-3">Member Group</a>
                        </div>
                      </div>
                    </div>
                    <div className="menu-item px-3">
                      <a href="#" className="menu-link px-3">New Contact</a>
                    </div>
                    <div className="separator mt-3 opacity-75"></div>
                    <div className="menu-item px-3">
                      <div className="menu-content px-3 py-3">
                        <a className="btn btn-primary btn-sm px-4" href="#">Generate
                          Reports</a>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className="card-body">
              <div className="fs-6 fw-normal text-gray-700">
                You can either decide on your final headline
                before outstanding you write the most of the
                rest of your creative post
              </div>
            </div>
            <div className="card-footer pt-0">
              <div className="mb-6">
                <div className="separator separator-solid"></div>
                <ul className="nav py-3">
                  <li className="nav-item">
                    <a className="nav-link btn btn-sm btn-color-gray-600 btn-active-color-primary btn-active-light-primary fw-bold px-4 me-1 collapsible"
                       data-bs-toggle="collapse" href="#">
                      <i className="ki-duotone ki-message-text-2 fs-2 me-1">
                        <span className="path1"></span>
                        <span className="path2"></span>
                        <span className="path3"></span>
                      </i>3 Comments</a>
                  </li>
                  <li className="nav-item">
                    <a href="#"
                       className="nav-link btn btn-sm btn-color-gray-600 btn-active-color-primary fw-bold px-4 me-1">
                      <i className="ki-duotone ki-heart fs-2 me-1">
                        <span className="path1"></span>
                        <span className="path2"></span>
                      </i>8 Likes</a>
                  </li>
                  <li className="nav-item">
                    <a href="#"
                       className="nav-link btn btn-sm btn-color-gray-600 btn-active-color-primary fw-bold px-4">
                      <i className="ki-duotone ki-bookmark fs-2 me-1">
                        <span className="path1"></span>
                        <span className="path2"></span>
                      </i>47k Saves</a>
                  </li>
                </ul>
                <div className="separator separator-solid mb-1"></div>
                <div className="collapse" id="kt_social_feeds_comments_2">
                  <div className="d-flex pt-6">
                    <div className="symbol symbol-45px me-5">
                      <Image src={avatar300_13.src} alt="" width="100" height="100" />
                    </div>
                    <div className="d-flex flex-column flex-row-fluid">
                      <div className="d-flex align-items-center flex-wrap mb-0">
                        <a href="#"
                           className="text-gray-800 text-hover-primary fw-bold me-6">Mr.
                          Anderson</a>
                        <span
                          className="text-gray-500 fw-semibold fs-7 me-5">1 Day ago</span>
                        <a href="#"
                           className="ms-auto text-gray-500 text-hover-primary fw-semibold fs-7">Reply</a>
                      </div>
                      <span className="text-gray-800 fs-7 fw-normal pt-1">Long before you sit dow to put digital pen to paper you need to make sure you have to sit down and write.</span>
                    </div>
                  </div>
                  <div className="d-flex pt-6">
                    <div className="symbol symbol-45px me-5">
                      <Image src={avatar300_2.src} alt="" width="100" height="100" />
                    </div>
                    <div className="d-flex flex-column flex-row-fluid">
                      <div className="d-flex align-items-center flex-wrap mb-0">
                        <a href="#"
                           className="text-gray-800 text-hover-primary fw-bold me-6">Mrs.
                          Anderson</a>
                        <span
                          className="text-gray-500 fw-semibold fs-7 me-5">2 Days ago</span>
                        <a href="#"
                           className="ms-auto text-gray-500 text-hover-primary fw-semibold fs-7">Reply</a>
                      </div>
                      <span className="text-gray-800 fs-7 fw-normal pt-1">Long before you sit dow to put digital pen to paper</span>
                    </div>
                  </div>
                  <div className="d-flex pt-6">
                    <div className="symbol symbol-45px me-5">
                      <Image src={avatar300_20.src} alt="" width="100" height="100" />
                    </div>
                    <div className="d-flex flex-column flex-row-fluid">
                      <div className="d-flex align-items-center flex-wrap mb-0">
                        <a href="#"
                           className="text-gray-800 text-hover-primary fw-bold me-6">Alice
                          Danchik</a>
                        <span
                          className="text-gray-500 fw-semibold fs-7 me-5">3 Days ago</span>
                        <a href="#"
                           className="ms-auto text-gray-500 text-hover-primary fw-semibold fs-7">Reply</a>
                      </div>
                      <span className="text-gray-800 fs-7 fw-normal pt-1">Long before you sit dow to put digital pen to paper you need to make sure you have to sit down and write.</span>
                    </div>
                  </div>
                </div>
              </div>
              <div className="d-flex align-items-center">
                <div className="symbol symbol-35px me-3">
                  <Image src={avatar300_3.src} alt="" width="100" height="100" />
                </div>
                <div className="position-relative w-100">
                  <textarea
                    className="form-control form-control-solid border ps-5"
                    rows={1}
                    name="search" value="" data-kt-autosize="true"
                    placeholder="Write your comment.."
                    readOnly
                  ></textarea>
                  <div
                    className="position-absolute top-0 end-0 translate-middle-x mt-1 me-n14">
                    <button
                      className="btn btn-icon btn-sm btn-color-gray-500 btn-active-color-primary w-25px p-0">
                      <i className="ki-duotone ki-paper-clip fs-2"></i>
                    </button>
                    <button
                      className="btn btn-icon btn-sm btn-color-gray-500 btn-active-color-primary w-25px p-0">
                      <i className="ki-duotone ki-like fs-2">
                        <span className="path1"></span>
                        <span className="path2"></span>
                      </i>
                    </button>
                    <button
                      className="btn btn-icon btn-sm btn-color-gray-500 btn-active-color-primary w-25px p-0">
                      <i className="ki-duotone ki-badge fs-2">
                        <span className="path1"></span>
                        <span className="path2"></span>
                        <span className="path3"></span>
                        <span className="path4"></span>
                        <span className="path5"></span>
                      </i>
                    </button>
                    <button
                      className="btn btn-icon btn-sm btn-color-gray-500 btn-active-color-primary w-25px p-0">
                      <i className="ki-duotone ki-geolocation fs-2">
                        <span className="path1"></span>
                        <span className="path2"></span>
                      </i>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div className="card card-flush mb-10">
            <div className="card-header pt-9">
              <div className="d-flex align-items-center">
                <div className="symbol symbol-50px me-5">
                  <div
                    className="symbol-label fs-2 fw-semibold bg-light text-inverse-success">
                    <i className="ki-duotone ki-file-added fs-2x text-primary">
                      <span className="path1"></span>
                      <span className="path2"></span>
                    </i>
                  </div>
                </div>
                <div className="flex-grow-1">
                  <a href="#" className="text-gray-800 text-hover-primary fs-4 fw-bold">Finance
                    Deprt - Annual Report</a>
                  <span
                    className="text-gray-500 fw-semibold d-block">Yestarday at 5:06 PM</span>
                </div>
              </div>
              <div className="card-toolbar">
                <div className="m-0">
                  <button
                    className="btn btn-icon btn-color-gray-500 btn-active-color-primary me-n4"
                    data-kt-menu-trigger="click" data-kt-menu-placement="bottom-end"
                    data-kt-menu-overflow="true">
                    <i className="ki-duotone ki-dots-square fs-1">
                      <span className="path1"></span>
                      <span className="path2"></span>
                      <span className="path3"></span>
                      <span className="path4"></span>
                    </i>
                  </button>
                  <div
                    className="menu menu-sub menu-sub-dropdown menu-column menu-rounded menu-gray-800 menu-state-bg-light-primary fw-semibold w-200px"
                    data-kt-menu="true">
                    <div className="menu-item px-3">
                      <div
                        className="menu-content fs-6 text-gray-900 fw-bold px-3 py-4">Quick
                        Actions
                      </div>
                    </div>
                    <div className="separator mb-3 opacity-75"></div>
                    <div className="menu-item px-3">
                      <a href="#" className="menu-link px-3">New Ticket</a>
                    </div>
                    <div className="menu-item px-3">
                      <a href="#" className="menu-link px-3">New Customer</a>
                    </div>
                    <div className="menu-item px-3" data-kt-menu-trigger="hover"
                         data-kt-menu-placement="right-start">
                      <a href="#" className="menu-link px-3">
                        <span className="menu-title">New Group</span>
                        <span className="menu-arrow"></span>
                      </a>
                      <div className="menu-sub menu-sub-dropdown w-175px py-4">
                        <div className="menu-item px-3">
                          <a href="#" className="menu-link px-3">Admin Group</a>
                        </div>
                        <div className="menu-item px-3">
                          <a href="#" className="menu-link px-3">Staff Group</a>
                        </div>
                        <div className="menu-item px-3">
                          <a href="#" className="menu-link px-3">Member Group</a>
                        </div>
                      </div>
                    </div>
                    <div className="menu-item px-3">
                      <a href="#" className="menu-link px-3">New Contact</a>
                    </div>
                    <div className="separator mt-3 opacity-75"></div>
                    <div className="menu-item px-3">
                      <div className="menu-content px-3 py-3">
                        <a className="btn btn-primary btn-sm px-4" href="#">Generate
                          Reports</a>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className="card-body">
              <div className="fs-6 fw-normal text-gray-700 mb-5">You can either decide on your
                final headline before outstanding you write the most of the rest of your
                creative post
              </div>
              <div className="m-0">
                <iframe className="embed-responsive-item rounded h-300px w-100"
                  src="https://www.youtube.com/embed/TWdDZYNqlg4"
                  allowFullScreen>
                </iframe>
              </div>
            </div>
            <div className="card-footer pt-0">
              <div className="mb-6">
                <div className="separator separator-solid"></div>
                <ul className="nav py-3">
                  <li className="nav-item">
                    <a className="nav-link btn btn-sm btn-color-gray-600 btn-active-color-primary btn-active-light-primary fw-bold px-4 me-1 collapsible"
                       data-bs-toggle="collapse" href="#">
                      <i className="ki-duotone ki-message-text-2 fs-2 me-1">
                        <span className="path1"></span>
                        <span className="path2"></span>
                        <span className="path3"></span>
                      </i>4 Comments</a>
                  </li>
                  <li className="nav-item">
                    <a href="#"
                       className="nav-link btn btn-sm btn-color-gray-600 btn-active-color-primary fw-bold px-4 me-1">
                      <i className="ki-duotone ki-heart fs-2 me-1">
                        <span className="path1"></span>
                        <span className="path2"></span>
                      </i>10k Likes</a>
                  </li>
                  <li className="nav-item">
                    <a href="#"
                       className="nav-link btn btn-sm btn-color-gray-600 btn-active-color-primary fw-bold px-4">
                      <i className="ki-duotone ki-bookmark fs-2 me-1">
                        <span className="path1"></span>
                        <span className="path2"></span>
                      </i>2 Saves</a>
                  </li>
                </ul>
                <div className="separator separator-solid mb-1"></div>
                <div className="collapse" id="kt_social_feeds_comments_3">
                  <div className="d-flex pt-6">
                    <div className="symbol symbol-45px me-5">
                      <Image src={avatar300_13.src} alt="" width="100" height="100" />
                    </div>
                    <div className="d-flex flex-column flex-row-fluid">
                      <div className="d-flex align-items-center flex-wrap mb-0">
                        <a href="#"
                           className="text-gray-800 text-hover-primary fw-bold me-6">Mr.
                          Anderson</a>
                        <span
                          className="text-gray-500 fw-semibold fs-7 me-5">1 Day ago</span>
                        <a href="#"
                           className="ms-auto text-gray-500 text-hover-primary fw-semibold fs-7">Reply</a>
                      </div>
                      <span className="text-gray-800 fs-7 fw-normal pt-1">Long before you sit dow to put digital pen to paper you need to make sure you have to sit down and write.</span>
                    </div>
                  </div>
                  <div className="d-flex pt-6">
                    <div className="symbol symbol-45px me-5">
                      <Image src={avatar300_2.src} alt="" width="100" height="100" />
                    </div>
                    <div className="d-flex flex-column flex-row-fluid">
                      <div className="d-flex align-items-center flex-wrap mb-0">
                        <a href="#"
                           className="text-gray-800 text-hover-primary fw-bold me-6">Mrs.
                          Anderson</a>
                        <span
                          className="text-gray-500 fw-semibold fs-7 me-5">2 Days ago</span>
                        <a href="#"
                           className="ms-auto text-gray-500 text-hover-primary fw-semibold fs-7">Reply</a>
                      </div>
                      <span className="text-gray-800 fs-7 fw-normal pt-1">Long before you sit dow to put digital pen to paper</span>
                    </div>
                  </div>
                  <div className="d-flex pt-6">
                    <div className="symbol symbol-45px me-5">
                      <Image src={avatar300_20.src} alt="" width="100" height="100" />
                    </div>
                    <div className="d-flex flex-column flex-row-fluid">
                      <div className="d-flex align-items-center flex-wrap mb-0">
                        <a href="#"
                           className="text-gray-800 text-hover-primary fw-bold me-6">Alice
                          Danchik</a>
                        <span
                          className="text-gray-500 fw-semibold fs-7 me-5">3 Days ago</span>
                        <a href="#"
                           className="ms-auto text-gray-500 text-hover-primary fw-semibold fs-7">Reply</a>
                      </div>
                      <span className="text-gray-800 fs-7 fw-normal pt-1">Long before you sit dow to put digital pen to paper you need to make sure you have to sit down and write.</span>
                    </div>
                  </div>
                  <div className="d-flex pt-6">
                    <div className="symbol symbol-45px me-5">
                      <Image src={avatar300_6.src} alt="" width="100" height="100" />
                    </div>
                    <div className="d-flex flex-column flex-row-fluid">
                      <div className="d-flex align-items-center flex-wrap mb-0">
                        <a href="#"
                           className="text-gray-800 text-hover-primary fw-bold me-6">Grace
                          Green</a>
                        <span
                          className="text-gray-500 fw-semibold fs-7 me-5">4 Days ago</span>
                        <a href="#"
                           className="ms-auto text-gray-500 text-hover-primary fw-semibold fs-7">Reply</a>
                      </div>
                      <span className="text-gray-800 fs-7 fw-normal pt-1">Long before you sit dow to put digital pen to paper</span>
                    </div>
                  </div>
                </div>
              </div>
              <div className="d-flex align-items-center">
                <div className="symbol symbol-35px me-3">
                  <Image src={avatar300_3.src} alt="" width="100" height="100" />
                </div>
                <div className="position-relative w-100">
                  <textarea
                    className="form-control form-control-solid border ps-5"
                    rows={1}
                    name="search" value="" data-kt-autosize="true"
                    placeholder="Write your comment.."
                    readOnly
                  ></textarea>
                  <div
                    className="position-absolute top-0 end-0 translate-middle-x mt-1 me-n14">
                    <button
                      className="btn btn-icon btn-sm btn-color-gray-500 btn-active-color-primary w-25px p-0">
                      <i className="ki-duotone ki-paper-clip fs-2"></i>
                    </button>
                    <button
                      className="btn btn-icon btn-sm btn-color-gray-500 btn-active-color-primary w-25px p-0">
                      <i className="ki-duotone ki-like fs-2">
                        <span className="path1"></span>
                        <span className="path2"></span>
                      </i>
                    </button>
                    <button
                      className="btn btn-icon btn-sm btn-color-gray-500 btn-active-color-primary w-25px p-0">
                      <i className="ki-duotone ki-badge fs-2">
                        <span className="path1"></span>
                        <span className="path2"></span>
                        <span className="path3"></span>
                        <span className="path4"></span>
                        <span className="path5"></span>
                      </i>
                    </button>
                    <button
                      className="btn btn-icon btn-sm btn-color-gray-500 btn-active-color-primary w-25px p-0">
                      <i className="ki-duotone ki-geolocation fs-2">
                        <span className="path1"></span>
                        <span className="path2"></span>
                      </i>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div className="card card-flush mb-10">
            <div className="card-header pt-9">
              <div className="d-flex align-items-center">
                <div className="symbol symbol-50px me-5">
                  <Image src={avatar300_10.src} className="" alt="" width="100" height="100" />
                </div>
                <div className="flex-grow-1">
                  <a href="#" className="text-gray-800 text-hover-primary fs-4 fw-bold">Ana
                    Lee</a>
                  <span
                    className="text-gray-500 fw-semibold d-block">Yestarday at 5:06 PM</span>
                </div>
              </div>
              <div className="card-toolbar">
                <div className="m-0">
                  <button
                    className="btn btn-icon btn-color-gray-500 btn-active-color-primary me-n4"
                    data-kt-menu-trigger="click" data-kt-menu-placement="bottom-end"
                    data-kt-menu-overflow="true">
                    <i className="ki-duotone ki-dots-square fs-1">
                      <span className="path1"></span>
                      <span className="path2"></span>
                      <span className="path3"></span>
                      <span className="path4"></span>
                    </i>
                  </button>
                  <div
                    className="menu menu-sub menu-sub-dropdown menu-column menu-rounded menu-gray-800 menu-state-bg-light-primary fw-semibold w-200px"
                    data-kt-menu="true">
                    <div className="menu-item px-3">
                      <div
                        className="menu-content fs-6 text-gray-900 fw-bold px-3 py-4">Quick
                        Actions
                      </div>
                    </div>
                    <div className="separator mb-3 opacity-75"></div>
                    <div className="menu-item px-3">
                      <a href="#" className="menu-link px-3">New Ticket</a>
                    </div>
                    <div className="menu-item px-3">
                      <a href="#" className="menu-link px-3">New Customer</a>
                    </div>
                    <div className="menu-item px-3" data-kt-menu-trigger="hover"
                         data-kt-menu-placement="right-start">
                      <a href="#" className="menu-link px-3">
                        <span className="menu-title">New Group</span>
                        <span className="menu-arrow"></span>
                      </a>
                      <div className="menu-sub menu-sub-dropdown w-175px py-4">
                        <div className="menu-item px-3">
                          <a href="#" className="menu-link px-3">Admin Group</a>
                        </div>
                        <div className="menu-item px-3">
                          <a href="#" className="menu-link px-3">Staff Group</a>
                        </div>
                        <div className="menu-item px-3">
                          <a href="#" className="menu-link px-3">Member Group</a>
                        </div>
                      </div>
                    </div>
                    <div className="menu-item px-3">
                      <a href="#" className="menu-link px-3">New Contact</a>
                    </div>
                    <div className="separator mt-3 opacity-75"></div>
                    <div className="menu-item px-3">
                      <div className="menu-content px-3 py-3">
                        <a className="btn btn-primary btn-sm px-4" href="#">Generate
                          Reports</a>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className="card-body">
              <div className="fs-6 fw-normal text-gray-700">
                You can either decide on your final headline
                before outstanding you write the most of the
                rest of your creative post
              </div>
            </div>
            <div className="card-footer pt-0">
              <div className="mb-6">
                <div className="separator separator-solid"></div>
                <ul className="nav py-3">
                  <li className="nav-item">
                    <a className="nav-link btn btn-sm btn-color-gray-600 btn-active-color-primary btn-active-light-primary fw-bold px-4 me-1 collapsible"
                       data-bs-toggle="collapse" href="#">
                      <i className="ki-duotone ki-message-text-2 fs-2 me-1">
                        <span className="path1"></span>
                        <span className="path2"></span>
                        <span className="path3"></span>
                      </i>10 Comments</a>
                  </li>
                  <li className="nav-item">
                    <a href="#"
                       className="nav-link btn btn-sm btn-color-gray-600 btn-active-color-primary fw-bold px-4 me-1">
                      <i className="ki-duotone ki-heart fs-2 me-1">
                        <span className="path1"></span>
                        <span className="path2"></span>
                      </i>10k Likes</a>
                  </li>
                  <li className="nav-item">
                    <a href="#"
                       className="nav-link btn btn-sm btn-color-gray-600 btn-active-color-primary fw-bold px-4">
                      <i className="ki-duotone ki-bookmark fs-2 me-1">
                        <span className="path1"></span>
                        <span className="path2"></span>
                      </i>3k Saves</a>
                  </li>
                </ul>
                <div className="separator separator-solid mb-1"></div>
                <div className="collapse" id="kt_social_feeds_comments_4">
                  <div className="d-flex pt-6">
                    <div className="symbol symbol-45px me-5">
                      <Image src={avatar300_13.src} alt="" width="100" height="100" />
                    </div>
                    <div className="d-flex flex-column flex-row-fluid">
                      <div className="d-flex align-items-center flex-wrap mb-0">
                        <a href="#"
                           className="text-gray-800 text-hover-primary fw-bold me-6">Mr.
                          Anderson</a>
                        <span
                          className="text-gray-500 fw-semibold fs-7 me-5">1 Day ago</span>
                        <a href="#"
                           className="ms-auto text-gray-500 text-hover-primary fw-semibold fs-7">Reply</a>
                      </div>
                      <span className="text-gray-800 fs-7 fw-normal pt-1">Long before you sit dow to put digital pen to paper you need to make sure you have to sit down and write.</span>
                    </div>
                  </div>
                  <div className="d-flex pt-6">
                    <div className="symbol symbol-45px me-5">
                      <Image src={avatar300_2.src} alt="" width="100" height="100" />
                    </div>
                    <div className="d-flex flex-column flex-row-fluid">
                      <div className="d-flex align-items-center flex-wrap mb-0">
                        <a href="#"
                           className="text-gray-800 text-hover-primary fw-bold me-6">Mrs.
                          Anderson</a>
                        <span
                          className="text-gray-500 fw-semibold fs-7 me-5">2 Days ago</span>
                        <a href="#"
                           className="ms-auto text-gray-500 text-hover-primary fw-semibold fs-7">Reply</a>
                      </div>
                      <span className="text-gray-800 fs-7 fw-normal pt-1">Long before you sit dow to put digital pen to paper</span>
                    </div>
                  </div>
                  <div className="d-flex pt-6">
                    <div className="symbol symbol-45px me-5">
                      <Image src={avatar300_20.src} alt="" width="100" height="100" />
                    </div>
                    <div className="d-flex flex-column flex-row-fluid">
                      <div className="d-flex align-items-center flex-wrap mb-0">
                        <a href="#"
                           className="text-gray-800 text-hover-primary fw-bold me-6">Alice
                          Danchik</a>
                        <span
                          className="text-gray-500 fw-semibold fs-7 me-5">3 Days ago</span>
                        <a href="#"
                           className="ms-auto text-gray-500 text-hover-primary fw-semibold fs-7">Reply</a>
                      </div>
                      <span className="text-gray-800 fs-7 fw-normal pt-1">Long before you sit dow to put digital pen to paper you need to make sure you have to sit down and write.</span>
                    </div>
                  </div>
                  <div className="d-flex pt-6">
                    <div className="symbol symbol-45px me-5">
                      <Image src={avatar300_6.src} alt="" width="100" height="100" />
                    </div>
                    <div className="d-flex flex-column flex-row-fluid">
                      <div className="d-flex align-items-center flex-wrap mb-0">
                        <a href="#"
                           className="text-gray-800 text-hover-primary fw-bold me-6">Grace
                          Green</a>
                        <span
                          className="text-gray-500 fw-semibold fs-7 me-5">4 Days ago</span>
                        <a href="#"
                           className="ms-auto text-gray-500 text-hover-primary fw-semibold fs-7">Reply</a>
                      </div>
                      <span className="text-gray-800 fs-7 fw-normal pt-1">Long before you sit dow to put digital pen to paper</span>
                    </div>
                  </div>
                  <div className="d-flex pt-6">
                    <div className="symbol symbol-45px me-5">
                      <Image src={avatar300_25.src} alt="" width="100" height="100" />
                    </div>
                    <div className="d-flex flex-column flex-row-fluid">
                      <div className="d-flex align-items-center flex-wrap mb-0">
                        <a href="#"
                           className="text-gray-800 text-hover-primary fw-bold me-6">Mat
                          Dillon</a>
                        <span
                          className="text-gray-500 fw-semibold fs-7 me-5">5 Days ago</span>
                        <a href="#"
                           className="ms-auto text-gray-500 text-hover-primary fw-semibold fs-7">Reply</a>
                      </div>
                      <span className="text-gray-800 fs-7 fw-normal pt-1">Long before you sit dow to put digital pen to paper you need to make sure you have to sit down and write.</span>
                    </div>
                  </div>
                </div>
              </div>
              <div className="d-flex align-items-center">
                <div className="symbol symbol-35px me-3">
                  <Image src={avatar300_3.src} alt="" width="100" height="100" />
                </div>
                <div className="position-relative w-100">
                  <textarea
                    className="form-control form-control-solid border ps-5"
                    rows={1}
                    name="search" value="" data-kt-autosize="true"
                    placeholder="Write your comment.."
                    readOnly
                  ></textarea>
                  <div
                    className="position-absolute top-0 end-0 translate-middle-x mt-1 me-n14">
                    <button
                      className="btn btn-icon btn-sm btn-color-gray-500 btn-active-color-primary w-25px p-0">
                      <i className="ki-duotone ki-paper-clip fs-2"></i>
                    </button>
                    <button
                      className="btn btn-icon btn-sm btn-color-gray-500 btn-active-color-primary w-25px p-0">
                      <i className="ki-duotone ki-like fs-2">
                        <span className="path1"></span>
                        <span className="path2"></span>
                      </i>
                    </button>
                    <button
                      className="btn btn-icon btn-sm btn-color-gray-500 btn-active-color-primary w-25px p-0">
                      <i className="ki-duotone ki-badge fs-2">
                        <span className="path1"></span>
                        <span className="path2"></span>
                        <span className="path3"></span>
                        <span className="path4"></span>
                        <span className="path5"></span>
                      </i>
                    </button>
                    <button
                      className="btn btn-icon btn-sm btn-color-gray-500 btn-active-color-primary w-25px p-0">
                      <i className="ki-duotone ki-geolocation fs-2">
                        <span className="path1"></span>
                        <span className="path2"></span>
                      </i>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div className="d-none" id="kt_social_feeds_more_posts">
            <div className="card card-flush mb-10">
              <div className="card-header pt-9">
                <div className="d-flex align-items-center">
                  <div className="symbol symbol-50px me-5">
                    <Image src={avatar300_11.src} className="" alt="" width="100" height="100" />
                  </div>
                  <div className="flex-grow-1">
                    <a href="#"
                       className="text-gray-800 text-hover-primary fs-4 fw-bold">Stive
                      Strong</a>
                    <span
                      className="text-gray-500 fw-semibold d-block">Yestarday at 3:30 PM</span>
                  </div>
                </div>
                <div className="card-toolbar">
                  <div className="m-0">
                    <button
                      className="btn btn-icon btn-color-gray-500 btn-active-color-primary me-n4"
                      data-kt-menu-trigger="click" data-kt-menu-placement="bottom-end"
                      data-kt-menu-overflow="true">
                      <i className="ki-duotone ki-dots-square fs-1">
                        <span className="path1"></span>
                        <span className="path2"></span>
                        <span className="path3"></span>
                        <span className="path4"></span>
                      </i>
                    </button>
                    <div
                      className="menu menu-sub menu-sub-dropdown menu-column menu-rounded menu-gray-800 menu-state-bg-light-primary fw-semibold w-200px"
                      data-kt-menu="true">
                      <div className="menu-item px-3">
                        <div
                          className="menu-content fs-6 text-gray-900 fw-bold px-3 py-4">Quick
                          Actions
                        </div>
                      </div>
                      <div className="separator mb-3 opacity-75"></div>
                      <div className="menu-item px-3">
                        <a href="#" className="menu-link px-3">New Ticket</a>
                      </div>
                      <div className="menu-item px-3">
                        <a href="#" className="menu-link px-3">New Customer</a>
                      </div>
                      <div className="menu-item px-3" data-kt-menu-trigger="hover"
                           data-kt-menu-placement="right-start">
                        <a href="#" className="menu-link px-3">
                          <span className="menu-title">New Group</span>
                          <span className="menu-arrow"></span>
                        </a>
                        <div className="menu-sub menu-sub-dropdown w-175px py-4">
                          <div className="menu-item px-3">
                            <a href="#" className="menu-link px-3">Admin
                              Group</a>
                          </div>
                          <div className="menu-item px-3">
                            <a href="#" className="menu-link px-3">Staff
                              Group</a>
                          </div>
                          <div className="menu-item px-3">
                            <a href="#" className="menu-link px-3">Member
                              Group</a>
                          </div>
                        </div>
                      </div>
                      <div className="menu-item px-3">
                        <a href="#" className="menu-link px-3">New Contact</a>
                      </div>
                      <div className="separator mt-3 opacity-75"></div>
                      <div className="menu-item px-3">
                        <div className="menu-content px-3 py-3">
                          <a className="btn btn-primary btn-sm px-4" href="#">Generate
                            Reports</a>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="card-body">
                <div className="fs-6 fw-normal text-gray-700 mb-5">
                  You can either decide on your final headline before outstanding.
                </div>
                <div className="row g-3 g-lg-6">
                  <div className="col-md-6 col-lg-4">
                    <a href="">
                      <Image src={image14.src}
                           className="rounded w-100" alt="" width="100" height="100" />
                    </a>
                  </div>
                  <div className="col-md-6 col-lg-4">
                    <a href="">
                      <Image src={image10.src}
                           className="rounded w-100" alt="" width="100" height="100" />
                    </a>
                  </div>
                  <div className="col-md-6 col-lg-4">
                    <a href="">
                      <Image src={image18.src}
                           className="rounded w-100" alt="" width="100" height="100" />
                    </a>
                  </div>
                  <div className="col-md-6 col-lg-4">
                    <a href="">
                      <Image src={image30.src}
                           className="rounded w-100" alt="" width="100" height="100" />
                    </a>
                  </div>
                  <div className="col-md-6 col-lg-4">
                    <a href="">
                      <Image src={image31.src}
                           className="rounded w-100" alt="" width="100" height="100" />
                    </a>
                  </div>
                </div>
              </div>
              <div className="card-footer pt-0">
                <div className="mb-6">
                  <div className="separator separator-solid"></div>
                  <ul className="nav py-3">
                    <li className="nav-item">
                      <a className="nav-link btn btn-sm btn-color-gray-600 btn-active-color-primary btn-active-light-primary fw-bold px-4 me-1 collapsible"
                         data-bs-toggle="collapse" href="#">
                        <i className="ki-duotone ki-message-text-2 fs-2 me-1">
                          <span className="path1"></span>
                          <span className="path2"></span>
                          <span className="path3"></span>
                        </i>3 Comments</a>
                    </li>
                    <li className="nav-item">
                      <a href="#"
                         className="nav-link btn btn-sm btn-color-gray-600 btn-active-color-primary fw-bold px-4 me-1">
                        <i className="ki-duotone ki-heart fs-2 me-1">
                          <span className="path1"></span>
                          <span className="path2"></span>
                        </i>15k Likes</a>
                    </li>
                    <li className="nav-item">
                      <a href="#"
                         className="nav-link btn btn-sm btn-color-gray-600 btn-active-color-primary fw-bold px-4">
                        <i className="ki-duotone ki-bookmark fs-2 me-1">
                          <span className="path1"></span>
                          <span className="path2"></span>
                        </i>3.8k Saves</a>
                    </li>
                  </ul>
                  <div className="separator separator-solid mb-1"></div>
                  <div className="collapse" id="kt_social_feeds_comments_5">
                    <div className="d-flex pt-6">
                      <div className="symbol symbol-45px me-5">
                        <Image src={avatar300_13.src} alt="" width="100" height="100" />
                      </div>
                      <div className="d-flex flex-column flex-row-fluid">
                        <div className="d-flex align-items-center flex-wrap mb-0">
                          <a href="#"
                             className="text-gray-800 text-hover-primary fw-bold me-6">Mr.
                            Anderson</a>
                          <span
                            className="text-gray-500 fw-semibold fs-7 me-5">1 Day ago</span>
                          <a href="#"
                             className="ms-auto text-gray-500 text-hover-primary fw-semibold fs-7">Reply</a>
                        </div>
                        <span className="text-gray-800 fs-7 fw-normal pt-1">Long before you sit dow to put digital pen to paper you need to make sure you have to sit down and write.</span>
                      </div>
                    </div>
                    <div className="d-flex pt-6">
                      <div className="symbol symbol-45px me-5">
                        <Image src={avatar300_2.src} alt="" width="100" height="100" />
                      </div>
                      <div className="d-flex flex-column flex-row-fluid">
                        <div className="d-flex align-items-center flex-wrap mb-0">
                          <a href="#"
                             className="text-gray-800 text-hover-primary fw-bold me-6">Mrs.
                            Anderson</a>
                          <span
                            className="text-gray-500 fw-semibold fs-7 me-5">2 Days ago</span>
                          <a href="#"
                             className="ms-auto text-gray-500 text-hover-primary fw-semibold fs-7">Reply</a>
                        </div>
                        <span className="text-gray-800 fs-7 fw-normal pt-1">Long before you sit dow to put digital pen to paper</span>
                      </div>
                    </div>
                    <div className="d-flex pt-6">
                      <div className="symbol symbol-45px me-5">
                        <Image src={avatar300_20.src} alt="" width="100" height="100" />
                      </div>
                      <div className="d-flex flex-column flex-row-fluid">
                        <div className="d-flex align-items-center flex-wrap mb-0">
                          <a href="#"
                             className="text-gray-800 text-hover-primary fw-bold me-6">Alice
                            Danchik</a>
                          <span
                            className="text-gray-500 fw-semibold fs-7 me-5">3 Days ago</span>
                          <a href="#"
                             className="ms-auto text-gray-500 text-hover-primary fw-semibold fs-7">Reply</a>
                        </div>
                        <span className="text-gray-800 fs-7 fw-normal pt-1">Long before you sit dow to put digital pen to paper you need to make sure you have to sit down and write.</span>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="d-flex align-items-center">
                  <div className="symbol symbol-35px me-3">
                    <Image src={avatar300_3.src} alt="" width="100" height="100" />
                  </div>
                  <div className="position-relative w-100">
                    <textarea
                      className="form-control form-control-solid border ps-5"
                      rows={1} name="search" value="" data-kt-autosize="true"
                      placeholder="Write your comment.."
                      readOnly
                    ></textarea>
                    <div
                      className="position-absolute top-0 end-0 translate-middle-x mt-1 me-n14">
                      <button
                        className="btn btn-icon btn-sm btn-color-gray-500 btn-active-color-primary w-25px p-0">
                        <i className="ki-duotone ki-paper-clip fs-2"></i>
                      </button>
                      <button
                        className="btn btn-icon btn-sm btn-color-gray-500 btn-active-color-primary w-25px p-0">
                        <i className="ki-duotone ki-like fs-2">
                          <span className="path1"></span>
                          <span className="path2"></span>
                        </i>
                      </button>
                      <button
                        className="btn btn-icon btn-sm btn-color-gray-500 btn-active-color-primary w-25px p-0">
                        <i className="ki-duotone ki-badge fs-2">
                          <span className="path1"></span>
                          <span className="path2"></span>
                          <span className="path3"></span>
                          <span className="path4"></span>
                          <span className="path5"></span>
                        </i>
                      </button>
                      <button
                        className="btn btn-icon btn-sm btn-color-gray-500 btn-active-color-primary w-25px p-0">
                        <i className="ki-duotone ki-geolocation fs-2">
                          <span className="path1"></span>
                          <span className="path2"></span>
                        </i>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className="card card-flush mb-10">
              <div className="card-header pt-9">
                <div className="d-flex align-items-center">
                  <div className="symbol symbol-50px me-5">
                    <Image src={avatar300_12.src} className="" alt="" width="100" height="100" />
                  </div>
                  <div className="flex-grow-1">
                    <a href="#"
                       className="text-gray-800 text-hover-primary fs-4 fw-bold">Lara
                      Nilson</a>
                    <span className="text-gray-500 fw-semibold d-block">Yestarday at 10:10 AM</span>
                  </div>
                </div>
                <div className="card-toolbar">
                  <div className="m-0">
                    <button
                      className="btn btn-icon btn-color-gray-500 btn-active-color-primary me-n4"
                      data-kt-menu-trigger="click" data-kt-menu-placement="bottom-end"
                      data-kt-menu-overflow="true">
                      <i className="ki-duotone ki-dots-square fs-1">
                        <span className="path1"></span>
                        <span className="path2"></span>
                        <span className="path3"></span>
                        <span className="path4"></span>
                      </i>
                    </button>
                    <div
                      className="menu menu-sub menu-sub-dropdown menu-column menu-rounded menu-gray-800 menu-state-bg-light-primary fw-semibold w-200px"
                      data-kt-menu="true">
                      <div className="menu-item px-3">
                        <div
                          className="menu-content fs-6 text-gray-900 fw-bold px-3 py-4">Quick
                          Actions
                        </div>
                      </div>
                      <div className="separator mb-3 opacity-75"></div>
                      <div className="menu-item px-3">
                        <a href="#" className="menu-link px-3">New Ticket</a>
                      </div>
                      <div className="menu-item px-3">
                        <a href="#" className="menu-link px-3">New Customer</a>
                      </div>
                      <div className="menu-item px-3" data-kt-menu-trigger="hover"
                           data-kt-menu-placement="right-start">
                        <a href="#" className="menu-link px-3">
                          <span className="menu-title">New Group</span>
                          <span className="menu-arrow"></span>
                        </a>
                        <div className="menu-sub menu-sub-dropdown w-175px py-4">
                          <div className="menu-item px-3">
                            <a href="#" className="menu-link px-3">Admin
                              Group</a>
                          </div>
                          <div className="menu-item px-3">
                            <a href="#" className="menu-link px-3">Staff
                              Group</a>
                          </div>
                          <div className="menu-item px-3">
                            <a href="#" className="menu-link px-3">Member
                              Group</a>
                          </div>
                        </div>
                      </div>
                      <div className="menu-item px-3">
                        <a href="#" className="menu-link px-3">New Contact</a>
                      </div>
                      <div className="separator mt-3 opacity-75"></div>
                      <div className="menu-item px-3">
                        <div className="menu-content px-3 py-3">
                          <a className="btn btn-primary btn-sm px-4" href="#">Generate
                            Reports</a>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="card-body">
                <div className="fs-6 fw-normal text-gray-700">You can either decide on your
                  final headline before outstanding you write the most of the rest of your
                  creative post
                </div>
              </div>
              <div className="card-footer pt-0">
                <div className="mb-6">
                  <div className="separator separator-solid"></div>
                  <ul className="nav py-3">
                    <li className="nav-item">
                      <a className="nav-link btn btn-sm btn-color-gray-600 btn-active-color-primary btn-active-light-primary fw-bold px-4 me-1 collapsible"
                         data-bs-toggle="collapse" href="#">
                        <i className="ki-duotone ki-message-text-2 fs-2 me-1">
                          <span className="path1"></span>
                          <span className="path2"></span>
                          <span className="path3"></span>
                        </i>2 Comments</a>
                    </li>
                    <li className="nav-item">
                      <a href="#"
                         className="nav-link btn btn-sm btn-color-gray-600 btn-active-color-primary fw-bold px-4 me-1">
                        <i className="ki-duotone ki-heart fs-2 me-1">
                          <span className="path1"></span>
                          <span className="path2"></span>
                        </i>14k Likes</a>
                    </li>
                    <li className="nav-item">
                      <a href="#"
                         className="nav-link btn btn-sm btn-color-gray-600 btn-active-color-primary fw-bold px-4">
                        <i className="ki-duotone ki-bookmark fs-2 me-1">
                          <span className="path1"></span>
                          <span className="path2"></span>
                        </i>7.5k Saves</a>
                    </li>
                  </ul>
                  <div className="separator separator-solid mb-1"></div>
                  <div className="collapse" id="kt_social_feeds_comments_6">
                    <div className="d-flex pt-6">
                      <div className="symbol symbol-45px me-5">
                        <Image src={avatar300_13.src} alt="" width="100" height="100" />
                      </div>
                      <div className="d-flex flex-column flex-row-fluid">
                        <div className="d-flex align-items-center flex-wrap mb-0">
                          <a href="#"
                             className="text-gray-800 text-hover-primary fw-bold me-6">Mr.
                            Anderson</a>
                          <span
                            className="text-gray-500 fw-semibold fs-7 me-5">1 Day ago</span>
                          <a href="#"
                             className="ms-auto text-gray-500 text-hover-primary fw-semibold fs-7">Reply</a>
                        </div>
                        <span className="text-gray-800 fs-7 fw-normal pt-1">Long before you sit dow to put digital pen to paper you need to make sure you have to sit down and write.</span>
                      </div>
                    </div>
                    <div className="d-flex pt-6">
                      <div className="symbol symbol-45px me-5">
                        <Image src={avatar300_2.src} alt="" width="100" height="100" />
                      </div>
                      <div className="d-flex flex-column flex-row-fluid">
                        <div className="d-flex align-items-center flex-wrap mb-0">
                          <a href="#"
                             className="text-gray-800 text-hover-primary fw-bold me-6">Mrs.
                            Anderson</a>
                          <span
                            className="text-gray-500 fw-semibold fs-7 me-5">2 Days ago</span>
                          <a href="#"
                             className="ms-auto text-gray-500 text-hover-primary fw-semibold fs-7">Reply</a>
                        </div>
                        <span className="text-gray-800 fs-7 fw-normal pt-1">Long before you sit dow to put digital pen to paper</span>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="d-flex align-items-center">
                  <div className="symbol symbol-35px me-3">
                    <Image src={avatar300_3.src} alt="" width="100" height="100" />
                  </div>
                  <div className="position-relative w-100">
                    <textarea
                      className="form-control form-control-solid border ps-5"
                      rows={1} name="search" value="" data-kt-autosize="true"
                      placeholder="Write your comment.."
                      readOnly
                    ></textarea>
                    <div
                      className="position-absolute top-0 end-0 translate-middle-x mt-1 me-n14">
                      <button
                        className="btn btn-icon btn-sm btn-color-gray-500 btn-active-color-primary w-25px p-0">
                        <i className="ki-duotone ki-paper-clip fs-2"></i>
                      </button>
                      <button
                        className="btn btn-icon btn-sm btn-color-gray-500 btn-active-color-primary w-25px p-0">
                        <i className="ki-duotone ki-like fs-2">
                          <span className="path1"></span>
                          <span className="path2"></span>
                        </i>
                      </button>
                      <button
                        className="btn btn-icon btn-sm btn-color-gray-500 btn-active-color-primary w-25px p-0">
                        <i className="ki-duotone ki-badge fs-2">
                          <span className="path1"></span>
                          <span className="path2"></span>
                          <span className="path3"></span>
                          <span className="path4"></span>
                          <span className="path5"></span>
                        </i>
                      </button>
                      <button
                        className="btn btn-icon btn-sm btn-color-gray-500 btn-active-color-primary w-25px p-0">
                        <i className="ki-duotone ki-geolocation fs-2">
                          <span className="path1"></span>
                          <span className="path2"></span>
                        </i>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="d-none" id="kt_social_feeds_new_post">
          <div className="card card-flush mb-10">
            <div className="card-header pt-9">
              <div className="d-flex align-items-center">
                <div className="symbol symbol-50px me-5">
                  <Image src={avatar300_3.src} className="" alt="" width="100" height="100" />
                </div>
                <div className="flex-grow-1">
                  <a href="#" className="text-gray-800 text-hover-primary fs-4 fw-bold">Jerry
                    Kane</a>
                  <span
                    className="text-gray-500 fw-semibold d-block">Yestarday at 5:06 PM</span>
                </div>
              </div>
              <div className="card-toolbar">
                <div className="m-0">
                  <button
                    className="btn btn-icon btn-color-gray-500 btn-active-color-primary me-n4"
                    data-kt-menu-trigger="click" data-kt-menu-placement="bottom-end"
                    data-kt-menu-overflow="true">
                    <i className="ki-duotone ki-dots-square fs-1">
                      <span className="path1"></span>
                      <span className="path2"></span>
                      <span className="path3"></span>
                      <span className="path4"></span>
                    </i>
                  </button>
                  <div
                    className="menu menu-sub menu-sub-dropdown menu-column menu-rounded menu-gray-800 menu-state-bg-light-primary fw-semibold w-200px"
                    data-kt-menu="true">
                    <div className="menu-item px-3">
                      <div
                        className="menu-content fs-6 text-gray-900 fw-bold px-3 py-4">Quick
                        Actions
                      </div>
                    </div>
                    <div className="separator mb-3 opacity-75"></div>
                    <div className="menu-item px-3">
                      <a href="#" className="menu-link px-3">New Ticket</a>
                    </div>
                    <div className="menu-item px-3">
                      <a href="#" className="menu-link px-3">New Customer</a>
                    </div>
                    <div className="menu-item px-3" data-kt-menu-trigger="hover"
                         data-kt-menu-placement="right-start">
                      <a href="#" className="menu-link px-3">
                        <span className="menu-title">New Group</span>
                        <span className="menu-arrow"></span>
                      </a>
                      <div className="menu-sub menu-sub-dropdown w-175px py-4">
                        <div className="menu-item px-3">
                          <a href="#" className="menu-link px-3">Admin Group</a>
                        </div>
                        <div className="menu-item px-3">
                          <a href="#" className="menu-link px-3">Staff Group</a>
                        </div>
                        <div className="menu-item px-3">
                          <a href="#" className="menu-link px-3">Member Group</a>
                        </div>
                      </div>
                    </div>
                    <div className="menu-item px-3">
                      <a href="#" className="menu-link px-3">New Contact</a>
                    </div>
                    <div className="separator mt-3 opacity-75"></div>
                    <div className="menu-item px-3">
                      <div className="menu-content px-3 py-3">
                        <a className="btn btn-primary btn-sm px-4" href="#">Generate
                          Reports</a>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className="card-body">
              <div className="fs-6 fw-normal text-gray-700" data-kt-post-element="content">You
                can
                either decide on your final headline before outstanding you write the most
                of the rest of your creative post
              </div>
            </div>
            <div className="card-footer pt-0">
              <div className="mb-6">
                <div className="separator separator-solid"></div>
                <ul className="nav py-3">
                  <li className="nav-item">
                    <a className="nav-link btn btn-sm btn-color-gray-600 btn-active-color-primary btn-active-light-primary fw-bold px-4 me-1 collapsible"
                       data-bs-toggle="collapse" href="#">
                      <i className="ki-duotone ki-message-text-2 fs-2 me-1">
                        <span className="path1"></span>
                        <span className="path2"></span>
                        <span className="path3"></span>
                      </i>0 Comment</a>
                  </li>
                  <li className="nav-item">
                    <a href="#"
                       className="nav-link btn btn-sm btn-color-gray-600 btn-active-color-primary fw-bold px-4 me-1">
                      <i className="ki-duotone ki-heart fs-2 me-1">
                        <span className="path1"></span>
                        <span className="path2"></span>
                      </i>0 Like</a>
                  </li>
                  <li className="nav-item">
                    <a href="#"
                       className="nav-link btn btn-sm btn-color-gray-600 btn-active-color-primary fw-bold px-4">
                      <i className="ki-duotone ki-bookmark fs-2 me-1">
                        <span className="path1"></span>
                        <span className="path2"></span>
                      </i>0 Saves</a>
                  </li>
                </ul>
                <div className="separator separator-solid mb-1"></div>
              </div>
              <div className="d-flex align-items-center">
                <div className="symbol symbol-35px me-3">
                  <Image src={avatar300_3.src} alt="" width="100" height="100" />
                </div>
                <div className="position-relative w-100">
                  <textarea
                    className="form-control form-control-solid border ps-5"
                    rows={1}
                    name="search" value="" data-kt-autosize="true"
                    placeholder="Write your comment.."
                    readOnly
                  ></textarea>
                  <div
                    className="position-absolute top-0 end-0 translate-middle-x mt-1 me-n14">
                    <button
                      className="btn btn-icon btn-sm btn-color-gray-500 btn-active-color-primary w-25px p-0">
                      <i className="ki-duotone ki-paper-clip fs-2"></i>
                    </button>
                    <button
                      className="btn btn-icon btn-sm btn-color-gray-500 btn-active-color-primary w-25px p-0">
                      <i className="ki-duotone ki-like fs-2">
                        <span className="path1"></span>
                        <span className="path2"></span>
                      </i>
                    </button>
                    <button
                      className="btn btn-icon btn-sm btn-color-gray-500 btn-active-color-primary w-25px p-0">
                      <i className="ki-duotone ki-badge fs-2">
                        <span className="path1"></span>
                        <span className="path2"></span>
                        <span className="path3"></span>
                        <span className="path4"></span>
                        <span className="path5"></span>
                      </i>
                    </button>
                    <button
                      className="btn btn-icon btn-sm btn-color-gray-500 btn-active-color-primary w-25px p-0">
                      <i className="ki-duotone ki-geolocation fs-2">
                        <span className="path1"></span>
                        <span className="path2"></span>
                      </i>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="d-flex flex-center">
          <a href="#" className="btn btn-primary fw-bold px-6"
             id="kt_social_feeds_more_posts_btn">
            <span className="indicator-label">Show more</span>
            <span className="indicator-progress">Please wait...
              <span
                className="spinner-border spinner-border-sm align-middle ms-2"></span>
            </span>
          </a>
        </div>
      </div>
    </>
  );
}
