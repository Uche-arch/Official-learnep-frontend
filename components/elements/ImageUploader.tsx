import React, {JSX, useCallback} from "react";
import blankImage from "@/public/assets/media/svg/files/blank-image.svg";

interface ImageUploaderProps {
  image: string | File | null;
  setImage: (image: string | null) => void;
  accept?: string;
  width?: string;
  height?: string;
}

export default function ImageUploader({
    image,
    setImage,
    accept = ".png, .jpg, .jpeg, .gif",
    width = "120px",
    height = "120px"
  }: ImageUploaderProps): JSX.Element {
  const fileInputRef = React.useRef<HTMLInputElement | null>(null);
  
  const handleImageChange = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        setImage(reader.result as string);
        event.target.value = "";
      };
      reader.readAsDataURL(file);
    }
  }, [setImage]);
  
  const handleImageRemove = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    setImage(null);
  }, [setImage]);
  
  const handleClick = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    fileInputRef.current?.click();
  }, []);
  
  return (
    <div className="card-body text-center p-0">
      <div
        className={`image-input image-input-outline ${image ? "" : "image-input-empty" +
          " image-input-placeholder"} mb-3`}
        data-kt-image-input="true"
      >
        {/* Clickable Image */}
        <div
          className="image-input-wrapper rounded-1 shadow-sm"
          style={{
            width,
            height,
            backgroundImage: `url(${image || blankImage.src})`,
            backgroundSize: "contain",
            backgroundRepeat: "no-repeat",
            backgroundPosition: "center",
            cursor: "pointer",
          }}
          onClick={handleClick}
        ></div>
        
        {/* Hidden File Input */}
        <input
          type="file"
          accept={accept}
          onChange={handleImageChange}
          hidden
          ref={fileInputRef}
        />
        
        {/* Change Button */}
        <label
          className="btn btn-icon btn-circle btn-active-color-primary w-25px h-25px bg-body shadow"
          data-kt-image-input-action="change"
          data-bs-toggle="tooltip"
          onClick={handleClick}
        >
          <i className="ki-duotone ki-pencil fs-7">
            <span className="path1"></span>
            <span className="path2"></span>
          </i>
        </label>
        
        {/* Remove Button */}
        {image && (
          <span
            className="btn btn-icon btn-circle btn-active-color-primary w-25px h-25px bg-body shadow"
            data-kt-image-input-action="remove"
            data-bs-toggle="tooltip"
            title="Remove image"
            onClick={handleImageRemove}
            style={{ cursor: "pointer" }}
          >
            <i className="ki-duotone ki-cross fs-2">
              <span className="path1"></span>
              <span className="path2"></span>
            </i>
          </span>
        )}
      </div>
    </div>
  );
};
