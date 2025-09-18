import { useCallback, useState } from "react";
import { useDropzone, Accept, FileRejection } from "react-dropzone";

interface FileDropZoneProps {
  setFile: (file: File | null) => void;
  accept: Accept;
  multiple?: boolean;
}

export default function FileDropZone({
 setFile,
 accept,
 multiple = false
}: FileDropZoneProps) {
  const [error, setError] = useState<string | null>(null);
  const MAX_SIZE = 5 * 1024 * 1024; // 5MB in bytes
  
  const onDrop = useCallback(
    (acceptedFiles: File[], fileRejections: FileRejection[]) => {
      if (fileRejections.length > 0) {
        const errorMessages = fileRejections
          .flatMap((rejection) => rejection.errors.map((e) => e.message))
          .join(", ");
        setError(`File rejected: ${errorMessages}`);
        setFile(null);
        return;
      }
      
      if (acceptedFiles.length > 0) {
        const file = acceptedFiles[0];
        if (file.size > MAX_SIZE) {
          setError("File size must be less than 5MB.");
          setFile(null);
        } else {
          setError(null);
          setFile(file);
        }
      }
    },
    [MAX_SIZE, setFile]
  );
  
  const { getRootProps, getInputProps } = useDropzone({
    onDrop,
    accept,
    multiple,
  });
  
  return (
    <div>
      <div
        {...getRootProps()}
        className="dropzone theme-notice text-center cursor-pointer"
        style={{
          display: "flex",
          width: "100%",
          minHeight: "120px", // ensure vertical height
          alignItems: "center",
          justifyContent: "center",
          padding: "1rem",    // add padding for visuals
          boxSizing: "border-box", // include padding in width/height
        }}
      >
        <input {...getInputProps()} />
        <div className="d-flex flex-row align-items-center flex-grow-1">
          <i className="ki-duotone ki-file-up theme-color-green fs-3x me-4">
            <span className="path1"></span>
            <span className="path2"></span>
          </i>
          <div className="d-flex flex-column align-items-start">
            <span className="fw-bold fs-5">Drag & drop a CSV file here</span>
            <span className="fs-6 fw-light">or click to select one.</span>
          </div>
        </div>
      </div>
      {error && <p className="text-danger mt-2">{error}</p>}
    </div>
  );
};
