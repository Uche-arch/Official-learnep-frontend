export default function ScormContent() {
  return (
    <div className="p-5 ps-10 pe-10 h-100">
      {/* Upload Field */}
      <div className="d-flex flex-column align-items-center justify-content-center h-75">
        <div className="d-flex flex-column justify-content-center dropzone theme-notice p-8 text-center cursor-pointer h-25 w-75">
          <div className="d-flex flex-row align-items-center justify-content-center">
            <span className="svg-icon svg-icon-primary svg-icon-2x me-4">
              <svg height="24px" viewBox="0 0 24 24" version="1.1">
                <defs/>
                <g stroke="none" stroke-width="1" fill="none" fill-rule="evenodd">
                  <rect x="0" y="0" width="24" height="24"/>
                  <path
                    d="M2,13 C2,12.5 2.5,12 3,12 C3.5,12 4,12.5 4,13 C4,13.3333333 4,15 4,18 C4,19.1045695 4.8954305,20 6,20 L18,20 C19.1045695,20 20,19.1045695 20,18 L20,13 C20,12.4477153 20.4477153,12 21,12 C21.5522847,12 22,12.4477153 22,13 L22,18 C22,20.209139 20.209139,22 18,22 L6,22 C3.790861,22 2,20.209139 2,18 C2,15 2,13.3333333 2,13 Z"
                    fill="#000000" fill-rule="nonzero" opacity="1"/>
                  <rect fill="#000000" opacity="1" x="11" y="2" width="2" height="14" rx="1"/>
                  <path
                    d="M12.0362375,3.37797611 L7.70710678,7.70710678 C7.31658249,8.09763107 6.68341751,8.09763107 6.29289322,7.70710678 C5.90236893,7.31658249 5.90236893,6.68341751 6.29289322,6.29289322 L11.2928932,1.29289322 C11.6689749,0.916811528 12.2736364,0.900910387 12.6689647,1.25670585 L17.6689647,5.75670585 C18.0794748,6.12616487 18.1127532,6.75845471 17.7432941,7.16896473 C17.3738351,7.57947475 16.7415453,7.61275317 16.3310353,7.24329415 L12.0362375,3.37797611 Z"
                    fill="#000000" fill-rule="nonzero"/>
                </g>
              </svg>
            </span>
            <div className="d-flex flex-column align-items-start">
              <span className="fw-bold fs-5">Upload a SCORM, xAPI or cmi5 file</span>
              <span className="fs-6 fw-light">or Drag & drop here</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
