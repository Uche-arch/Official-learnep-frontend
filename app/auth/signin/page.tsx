"use client"

import React, {useCallback, useState} from "react";
import Link from "next/link";
import Image from "next/image";
import logo from "@/public/assets/media/learnep_logos/learnep-logo-2.png";
import appleIcon from "@/public/assets/media/svg/brand-logos/apple-black.svg";
import googleIcon from "@/public/assets/media/svg/brand-logos/google-icon.svg";
import { ROUTES } from "@/lib/constants/routes";
import FormFooter from "@/features/auth/ui/shared/FormFooter";
import PasswordInput from "@/components/PasswordInput";
import EmailInput from "@/components/EmailInput";
import useSignIn from "@/features/auth/hooks/useSignIn";

export default function SignInForm() {
  const { signIn } = useSignIn();
  
  const [loading, setLoading] = useState<boolean>(false);
  const [formData, setFormData] = useState<{ username: string; password: string }>({
    username: "", // could be email or username
    password: "",
  });
  const [errors, setErrors] = useState<{ username: string; password: string }>({
    username: "",
    password: "",
  });
  
  {/* Handle change on each field */}
  const handleChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    
    setFormData(prevState => ({
      ...prevState,
      [name]: value.trim(),
    }));
    
    setErrors(prevErrors => {
      const newErrors = { ...prevErrors };
      
      if (name === "username") {
        if (!value.trim()) {
          newErrors.username = "Email or Username Required*";
        } else {
          newErrors.username = "";
        }
      }
      
      if (name === "password") {
        if (!value.trim()) {
          newErrors.password = "Password Required*";
        } else {
          newErrors.password = "";
        }
      }
      
      return newErrors;
    });
  }, []);
  
  {/* Handle form submission */}
  const handleSubmit = useCallback((e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    
    const newErrors = { username: "", password: "" };
    
    if (!formData.username) newErrors.username = "Email or Username Required*";
    if (!formData.password) newErrors.password = "Password Required*";
    
    setErrors(newErrors);
    
    setLoading(true);
    if (!newErrors.username && !newErrors.password) {
      signIn(formData);
    }
    setLoading(false);
  }, [formData, signIn]);
  
  return (
    <div className="d-flex flex-column-fluid flex-lg-row-auto justify-content-center justify-content-lg-end p-12 me-lg-20">
      <div className="bg-body d-flex flex-column flex-center rounded-4 w-md-600px p-10">
        <div className="d-flex flex-center flex-column align-items-stretch h-lg-100 w-md-400px">
          <div className="d-flex flex-center flex-column flex-column-fluid pb-15 pb-lg-20">
            <form className="form w-100" onSubmit={handleSubmit}>
              
              {/* Logo */}
              <div className="d-flex flex-center py-10 py-lg-20">
                <Image
                  src={logo}
                  alt="Logo"
                  height="70"
                />
              </div>
              
              {/* Site title */}
              <div className="text-center mb-11">
                <h1 className="text-gray-900 fw-bolder mb-3">Sign In</h1>
              </div>
              
              {/* Social signin options */}
              <div className="row g-3 mb-9">
                <div className="col-md-6">
                  <a href="#"
                     className="btn btn-flex btn-outline btn-text-gray-700 btn-active-color-primary bg-state-light flex-center text-nowrap w-100">
                    <Image
                      src={googleIcon}
                      alt="Google Icon Logo"
                      className="h-15px me-3"
                    />
                    Sign in with Google
                  </a>
                </div>
                
                <div className="col-md-6">
                  <a href="#"
                     className="btn btn-flex btn-outline btn-text-gray-700 btn-active-color-primary bg-state-light flex-center text-nowrap w-100">
                    <Image
                      src={appleIcon}
                      alt="Apple Icon Logo"
                      className="theme-light-show h-15px me-3"
                    />
                    Sign in with Apple
                  </a>
                </div>
              </div>
              
              <div className="separator separator-content my-14">
                <span className="w-125px text-gray-500 fw-semibold fs-7">Or</span>
              </div>
              
              {/* Email or username field*/}
              <EmailInput
                value={formData.username}
                onChange={handleChange}
                error={errors.username}
                name={`username`}
                placeholder={`Email or Username`}
                disabled={false}
              />
              
              {/* Password field */}
              <PasswordInput
                name="password"
                placeholder="Enter your password"
                value={formData.password}
                onChange={handleChange}
                error={errors.password}
              />
              
              {/* Link for resetting password */}
              <div className="d-flex flex-stack flex-wrap gap-3 fs-base fw-semibold mb-8">
                <div></div>
                <Link href={ROUTES.AUTH.RESET_PASSWORD} className="link-primary">
                  Forgot Password ?
                </Link>
              </div>
              
              {/* Submit button */}
              <div className="d-grid mb-10">
                <button type="submit" className="btn btn-primary" disabled={loading}>
                  {loading ? (
                    <>
                      <span
                        className="spinner-border spinner-border-sm align-middle ms-2"
                      ></span>
                      Please wait...
                    </>
                  ) : (
                    "Sign In"
                  )}
                </button>
              </div>
            </form>
          </div>
          
          {/* Footer of the form area */}
          <FormFooter/>
        </div>
      </div>
    </div>
  );
};
