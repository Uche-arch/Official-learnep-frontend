"use client";

import { useState } from "react";

export default function WebContent() {
  const [webContent, setWebContent] = useState("");
  
  return (
    <div className="p-5 ps-10 pe-10 h-100">
      {/* Text Field */}
      <input
        type="text"
        placeholder="Paste the URL of the webpage you want here"
        value={webContent}
        onChange={(e) => setWebContent(e.target.value)}
        className="form-control form-control-lg form-control-solid shadow-none fs-4 border-0 rounded-0 p-0 ps-4 mb-4"
      />
      <span className="fs-6">Use URLs from: Wistia, Wikipedia, Scribd, Prezi, Flickr</span>
    </div>
  );
};
