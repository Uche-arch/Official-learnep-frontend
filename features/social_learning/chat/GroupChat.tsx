"use client";

import { useRef } from "react";
import { UserAvatar } from "@/features/social_learning/ui/elements/UserAvatar";
import avatar300_1 from "@/public/assets/media/avatars/300-1.jpg";
import avatar300_5 from "@/public/assets/media/avatars/300-5.jpg";
import avatar300_9 from "@/public/assets/media/avatars/300-9.jpg";
import avatar300_23 from "@/public/assets/media/avatars/300-23.jpg";
import avatar300_25 from "@/public/assets/media/avatars/300-25.jpg";

const messages = [
  {
    name: "Brian Cox",
    time: "2 mins",
    text: "How likely are you to recommend our company to your friends and family?",
    isSender: false,
    avatar: `${avatar300_25.src}`,
  },
  {
    name: "You",
    time: "5 mins",
    text: "Hey there, we’re just writing to let you know that you’ve been subscribed to a repository on GitHub.",
    isSender: true,
    avatar: `${avatar300_1.src}`,
  },
  {
    name: "Brian Cox",
    time: "1 Hour",
    text: "Ok, Understood!",
    isSender: false,
    avatar: `${avatar300_25.src}`,
  },
  {
    name: "You",
    time: "2 Hours",
    text: "You’ll receive notifications for all issues, pull requests!",
    isSender: true,
    avatar: `${avatar300_1.src}`,
  },
  {
    name: "Brian Cox",
    time: "3 Hours",
    text: <>You can unwatch this repository immediately by clicking here: <a href="https://keenthemes.com">Keenthemes.com</a></>,
    isSender: false,
    avatar: `${avatar300_25.src}`,
  },
  {
    name: "You",
    time: "4 Hours",
    text: "Most purchased Business courses during this sale!",
    isSender: true,
    avatar: `${avatar300_1.src}`,
  },
  {
    name: "Brian Cox",
    time: "5 Hours",
    text: "Company BBQ to celebrate the last quater achievements and goals. Food and drinks provided",
    isSender: false,
    avatar: `${avatar300_25.src}`,
  },
];

const users = [
  { name: "John Doe", src: `${avatar300_5.src}` },
  { name: "Jane Smith", src: `${avatar300_25.src}` },
  { name: "Charles", src: "", color: "warning" },
  { name: "Alex", src: `${avatar300_9.src}` },
  { name: "Olivia", src: "", color: "danger" },
  { name: "Neil", src: "", color: "primary" },
  { name: "Dan", src: `${avatar300_23.src}` },
];

export default function GroupChat() {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  
  return (
    <>
      <div className="flex-lg-row-fluid ms-lg-3 ms-xl-5">
        <div className="card">
          
          {/* Header */}
          <div className="card-header">
            <div className="card-title">
              <div className="symbol-group symbol-hover">
                {users.map((user, idx) => (
                  <UserAvatar
                    src={user.src}
                    key={idx}
                    name={user.name}
                    colorIndex={idx}
                  />
                ))}
                <a
                  href="#"
                  className="symbol symbol-35px symbol-circle"
                  data-bs-toggle="modal"
                  data-bs-target="#kt_modal_view_users"
                >
                  <span className="symbol-label fs-8 fw-bold" title="View more users">
                  +42
                </span>
                </a>
              </div>
            </div>
            <div className="card-toolbar">
              <button
                className="btn btn-sm btn-icon btn-active-light-primary"
                data-kt-menu-trigger="click"
                data-kt-menu-placement="bottom-end"
              >
                <i className="ki-duotone ki-dots-square fs-2">
                  <span className="path1"></span>
                  <span className="path2"></span>
                  <span className="path3"></span>
                  <span className="path4"></span>
                </i>
              </button>
            </div>
          </div>
          
          {/* Chat body */}
          <div className="card-body flex-grow-1 overflow-auto mb-10">
            <div
              ref={scrollContainerRef}
              className="position-relative"
              style={{ maxHeight: "38.5vh" }}
            >
              <div className="me-n5 pe-5">
                {messages.map((msg, idx) => (
                  <div
                    key={idx}
                    className={`d-flex justify-content-${msg.isSender ? "end" : "start"} mb-10`}
                  >
                    <div
                      className={`d-flex flex-column align-items-${
                        msg.isSender ? "end" : "start"
                      }`}
                    >
                      <div className="d-flex align-items-center mb-2">
                        {!msg.isSender && (
                          <UserAvatar
                            src={msg.avatar}
                            name={msg.name}
                            colorIndex={idx}
                          />
                        )}
                        <div className={msg.isSender ? "me-3" : "ms-3"}>
                          {!msg.isSender && (
                            <a className="fs-5 fw-bold text-gray-900 text-hover-primary me-1">
                              {msg.name}
                            </a>
                          )}
                          <span className="text-muted fs-7 mb-1">{msg.time}</span>
                          {msg.isSender && (
                            <a className="fs-5 fw-bold text-gray-900 text-hover-primary ms-1">
                              {msg.name}
                            </a>
                          )}
                        </div>
                        {msg.isSender && (
                          <UserAvatar
                            src={msg.avatar}
                            name={msg.name}
                            colorIndex={idx}
                          />
                        )}
                      </div>
                      <div
                        className={`p-5 rounded ${
                          msg.isSender ? "bg-light-primary text-end" : "bg-light-info text-start"
                        } text-gray-900 fw-semibold mw-lg-400px`}
                        data-kt-element="message-text"
                      >
                        {msg.text}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
          
          {/* Footer */}
          <div className="card-footer pt-4">
            <textarea
              className="form-control form-control-flush mb-3 resize-none"
              rows={3}
              placeholder="Type a message"
            />
            <div className="d-flex flex-stack">
              <div className="d-flex align-items-center me-2">
                <button className="btn btn-sm btn-icon btn-active-light-primary me-1" type="button">
                  <i className="ki-duotone ki-paper-clip fs-3"></i>
                </button>
                <button className="btn btn-sm btn-icon btn-active-light-primary me-1" type="button">
                  <i className="ki-duotone ki-exit-up fs-3">
                    <span className="path1"></span>
                    <span className="path2"></span>
                  </i>
                </button>
              </div>
              <button className="btn btn-primary" type="button">
                Send
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
