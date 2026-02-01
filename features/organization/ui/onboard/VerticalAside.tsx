"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import asideBg from "@/public/assets/media/misc/auth-bg.png";
import logo from "@/public/assets/media/learnep_logos/learnep-logo-2.png";
import { ROUTES } from "@/lib/constants/routes";

interface NavigationProps {
  step: number;
}

export default function VerticalAside({ step }: NavigationProps) {
  return (
    <div className="d-flex flex-column flex-lg-row-auto w-lg-350px w-xl-650px">
      <div
        className="d-flex flex-column position-lg-fixed top-0 bottom-0 w-lg-350px w-xl-650px scroll-y bgi-size-cover bgi-position-center"
        style={{ backgroundImage: `url(${asideBg.src})` }}
      >
        
        {/* Header of the aside */}
        <div className="d-flex flex-center py-10 py-lg-20 mt-lg-20">
          <Image
            src={logo}
            alt="Logo"
            height="70"
          />
        </div>
        
        {/* Body of the aside */}
        <div className="d-flex flex-row-fluid justify-content-center p-10">
          <div className="stepper-nav">
            {[
              {number: 1, title: "Priority with Learnep", desc: "Select your 3 main goals"},
              {number: 2, title: "Account Info", desc: "Setup your account info"},
              {number: 3, title: "Organization Details", desc: "Tell us about your company"},
              {number: 4, title: "Completed", desc: "Your account is created"},
            ].map(({number, title, desc}) => (
              <div
                key={number}
                className={`stepper-item ${step === number ? "current" : step > number ? "completed" : ""}`}
                data-kt-stepper-element="nav"
              >
                <div className="stepper-wrapper">
                  <div className="stepper-icon rounded-3">
                    {step > number ?
                      <i className="ki-duotone ki-check fs-2 stepper-check"></i> : null}
                    <span className="stepper-number">{number}</span>
                  </div>
                  <div className="stepper-label">
                    <h3 className="stepper-title fs-2">{title}</h3>
                    <div className="stepper-desc fw-normal">{desc}</div>
                  </div>
                </div>
                {number !== 4 && <div className="stepper-line h-40px"></div>}
              </div>
            ))}
          </div>
        </div>
        
        {/* Footer of the aside */}
        <div className="d-flex flex-center flex-wrap px-5 py-10">
          <div className="d-flex fw-normal">
            <Link href={ROUTES.TERMS_AND_CONDITIONS} className="theme-color-green px-5" target="_blank">
              Terms
            </Link>
            <Link href={ROUTES.CONTACT_US} className="theme-color-green px-5" target="_blank">
              Contact Us
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
