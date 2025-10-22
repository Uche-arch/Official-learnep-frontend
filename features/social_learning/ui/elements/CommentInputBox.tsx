"use client";

import { useRef, useState } from "react";
import { Button, Image } from "react-bootstrap";
import { FaPaperclip, FaPaperPlane } from "react-icons/fa";
import dynamic from "next/dynamic";
import 'react-quill-new/dist/quill.snow.css';

const ReactQuill = dynamic(() => import("react-quill-new"), { ssr: false });

interface CommentInputBoxProps {
  userName: string;
  avatarUrl: string;
  onSubmit?: (value: string) => void;
}

export default function CommentInputBox({
  userName,
  avatarUrl,
  onSubmit
}: CommentInputBoxProps) {
  const [value, setValue] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const handleAttachClick = () => {
    fileInputRef.current?.click();
  };
  
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // You can upload the file and insert the link
      alert(`Attached file: ${file.name}`);
    }
  };
  
  const handleSend = () => {
    if (onSubmit) onSubmit(value);
    setValue('');
  };
  
  return (
    <div className="card p-3 mb-6">
      <div className="d-flex align-items-start">
        <Image
          src={avatarUrl}
          roundedCircle
          width={60}
          height={60}
          className="mt-1 ms-4 me-2"
          alt=""
        />
        
        <div className="flex-grow-1">
          <ReactQuill
            value={value}
            onChange={setValue}
            placeholder={`Please share your thoughts, ${userName}...`}
            modules={{
              toolbar: {
                container: '#custom-toolbar',
              },
            }}
            formats={[
              'header', 'bold', 'italic', 'underline',
              'image', 'code-block', 'link',
            ]}
            theme="snow"
          />
        </div>
      </div>
      
      <div className="d-flex justify-content-between align-items-center border border-1 rounded-1 mt-2">
        {/* Custom toolbar below the editor */}
        <div id="custom-toolbar" className="quill-toolbar">
          <div className="comment-ql-toolbar ql-snow">
            <span className="ql-formats">
              <select className="ql-header" defaultValue="">
                <option value="1" />
                <option value="2" />
                <option value="" />
              </select>
            </span>
            <span className="ql-formats">
              <button className="ql-bold" />
              <button className="ql-italic" />
              <button className="ql-underline" />
            </span>
            <span className="ql-formats">
              <button className="ql-link" />
              <button className="ql-image" />
              <button className="ql-code-block" />
            </span>
            
            {/* Attachment button */}
            <span className="ql-formats">
              <button type="button" onClick={handleAttachClick} className="ql-custom-button">
                  <FaPaperclip />
              </button>
              <input
                ref={fileInputRef}
                type="file"
                onChange={handleFileChange}
                style={{ display: 'none' }}
              />
            </span>
          </div>
        </div>
        
        <Button
          variant="link"
          size="lg"
          className="text-muted me-6"
          onClick={handleSend}
        >
          <FaPaperPlane />
        </Button>
      </div>
    </div>
  );
}
