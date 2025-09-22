import { FaRegStar, FaStar } from "react-icons/fa";

export default function ProductRating() {
  return (
    <div className="d-flex flex-row gap-3 align-items-end mt-8">
      <h4 className="m-0 fs-2 text-dark">4.0</h4>
      <div className="fs-2">
        <span className="text-warning me-1">
          <FaStar />
        </span>
        <span className="text-warning me-1">
          <FaStar />
        </span>
        <span className="text-warning me-1">
          <FaStar />
        </span>
        <span className="text-warning me-1">
          <FaStar />
        </span>
        <span className="text-warning me-1">
          <FaRegStar />
        </span>
      </div>
    </div>
  );
};
