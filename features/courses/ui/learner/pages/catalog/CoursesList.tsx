"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { FaSearch } from "react-icons/fa";
import { useRouter } from "next/navigation";
import { useCourseStore } from "@/features/courses/stores/courseStore";
import { ROUTES } from "@/lib/constants/routes";
import CustomFilter from "@/features/courses/ui/learner/elements/CustomFilter";
import Pagination from "@/features/courses/ui/learner/elements/Pagination";
import ProductRating from "@/features/courses/ui/learner/elements/ProductRating";
import courseImage from "@/public/assets/media/images/courseImage.jpg"

export default function Catalog() {
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  
  const router = useRouter();
  
  const enrolled = true;
  
  const itemsPerPage = 12;
  const [currentPage, setCurrentPage] = useState(1);
  
  const coursesMap = useCourseStore((state) => state.courses);
  const courses = useMemo(() => Array.from(coursesMap.values()), [coursesMap]);
  const totalCourses = courses.length;
  
  // Filter courses by selected categories (if any)
  const filteredCourses =
    selectedCategories.length > 0
      ? courses.filter((course) =>
        selectedCategories.includes(course.category || "Uncategorized")
      )
      : courses;
  
  const paginatedCourses = filteredCourses.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );
  
  const filterRef = useRef<HTMLDivElement | null>(null);
  
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (filterRef.current && !filterRef.current.contains(event.target as Node)) {
        setIsFilterOpen(false);
      }
    };
    
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);
  
  // Handle single course click
  const handleViewCourseClick = (id: string) =>
    router.push(ROUTES.DASHBOARD.ACTIVITIES.COURSES.VIEW_CATALOG_COURSE(id));
  
  // Build a category map
  const categoryMap: Record<string, number> = {};
  
  courses.forEach((course) => {
    const category = course.category || "Uncategorized";
    categoryMap[category] = (categoryMap[category] || 0) + 1;
  });
  
  const categories = Object.entries(categoryMap);
  
  // Handle category toggle
  const handleCategoryToggle = (category: string) => {
    setSelectedCategories((prev) =>
      prev.includes(category)
        ? prev.filter((c) => c !== category) // Remove if already selected
        : [...prev, category] // Add if not selected
    );
    setCurrentPage(1);
  };
  
  // Handle "All" click (clear selection)
  const handleSelectAll = () => {
    setSelectedCategories([]);
    setCurrentPage(1);
  };
  
  return (
    <div className="col-12">
      <div className="row">
        <div className="col-3">
          <div className="card">
            <div className="card-body p-4">
              <span className="fs-4 fw-bold">Categories</span>
              <div className="d-flex flex-column mt-4">
                <div
                  className="text-capitalize d-flex flex-row align-items-center gap-3 mt-0"
                  onClick={handleSelectAll}
                  style={{ cursor: "pointer" }}
                >
                  <input
                    className={`form-check-input border-0 ${
                      selectedCategories.length === 0
                        ? "bg-success"
                        : "bg-secondary"
                    }`}
                    type="checkbox"
                    readOnly
                    checked={selectedCategories.length === 0}
                  />
                  <span className="fs-6 text-gray-700">
                    All ({totalCourses})
                  </span>
                </div>
                {categories.map(([category, count]) => (
                  <div
                    key={category}
                    className="mt-4 text-capitalize d-flex flex-row align-items-center gap-3"
                    onClick={() => handleCategoryToggle(category)}
                    style={{ cursor: "pointer" }}
                  >
                    <input
                      className={`form-check-input border-0 ${
                        selectedCategories.includes(category)
                          ? "bg-success"
                          : "bg-secondary"
                      }`}
                      type="checkbox"
                      readOnly
                      checked={selectedCategories.includes(category)}
                    />
                    <span className="fs-6 text-gray-700">
                      {category} ({count})
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
        
        {/* Courses Grid */}
        <div className="col-9">
          <div className="col-12 d-flex flex-column">
            <div className="d-flex flex-row justify-content-between w-100">
              {/* Search Bar */}
              <div className="position-relative">
                <input
                  type="text"
                  className="form-control rounded-2 border-1 ps-4 pe-5"
                  placeholder=""
                  style={{ height: "45px" }}
                />
                <FaSearch
                  className="position-absolute top-50 end-0 translate-middle-y fs-4 me-5 text-gray-600"
                  style={{ pointerEvents: "none" }}
                />
              </div>
              
              {/* Filter Button */}
              <div className="d-flex flex-row gap-4">
                <div className="position-relative" ref={filterRef}>
                  <button
                    type="button"
                    className="btn btn-sm bg-white rounded-1"
                    onClick={() => setIsFilterOpen((prev) => !prev)}
                  >
                    <i className="ki-duotone ki-filter fs-2 me-1">
                      <span className="path1"></span>
                      <span className="path2"></span>
                    </i>
                    Filter
                  </button>
                  
                  {isFilterOpen && <CustomFilter />}
                </div>
                
                {/* Sort Button */}
                <div>
                  <button
                    type="button"
                    className="btn btn-sm bg-white rounded-1 p-2"
                  >
                    <i className="ki-duotone ki-arrow-up fs-1 text-black p-0">
                      <span className="path1"></span>
                      <span className="path2"></span>
                    </i>
                  </button>
                </div>
              </div>
            </div>
            
            {/* Courses List */}
            <div className="col-12">
              <div className="row d-flex align-items-stretch mt-6">
                {paginatedCourses.length > 0 ? (
                  paginatedCourses.map((course) => (
                    <div className="col-md-4 mb-6 d-flex" key={course.id}>
                      <div className="card rounded-1 flex-grow-1">
                        <div className="card-body p-0">
                          <div className="row">
                            <div className="col-12">
                              <div
                                style={{
                                  backgroundImage: `url(${courseImage.src})`,
                                  backgroundSize: "cover",
                                  backgroundPosition: "center",
                                  backgroundRepeat: "no-repeat",
                                  width: "100%",
                                  height: "180px",
                                  borderRadius: "5px 5px 0 0",
                                }}
                              ></div>
                              
                              <div className="p-4">
                                <div className="fs-4 fw-bold">
                                  {course.title}
                                </div>
                                <div className="d-flex gap-4 align-items-center justify-content-between text-muted fs-5 mt-2">
                                  <span className="mr-5">
                                    <span className="text-capitalize">
                                      Godwin Pius
                                    </span>
                                  </span>
                                  <span>7.5 hours</span>
                                </div>
                                
                                <ProductRating />
                                
                                <div className="d-flex flex-row align-items-center justify-content-between mt-6">
                                  <div>
                                    <h4 className="fw-bold text-dark d-inline">
                                      ₦20,000
                                    </h4>
                                    <span className="text-muted text-decoration-line-through ms-2">
                                        ₦20,000
                                    </span>
                                  </div>
                                  
                                  <button
                                    type="button"
                                    className="btn btn-sm btn-success rounded-1"
                                    style={{ width: "75px" }}
                                    onClick={() =>
                                      handleViewCourseClick(
                                        course.id
                                      )
                                    }
                                  >
                                    {enrolled ? "View" : "Enroll"}
                                  </button>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center fs-4 fw-bold text-muted">
                    No courses available
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
      
      {filteredCourses.length > itemsPerPage && (
        <Pagination
          currentPage={currentPage}
          totalItems={totalCourses}
          itemsPerPage={itemsPerPage}
          onPageChange={(page) => setCurrentPage(page)}
        />
      )}
    </div>
  );
};
