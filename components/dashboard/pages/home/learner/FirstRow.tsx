import topGreen from "@/public/assets/media/svg/shapes/top-green.png";
import sigma from "@/public/assets/media/illustrations/sigma-1/17-dark.png";
import Image from "next/image";

export default function FirstRow() {
  return (
    <>
      {/* First column */}
      <div className="col-xl-4 mb-10">
        <div className="card card-flush h-xl-100">
          {/* Card Header */}
          <div
            className="card-header rounded bgi-no-repeat bgi-size-cover bgi-position-y-top bgi-position-x-center align-items-start h-250px"
            style={{backgroundImage: `url(${topGreen.src})`}} data-bs-theme="light"
          >
            <h3 className="card-title align-items-start flex-column text-white pt-15">
              <span className="fw-bold fs-2x mb-3">My Tasks</span>
              <div className="fs-4 text-white">
                <span className="opacity-75">You have&nbsp;</span>
                <span className="position-relative d-inline-block">
                  <a href="#"
                     className="link-white opacity-75-hover fw-bold d-block mb-1">4 tasks</a>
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
                  <div className="bg-gray-100 bg-opacity-70 rounded-2 px-6 py-5">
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
                        37
                      </span>
                      <span className="text-gray-500 fw-semibold fs-6">Courses</span>
                    </div>
                  </div>
                </div>
                <div className="col-6">
                  <div className="bg-gray-100 bg-opacity-70 rounded-2 px-4 py-4">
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
                      <span className="text-gray-500 fw-semibold fs-6">Certificates</span>
                    </div>
                  </div>
                </div>
                <div className="col-6">
                  <div className="bg-gray-100 bg-opacity-70 rounded-2 px-6 py-5">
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
                        className="text-gray-700 fw-bolder d-block fs-2qx lh-1 ls-n1 mb-1">4.7</span>
                      <span className="text-gray-500 fw-semibold fs-6">Avg. Score</span>
                    </div>
                  </div>
                </div>
                <div className="col-6">
                  <div className="bg-gray-100 bg-opacity-70 rounded-2 px-6 py-5">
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
                        className="text-gray-700 fw-bolder d-block fs-2qx lh-1 ls-n1 mb-1">822</span>
                      <span className="text-gray-500 fw-semibold fs-6">Hours Learned</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      {/* Second column */}
      <div className="col-xl-8 mb-10">
        <div className="row g-5 g-xl-10">
          <div className="col-xl-6 mb-xl-10">
            <div id="kt_sliders_widget_1_slider" className="card card-flush carousel carousel-custom carousel-stretch slide h-xl-100" data-bs-ride="carousel" data-bs-interval="5000">
              <div className="card-header pt-5">
                <h4 className="card-title d-flex align-items-start flex-column">
                  <span className="card-label fw-bold text-gray-800">Today’s Course</span>
                  <span className="text-gray-500 mt-1 fw-bold fs-7">4 lessons, 3 hours 45 minutes</span>
                </h4>
                <div className="card-toolbar">
                  <ol className="p-0 m-0 carousel-indicators carousel-indicators-bullet carousel-indicators-active-primary">
                    <li data-bs-target="#kt_sliders_widget_1_slider" data-bs-slide-to="0" className="active ms-1"></li>
                    <li data-bs-target="#kt_sliders_widget_1_slider" data-bs-slide-to="1" className="ms-1"></li>
                    <li data-bs-target="#kt_sliders_widget_1_slider" data-bs-slide-to="2" className="ms-1"></li>
                  </ol>
                </div>
              </div>
              <div className="card-body py-6">
                <div className="carousel-inner mt-n5">
                  <div className="carousel-item active show">
                    <div className="d-flex align-items-center mb-5">
                      <div className="w-80px flex-shrink-0 me-2">
                        <div className="min-h-auto ms-n3" id="kt_slider_widget_1_chart_1" style={{ height: "100px" }}></div>
                      </div>
                      <div className="m-0">
                        <h4 className="fw-bold text-gray-800 mb-3">Ruby on Rails</h4>
                        <div className="d-flex d-grid gap-5">
                          <div className="d-flex flex-column flex-shrink-0 me-4">
                            <span className="d-flex align-items-center fs-7 fw-bold text-gray-500 mb-2">
                              <i className="ki-duotone ki-right-square fs-6 text-gray-600 me-2">
                                <span className="path1"></span>
                                <span className="path2"></span>
                              </i>
                                3 Topics
                            </span>
                            <span className="d-flex align-items-center text-gray-500 fw-bold fs-7">
                              <i className="ki-duotone ki-right-square fs-6 text-gray-600 me-2">
                                <span className="path1"></span>
                                <span className="path2"></span>
                              </i>
                                1 Speakers
                            </span>
                          </div>
                          <div className="d-flex flex-column flex-shrink-0">
                            <span className="d-flex align-items-center fs-7 fw-bold text-gray-500 mb-2">
                              <i className="ki-duotone ki-right-square fs-6 text-gray-600 me-2">
                                <span className="path1"></span>
                                <span className="path2"></span>
                              </i>
                                50 Min
                            </span>
                            <span className="d-flex align-items-center text-gray-500 fw-bold fs-7">
                              <i className="ki-duotone ki-right-square fs-6 text-gray-600 me-2">
                                <span className="path1"></span>
                                <span className="path2"></span>
                              </i>
                                72 students
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="m-0">
                      <a href="#" className="btn btn-sm btn-light me-2 mb-2">Skip This</a>
                      <a href="#" className="btn btn-sm btn-primary mb-2" data-bs-toggle="modal" data-bs-target="#kt_modal_create_app">Continue</a>
                    </div>
                  </div>
                  <div className="carousel-item">
                    <div className="d-flex align-items-center mb-5">
                      <div className="w-80px flex-shrink-0 me-2">
                        <div className="min-h-auto ms-n3" id="kt_slider_widget_1_chart_2" style={{ height: "100px" }}></div>
                      </div>
                      <div className="m-0">
                        <h4 className="fw-bold text-gray-800 mb-3">Ruby on Rails</h4>
                        <div className="d-flex d-grid gap-5">
                          <div className="d-flex flex-column flex-shrink-0 me-4">
                            <span className="d-flex align-items-center fs-7 fw-bold text-gray-500 mb-2">
                              <i className="ki-duotone ki-right-square fs-6 text-gray-600 me-2">
                                <span className="path1"></span>
                                <span className="path2"></span>
                              </i>
                                3 Topics
                            </span>
                            <span className="d-flex align-items-center text-gray-500 fw-bold fs-7">
                              <i className="ki-duotone ki-right-square fs-6 text-gray-600 me-2">
                                <span className="path1"></span>
                                <span className="path2"></span>
                              </i>
                                1 Speakers
                            </span>
                          </div>
                          <div className="d-flex flex-column flex-shrink-0">
                            <span className="d-flex align-items-center fs-7 fw-bold text-gray-500 mb-2">
                              <i className="ki-duotone ki-right-square fs-6 text-gray-600 me-2">
                                  <span className="path1"></span>
                                  <span className="path2"></span>
                              </i>
                                50 Min
                            </span>
                            <span className="d-flex align-items-center text-gray-500 fw-bold fs-7">
                              <i className="ki-duotone ki-right-square fs-6 text-gray-600 me-2">
                                <span className="path1"></span>
                                <span className="path2"></span>
                              </i>
                                72 students
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="m-0">
                      <a href="#" className="btn btn-sm btn-light me-2 mb-2">Skip This</a>
                      <a href="#" className="btn btn-sm btn-primary mb-2" data-bs-toggle="modal" data-bs-target="#kt_modal_create_app">Continue</a>
                    </div>
                  </div>
                  <div className="carousel-item">
                    <div className="d-flex align-items-center mb-5">
                      <div className="w-80px flex-shrink-0 me-2">
                        <div className="min-h-auto ms-n3" id="kt_slider_widget_1_chart_3" style={{ height: "100px" }}></div>
                      </div>
                      <div className="m-0">
                        <h4 className="fw-bold text-gray-800 mb-3">Ruby on Rails</h4>
                        <div className="d-flex d-grid gap-5">
                          <div className="d-flex flex-column flex-shrink-0 me-4">
                            <span className="d-flex align-items-center fs-7 fw-bold text-gray-500 mb-2">
                              <i className="ki-duotone ki-right-square fs-6 text-gray-600 me-2">
                                <span className="path1"></span>
                                <span className="path2"></span>
                              </i>
                                3 Topics
                            </span>
                            <span className="d-flex align-items-center text-gray-500 fw-bold fs-7">
                              <i className="ki-duotone ki-right-square fs-6 text-gray-600 me-2">
                                <span className="path1"></span>
                                <span className="path2"></span>
                              </i>
                                1 Speakers
                            </span>
                          </div>
                          <div className="d-flex flex-column flex-shrink-0">
                            <span className="d-flex align-items-center fs-7 fw-bold text-gray-500 mb-2">
                              <i className="ki-duotone ki-right-square fs-6 text-gray-600 me-2">
                                <span className="path1"></span>
                                <span className="path2"></span>
                              </i>
                                50 Min
                            </span>
                            <span className="d-flex align-items-center text-gray-500 fw-bold fs-7">
                              <i className="ki-duotone ki-right-square fs-6 text-gray-600 me-2">
                                <span className="path1"></span>
                                <span className="path2"></span>
                              </i>
                                72 students
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="m-0">
                      <a href="#" className="btn btn-sm btn-light me-2 mb-2">Skip This</a>
                      <a href="#" className="btn btn-sm btn-primary mb-2" data-bs-toggle="modal" data-bs-target="#kt_modal_create_app">Continue</a>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div className="col-xl-6 mb-5 mb-xl-10">
            <div id="kt_sliders_widget_2_slider" className="card card-flush carousel carousel-custom carousel-stretch slide h-xl-100" data-bs-ride="carousel" data-bs-interval="5500">
              <div className="card-header pt-5">
                <h4 className="card-title d-flex align-items-start flex-column">
                  <span className="card-label fw-bold text-gray-800">Today’s Events</span>
                  <span className="text-gray-500 mt-1 fw-bold fs-7">24 events on all activities</span>
                </h4>
                <div className="card-toolbar">
                  <ol className="p-0 m-0 carousel-indicators carousel-indicators-bullet carousel-indicators-active-success">
                    <li data-bs-target="#kt_sliders_widget_2_slider" data-bs-slide-to="0" className="active ms-1"></li>
                    <li data-bs-target="#kt_sliders_widget_2_slider" data-bs-slide-to="1" className="ms-1"></li>
                    <li data-bs-target="#kt_sliders_widget_2_slider" data-bs-slide-to="2" className="ms-1"></li>
                  </ol>
                </div>
              </div>
              <div className="card-body py-6">
                <div className="carousel-inner">
                  <div className="carousel-item active show">
                    <div className="d-flex align-items-center mb-9">
                      <div className="symbol symbol-70px symbol-circle me-5">
                        <span className="symbol-label bg-light-success">
                          <i className="ki-duotone ki-abstract-24 fs-3x text-success">
                            <span className="path1"></span>
                            <span className="path2"></span>
                          </i>
                        </span>
                      </div>
                      <div className="m-0">
                        <h4 className="fw-bold text-gray-800 mb-3">Ruby on Rails</h4>
                        <div className="d-flex d-grid gap-5">
                          <div className="d-flex flex-column flex-shrink-0 me-4">
                            <span className="d-flex align-items-center fs-7 fw-bold text-gray-500 mb-2">
                              <i className="ki-duotone ki-right-square fs-6 text-gray-600 me-2">
                                <span className="path1"></span>
                                <span className="path2"></span>
                              </i>
                                5 Topics
                            </span>
                            <span className="d-flex align-items-center text-gray-500 fw-bold fs-7">
                              <i className="ki-duotone ki-right-square fs-6 text-gray-600 me-2">
                                <span className="path1"></span>
                                <span className="path2"></span>
                              </i>
                                1 Speakers
                            </span>
                          </div>
                          <div className="d-flex flex-column flex-shrink-0">
                            <span className="d-flex align-items-center fs-7 fw-bold text-gray-500 mb-2">
                              <i className="ki-duotone ki-right-square fs-6 text-gray-600 me-2">
                                <span className="path1"></span>
                                <span className="path2"></span>
                              </i>
                                60 Min
                            </span>
                            <span className="d-flex align-items-center text-gray-500 fw-bold fs-7">
                              <i className="ki-duotone ki-right-square fs-6 text-gray-600 me-2">
                                <span className="path1"></span>
                                <span className="path2"></span>
                              </i>
                                137 students
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="m-0">
                      <a href="#" className="btn btn-sm btn-light me-2 mb-2">Details</a>
                      <a href="#" className="btn btn-sm btn-success mb-2" data-bs-toggle="modal" data-bs-target="#kt_modal_create_campaign">Join Event</a>
                    </div>
                  </div>
                  <div className="carousel-item">
                    <div className="d-flex align-items-center mb-9">
                      <div className="symbol symbol-70px symbol-circle me-5">
                        <span className="symbol-label bg-light-danger">
                          <i className="ki-duotone ki-abstract-25 fs-3x text-danger">
                            <span className="path1"></span>
                            <span className="path2"></span>
                          </i>
                        </span>
                      </div>
                      <div className="m-0">
                        <h4 className="fw-bold text-gray-800 mb-3">Ruby on Rails</h4>
                        <div className="d-flex d-grid gap-5">
                          <div className="d-flex flex-column flex-shrink-0 me-4">
                            <span className="d-flex align-items-center fs-7 fw-bold text-gray-500 mb-2">
                              <i className="ki-duotone ki-right-square fs-6 text-gray-600 me-2">
                                <span className="path1"></span>
                                <span className="path2"></span>
                              </i>
                                12 Topics
                            </span>
                            <span className="d-flex align-items-center text-gray-500 fw-bold fs-7">
                              <i className="ki-duotone ki-right-square fs-6 text-gray-600 me-2">
                                <span className="path1"></span>
                                <span className="path2"></span>
                              </i>
                                1 Speakers
                            </span>
                          </div>
                          <div className="d-flex flex-column flex-shrink-0">
                            <span className="d-flex align-items-center fs-7 fw-bold text-gray-500 mb-2">
                              <i className="ki-duotone ki-right-square fs-6 text-gray-600 me-2">
                                <span className="path1"></span>
                                <span className="path2"></span>
                              </i>
                                50 Min
                            </span>
                            <span className="d-flex align-items-center text-gray-500 fw-bold fs-7">
                              <i className="ki-duotone ki-right-square fs-6 text-gray-600 me-2">
                                <span className="path1"></span>
                                <span className="path2"></span>
                              </i>
                                72 students
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="m-0">
                      <a href="#" className="btn btn-sm btn-light me-2 mb-2">Details</a>
                      <a href="#" className="btn btn-sm btn-success mb-2" data-bs-toggle="modal" data-bs-target="#kt_modal_create_campaign">Join Event</a>
                    </div>
                  </div>
                  <div className="carousel-item">
                    <div className="d-flex align-items-center mb-9">
                      <div className="symbol symbol-70px symbol-circle me-5">
                        <span className="symbol-label bg-light-primary">
                          <i className="ki-duotone ki-abstract-36 fs-3x text-primary">
                            <span className="path1"></span>
                            <span className="path2"></span>
                          </i>
                        </span>
                      </div>
                      <div className="m-0">
                        <h4 className="fw-bold text-gray-800 mb-3">Ruby on Rails</h4>
                        <div className="d-flex d-grid gap-5">
                          <div className="d-flex flex-column flex-shrink-0 me-4">
                            <span className="d-flex align-items-center fs-7 fw-bold text-gray-500 mb-2">
                              <i className="ki-duotone ki-right-square fs-6 text-gray-600 me-2">
                                <span className="path1"></span>
                                <span className="path2"></span>
                              </i>
                                3 Topics
                            </span>
                            <span className="d-flex align-items-center text-gray-500 fw-bold fs-7">
                              <i className="ki-duotone ki-right-square fs-6 text-gray-600 me-2">
                                <span className="path1"></span>
                                <span className="path2"></span>
                              </i>
                                1 Speakers
                            </span>
                          </div>
                          <div className="d-flex flex-column flex-shrink-0">
                            <span className="d-flex align-items-center fs-7 fw-bold text-gray-500 mb-2">
                              <i className="ki-duotone ki-right-square fs-6 text-gray-600 me-2">
                                <span className="path1"></span>
                                <span className="path2"></span>
                              </i>
                                50 Min
                            </span>
                            <span className="d-flex align-items-center text-gray-500 fw-bold fs-7">
                              <i className="ki-duotone ki-right-square fs-6 text-gray-600 me-2">
                                <span className="path1"></span>
                                <span className="path2"></span>
                              </i>
                                72 students
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="m-0">
                      <a href="#" className="btn btn-sm btn-light me-2 mb-2">Details</a>
                      <a href="#" className="btn btn-sm btn-success mb-2" data-bs-toggle="modal" data-bs-target="#kt_modal_create_campaign">Join Event</a>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="card border-transparent" data-bs-theme="light" style={{ backgroundColor: "#1C325E" }}>
          <div className="card-body d-flex ps-xl-15">
            <div className="m-0">
              <div className="position-relative fs-2x z-index-2 fw-bold text-white mb-7">
                <span className="me-2">You have got&nbsp;
                  <span className="position-relative d-inline-block text-danger">
                    <a href="#" className="text-danger opacity-75-hover">2300 bonus</a>
                    <span className="position-absolute opacity-50 bottom-0 start-0 border-4 border-danger border-bottom w-100"></span>
                  </span>
                </span>points.
                <br />Feel free to use them in your lessons</div>
              <div className="mb-3">
                <a href='#' className="btn btn-danger fw-semibold me-2" data-bs-toggle="modal" data-bs-target="#kt_modal_upgrade_plan">Get Reward</a>
                <a href="#" className="btn btn-color-white bg-white bg-opacity-15 bg-hover-opacity-25 fw-semibold">How to</a>
              </div>
            </div>
            <Image src={sigma.src} alt="" width={200} height={200} className="position-absolute me-3 bottom-0 end-0 h-200px" />
          </div>
        </div>
      </div>
    </>
  );
};
