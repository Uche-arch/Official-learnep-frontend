"use client";

import { useState } from "react";
import { toast } from "react-toastify";
import { useRouter } from "next/navigation";
import { showToast } from "@/lib/managers/toastManager";
import { useUploadCSV } from "@/features/users/hooks/useUsers";
import { ROUTES } from "@/lib/constants/routes";
import FileDropZone from "@/components/elements/FileDropZone";

export default function MultipleUsersForm() {
  const [csvFile, setCsvFile] = useState<File | null>(null);
  
  const { mutate: uploadCSV, isPending } = useUploadCSV();
  
  const router = useRouter();
  
  const handleDownloadTemplate = () => {
    // CSV header
    const header = "username,first_name,last_name,email,password,user_type\n";
    // Example row
    const example = "jdoe,John,Doe,jdoe@example.com,Passw0rd,Admin\n";
    
    const csvContent = header + example;
    
    // Create a Blob from the CSV content
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    
    // Create a temporary link to download
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "user_template.csv";
    link.click();
    
    // Cleanup
    URL.revokeObjectURL(url);
  };
  
  // Handle save
  const handleSave = () => {
    if (!csvFile) {
      toast.warning("No file selected");
      return
    }
    
    const formData = new FormData();
    formData.append("csv_file", csvFile);
    
    uploadCSV(formData, {
      onSuccess: (data) => {
        const dl = data.created.length;
        showToast(
          `${data.message} ${dl === 1 ? `${dl} user` : `${dl} users`} created, ` +
          `${data.updated.length} updated, ${data.skipped.length} skipped.`,
          { type: "success", autoClose: 3000 }
        );
        setCsvFile(null); // clear file after successful upload
        
        router.push(ROUTES.DASHBOARD.USERS.LIST_USERS)
      },
      onError: (error) => {
        console.error(error);
        showToast(
          "Failed to upload CSV file. Please check your file and try again.",
          { type: "error", autoClose: 3000 }
        );
      },
    });
  }
  
  return (
    <div className="row gx-5 gx-xl-10">
      <div className="col-xl-12">
        <div className="card mb-5 mb-xl-10">
          {/* Card Header */}
          <div className="card-header border-0 pt-4 pb-4">
            <h3 className="card-title align-items-start flex-column">
              <span className="card-label fw-bold fs-3 mb-1">Add Multiple User</span>
              <span className="text-muted mt-1 fw-semibold fs-6">Enter user details and save</span>
            </h3>
            
            <div className="card-toolbar">
              <button
                type="button"
                className="btn btn-light me-4"
                onClick={() => setCsvFile(null)}
              >
                Clear
              </button>
              
              <button
                type="button"
                disabled={isPending}
                className="btn theme-primary-button"
                onClick={handleSave}
              >
                {isPending ? "Uploading..." : "Save Changes"}
              </button>
            </div>
          </div>
          
          {/* Form */}
          <div className="collapse show">
            <form className="form">
              <div className="card-body border-top p-9">
                {/* Instructions */}
                <div className="row mb-10">
                  <div className="col-10">
                    <div className="row">
                      <span className="text-muted fs-4">
                        {`Copy and paste from a spreadsheet to add multiple users. Ensure to download the CSV template first,
                        fill in your information, then upload to your portal. This will generate accounts with each user's
                        login information.`}
                      </span>
                      <span className="text-danger fs-4 fw-bold">* Columns include: Username, First Name, Last Name, Email, Password, User Type.</span>
                    </div>
                  </div>
                </div>
                
                {/* Download button */}
                <div className="row mb-10">
                  <div className="col-lg-3">
                    <div className="row">
                      <button
                        type="button"
                        className="custom-download-button"
                        onClick={handleDownloadTemplate}
                      >
                        Download CSV Template
                      </button>
                    </div>
                  </div>
                </div>
                
                {/* File upload field */}
                <div className="row">
                  <div className="col-lg-8 mb-6">
                    <label className="col-lg-4 col-form-label fw-semibold fs-6">Upload CSV File</label>
                    <FileDropZone
                      setFile={setCsvFile}
                      accept={{ "text/csv": [".csv"] }}
                      multiple={false}
                    />
                    {csvFile && <p className="mt-2 fs-6">Selected File: {csvFile.name}</p>}
                    <p className="text-muted mt-2 fs-6">
                      Accepted file format: CSV only. Max size: 5MB.
                    </p>
                  </div>
                </div>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
