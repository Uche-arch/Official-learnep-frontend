import React from "react";
import { Button, ProgressBar } from "react-bootstrap";
import courseImage from "@/public/assets/media/images/courseImage.jpg";

const courses = [
  {
    title: "Introduction you to the World of HTML",
    progress: 73,
  },
  {
    title: "Introduction to CSS - All you need to Know",
    progress: 92,
  },
  {
    title: "JAVA Script Complete Course - Beginner to Advance Level",
    progress: 100,
  },
  {
    title: "Introduction to Python Programming",
    progress: 10,
  },
  {
    title: "Introduction to Frontend Programming with ReactJS",
    progress: 0,
  },
];

export default function LearningPath() {
  return (
    <div className="col-12">
      <div className="row m-0">
        <div className="card p-0">
          <div className="card-body">
            <div>
              <h5 className="fw-semibold fs-2 m-0">Learning Path</h5>
              <p className="text-muted fw-semibold fs-6 m-0">
                {courses?.length}&nbsp;
                {courses.length > 1 ? "Courses" : "Course" }
              </p>
            </div>
            
            {/* Left Timeline */}
            <div className="row mt-8 gap-4 align-items-stretch">
              <div className="col-auto d-flex flex-column align-items-center p-0" style={{ minHeight: "100px" }}>
                {courses.map((course, idx) => (
                  <React.Fragment key={idx}>
                    {idx < courses.length && (
                      <div
                        className="flex-grow-1 bg-secondary"
                        style={{ width: 2, minHeight: 40 }}
                      />
                    )}
                    <div
                      className={`rounded-circle border border-2 fs-4 ${
                        course.progress > 0 ? `bg-light-success` : `bg-white text-muted`
                      } d-flex justify-content-center align-items-center`}
                      style={{ width: 50, height: 50, zIndex: 1 }}
                    >
                      {course.progress === 100 ? (
                        <i className="bi bi-check-lg text-gray-500 fs-1"></i>
                      ) : (
                        <span>{idx + 1}</span>
                      )}
                    </div>
                    {idx < courses.length + 1 && (
                      <div
                        className="flex-grow-1 bg-secondary"
                        style={{ width: 2, minHeight: 40 }}
                      />
                    )}
                  </React.Fragment>
                ))}
              </div>
              
              {/* Right Course Cards */}
              <div className="col">
                {courses.map((course, idx) => (
                  <div
                    key={idx}
                    className={`${idx === 0 ? "" : "mt-6"} d-flex border rounded shadow-sm overflow-hidden`}
                    style={{ minHeight: "100px" }}
                  >
                    <div className="me-7">
                      {/* Course Logo */}
                      <div style={{ width: `280px` }}>
                        <div
                          className="rounded position-relative"
                          style={{
                            backgroundImage: `url(${courseImage.src})`,
                            backgroundSize: "cover",
                            backgroundPosition: "center",
                            backgroundRepeat: "no-repeat",
                            width: "100%",
                            height: "140px",
                          }}
                        >
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex-grow-1 py-4 pe-8 d-flex flex-column justify-content-between">
                      <div>
                        <h6 className="mb-1 fs-2 text-gray-800">{course.title}</h6>
                        
                        <div className="d-flex align-items-center justify-content-between text-muted fs-4 fw-semibold pe-2">
                          <small>Otuekong Shield | 13 hours</small>
                          <small>0/25</small>
                        </div>
                      </div>
                      
                      <div className="d-flex flex-row align-items-center">
                        <div className="col-8 d-flex flex-column align-items-center mt-8">
                          <div className="d-flex flex-row align-items-center justify-content-between fs-6 text-muted w-100">
                            <span>{course.progress}%</span>
                            <span>Progress</span>
                          </div>
                          
                          <div className="w-100 mt-1">
                            <ProgressBar
                              now={course.progress}
                              className="inner-rounded-progress border"
                            />
                          </div>
                        </div>
                        
                        <div className="d-flex flex-grow-1 align-items-center justify-content-end p-3">
                          <Button
                            variant={"success"}
                            className="rounded-1 success"
                            style={{ width: "120px" }}
                          >
                            {course.progress === 100
                              ? "Retake" : course.progress > 0
                                ? "Resume" : "Preview"
                            }
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            
            <div className="col my-20 text-end">
              <Button
                variant={"success"}
                className="rounded-1 success"
                style={{ width: "150px" }}
              >
                {courses.some(course => course.progress > 0) ? "Resume" : "Start"}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
