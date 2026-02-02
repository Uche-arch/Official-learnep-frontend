"use client";

import { useEffect, useState } from "react";

type Notification = {
  id: string;
  label: string;
  emailChecked: boolean;
  phoneChecked: boolean;
};

const initialNotifications: Notification[] = [
  { id: "billing", label: "Billing Updates", emailChecked: false, phoneChecked: false },
  { id: "team", label: "New Team Members", emailChecked: false, phoneChecked: false },
  { id: "project", label: "Completed Projects", emailChecked: false, phoneChecked: false },
  { id: "newsletter", label: "Newsletter", emailChecked: false, phoneChecked: false },
];

const LOCAL_STORAGE_KEY = "user_notifications";

export default function Notifications() {
  const [notificationState, setNotificationState] = useState<Notification[]>(() => {
    const saveNotifications = localStorage.getItem(LOCAL_STORAGE_KEY);
    return saveNotifications ? JSON.parse(saveNotifications) : initialNotifications;
  });
  const [emailChecked, setEmailChecked] = useState<boolean>(false);
  const [phoneChecked, setPhoneChecked] = useState<boolean>(false);
  
  // Update top-level checkbox based on individual settings
  useEffect(() => {
    setEmailChecked(notificationState.some(notification => notification.emailChecked));
    setPhoneChecked(notificationState.some(notification => notification.phoneChecked));
  }, [notificationState]);
  
  // Save notification preferences to localStorage whenever they change
  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(notificationState));
  }, [notificationState]);
  
  // Handle checkbox update
  const handleCheckboxChange = (id: string | null, type: keyof Notification) => {
    if (id === null) {
      // If top-level checkbox is clicked, toggle all notifications
      const newValue = type === "emailChecked" ? !emailChecked : !phoneChecked;
      setNotificationState(prevState =>
        prevState.map(notification => ({
          ...notification,
          [type]: newValue
        }))
      );
    } else {
      // If individual checkbox is clicked, toggle only that one
      setNotificationState(prevState =>
        prevState.map(notification =>
          notification.id === id ? { ...notification, [type]: !notification[type] } : notification
        )
      );
    }
  };
  
  // Handle Submit
  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    
    // Prepare data for submission
    const submissionData = notificationState.map(({ id, emailChecked, phoneChecked }) => ({
      id,
      emailChecked,
      phoneChecked,
    }));
    
    // Send to notifications API
    console.log("Submitting notifications:", submissionData);
  };
  
  return (
    <div className="row gx-5 gx-xl-10">
      <div className="col-xl-12">
        <div className="card mb-5 mb-xl-10">
          {/* Card Header */}
          <div className="card-header border-0">
            <div className="card-title m-0">
              <h3 className="fw-bold m-0">Notifications</h3>
            </div>
          </div>
          
          {/* Card Body */}
          <div className="collapse show">
            <form className="form" onSubmit={handleSubmit}>
              <div className="card-body border-top px-9 pt-3 pb-4">
                <div className="table-responsive">
                  <table className="table table-row-dashed align-middle gy-6">
                    <tbody className="fs-6 fw-semibold">
                    
                    {/* Notifications Header Row */}
                    <tr>
                      <td className="min-w-250px fs-4 fw-bold">Notifications</td>
                      <td className="w-125px">
                        <div className="form-check form-check-custom form-check-solid">
                          <input
                            className="form-check-input"
                            type="checkbox"
                            value=""
                            checked={emailChecked}
                            onChange={() => handleCheckboxChange(null, "emailChecked")}
                          />
                          
                          <label className="form-check-label ps-2">
                            Email
                          </label>
                        </div>
                      </td>
                      <td className="w-125px">
                        <div className="form-check form-check-custom form-check-solid">
                          <input
                            className="form-check-input"
                            type="checkbox"
                            value=""
                            checked={phoneChecked}
                            onChange={() => handleCheckboxChange(null, "phoneChecked")}
                          />
                          
                          <label className="form-check-label ps-2">Phone</label>
                        </div>
                      </td>
                    </tr>
                    
                    {notificationState.map(({ id, label, emailChecked, phoneChecked }) => (
                      <tr key={id}>
                        <td>{label}</td>
                        <td>
                          <div className="form-check form-check-custom form-check-solid">
                            <input
                              className="form-check-input"
                              type="checkbox"
                              value="1"
                              checked={emailChecked}
                              onChange={() => handleCheckboxChange(id, "emailChecked")}
                            />
                            
                            <label className="form-check-label ps-2"></label>
                          </div>
                        </td>
                        <td>
                          <div className="form-check form-check-custom form-check-solid">
                            <input
                              className="form-check-input"
                              type="checkbox"
                              value=""
                              checked={phoneChecked}
                              onChange={() => handleCheckboxChange(id, "phoneChecked")}
                            />
                            
                            <label className="form-check-label ps-2"></label>
                          </div>
                        </td>
                      </tr>
                    ))}
                    </tbody>
                  </table>
                </div>
              </div>
              
              {/* Card Footer */}
              <div className="card-footer d-flex justify-content-end py-6 px-9">
                <button
                  type="button"
                  className="btn btn-light me-4"
                  onClick={() => {
                    setNotificationState(initialNotifications);
                    localStorage.removeItem(LOCAL_STORAGE_KEY);
                  }}
                >
                  Discard
                </button>
                <button
                  type="submit"
                  className="btn theme-primary-button"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
