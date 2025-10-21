"use client";

import { useRef } from "react";
import { UserAvatar } from "@/features/social_learning/ui/elements/UserAvatar";

const messages = [
  {
    name: "Brian Cox",
    time: "2 mins",
    text: "How likely are you to recommend our company to your friends and family?",
    isSender: false,
    avatar: "assets/media/avatars/300-25.jpg",
  },
  {
    name: "You",
    time: "5 mins",
    text: "Hey there, we’re just writing to let you know that you’ve been subscribed to a repository on GitHub.",
    isSender: true,
    avatar: "assets/media/avatars/300-1.jpg",
  },
  {
    name: "Brian Cox",
    time: "1 Hour",
    text: "Ok, Understood!",
    isSender: false,
    avatar: "assets/media/avatars/300-25.jpg",
  },
  {
    name: "You",
    time: "2 Hours",
    text: "You’ll receive notifications for all issues, pull requests!",
    isSender: true,
    avatar: "assets/media/avatars/300-1.jpg",
  },
  {
    name: "Brian Cox",
    time: "3 Hours",
    text: (
      <>
        You can unwatch this repository immediately by clicking here:{" "}
        <a href="https://keenthemes.com">Keenthemes.com</a>
      </>
    ),
    isSender: false,
    avatar: "assets/media/avatars/300-25.jpg",
  },
  {
    name: "You",
    time: "4 Hours",
    text: "Most purchased Business courses during this sale!",
    isSender: true,
    avatar: "assets/media/avatars/300-1.jpg",
  },
  {
    name: "Brian Cox",
    time: "5 Hours",
    text:
      "Company BBQ to celebrate the last quarter achievements and goals. Food and drinks provided",
    isSender: false,
    avatar: "assets/media/avatars/300-25.jpg",
  },
];

export default function PrivateChat() {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  
  return (
    <>
      <div className="flex-lg-row-fluid ms-lg-3 ms-xl-5">
        <div className="card">
          
          {/* Header */}
          <div className="card-header">
            <div className="card-title">
              <div className="d-flex flex-column me-3">
                <a className="fs-4 fw-bold text-gray-900 text-hover-primary mb-2">Brian Cox</a>
                <div>
                  <span className="badge badge-success badge-circle w-10px h-10px me-1" />
                  <span className="fs-7 fw-semibold text-muted">Active</span>
                </div>
              </div>
            </div>
            <div className="card-toolbar">
              <button className="btn btn-sm btn-icon btn-active-light-primary">
                <i className="ki-duotone ki-dots-square fs-2">
                  <span className="path1" />
                  <span className="path2" />
                  <span className="path3" />
                  <span className="path4" />
                </i>
              </button>
            </div>
          </div>
          
          {/* Body */}
          <div className="card-body flex-grow-1 overflow-auto mb-10">
            <div
              ref={scrollContainerRef}
              className="position-relative"
              style={{ maxHeight: "38.5vh" }}
            >
              <div className="me-n5 pe-5">
                {messages.map((msg, i) => {
                  const alignment = msg.isSender ? "end" : "start";
                  const colorIndex = i % 4;
                  
                  return (
                    <div
                      key={i}
                      className={`d-flex justify-content-${alignment} mb-10`}
                    >
                      <div
                        className={`d-flex flex-column align-items-${alignment}`}
                      >
                        <div className="d-flex align-items-center mb-2">
                          {!msg.isSender && (
                            <>
                              <UserAvatar
                                name={msg.name}
                                colorIndex={colorIndex}
                              />
                              <div className="ms-3">
                                <a className="fs-5 fw-bold text-gray-900 text-hover-primary me-1">
                                  {msg.name}
                                </a>
                                <span className="text-muted fs-7">{msg.time}</span>
                              </div>
                            </>
                          )}
                          
                          {msg.isSender && (
                            <>
                              <div className="me-3 text-end">
                                <span className="text-muted fs-7 me-1">{msg.time}</span>
                                <a className="fs-5 fw-bold text-gray-900 text-hover-primary">
                                  {msg.name}
                                </a>
                              </div>
                              <UserAvatar
                                name={msg.name}
                                colorIndex={colorIndex}
                              />
                            </>
                          )}
                        </div>
                        
                        <div
                          className={`p-5 rounded ${
                            msg.isSender
                              ? "bg-light-primary text-end"
                              : "bg-light-info text-start"
                          } text-gray-900 fw-semibold mw-lg-400px`}
                          data-kt-element="message-text"
                        >
                          {msg.text}
                        </div>
                      </div>
                    </div>
                  );
                })}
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
                <button
                  className="btn btn-sm btn-icon btn-active-light-primary me-1"
                  type="button"
                  title="Attach"
                >
                  <i className="ki-duotone ki-paper-clip fs-3">
                    <span className="path1" />
                    <span className="path2" />
                  </i>
                </button>
                <button
                  className="btn btn-sm btn-icon btn-active-light-primary me-1"
                  type="button"
                  title="Upload"
                >
                  <i className="ki-duotone ki-exit-up fs-3">
                    <span className="path1" />
                    <span className="path2" />
                  </i>
                </button>
              </div>
              <button className="btn btn-primary" type="button" data-kt-element="send">
                Send
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
